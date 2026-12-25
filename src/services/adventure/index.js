import * as Discord from "discord.js";

import * as Events from "@/models/adventure/event";
import * as Sagas from "@/models/adventure/saga";
import * as Participants from "@/models/adventure/participant";
import * as Stock from "@/models/adventure/stock";
import * as Queue from "@/models/adventure/queue";
import * as Members from "@/models/user/adventure";
import * as Pieces from "@/models/user/inventory";
import * as Ranks from "@/models/user/rank";
import * as Thing from "@/services/thing";
import * as Errors from "@/core/errors";
import * as Random from "@/libs/random";
import * as User from "@/services/user";
import * as Job from "@/services/user/job";
import * as Inventory from "@/services/user/inventory";
import * as Experience from "@/services/user/experience";
import * as Locale from "@/services/locale";
import * as Strings from "@/services/strings";
import * as Party from "@/services/adventure/party";
import * as Cast from "@/services/adventure/cast";
import * as Draw from "@/services/adventure/draw";
import * as Buff from "@/services/adventure/buff";
import * as Wall from "@/services/adventure/wall";
import * as Fire from "@/services/adventure/fire";
import * as Notice from "@/services/adventure/notice";
import * as Spoils from "@/services/adventure/spoils";
import * as Site from "@/services/adventure/site";
import * as Route from "@/services/channel/route";
import * as Sky from "@/services/sky";
import * as Template from "@/templates/adventure";
import * as Text from "@/messages/adventure";

import config from "config";

const { MessageFlags } = Discord;

const { FESTIVAL, GUILD } = process.env;

const { adventure } = config;
const { duration, consolation, variance, levels, major, wear, wall } = adventure;

const flags = MessageFlags.Ephemeral;

const timers = new Map();

const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];

const tier = (level) => levels[Math.min(Math.max(level ?? 1, 1), levels.length) - 1];

const filled = (translation = {}) => Object.fromEntries(Object.entries(translation).filter(([, value]) => value));

const gather = async (id, locale) => {
  const saga = await Sagas.one(id);
  const { event: reference } = saga;
  const event = await Events.one(reference);
  const translation = await Events.translation(reference, locale);
  const requirements = await Events.requirements(reference);
  const bonuses = await Events.bonuses(reference);
  const rewards = await Events.rewards(reference);
  const buff = await Events.buff(reference);
  const participants = await Participants.list(id);
  const found = await Pieces.found(id);
  const broken = await Pieces.broken(id);
  const jobs = await Job.list(locale);
  const roles = await Job.list("english");
  const ranks = await Ranks.list();
  const level = tier(event.level);
  const fire = Fire.trial(reference) ? await Fire.flame() : null;
  const spoils = (await Events.loot(reference)).length > 0;
  const site = await Site.load(saga.site, locale);

  return {
    saga,
    event: Site.dress({ ...event, ...filled(translation) }, site),
    site,
    requirements,
    bonuses,
    rewards,
    buff,
    participants,
    found,
    broken,
    jobs,
    roles,
    ranks,
    level,
    fire,
    spoils,
    locale
  };
};

const languages = (locale) =>
  Text.LANGUAGES.filter((other) => other !== locale).map((other) => ({
    locale: other,
    ...Text.load(other).Frame.language
  }));

const outcome = (context, text) => {
  const { event, participants, saga } = context;
  if (saga.status === "open") return null;
  if (!participants.length) return pick(text.Deserted);
  if (saga.status === "success") return event.resolution || pick(text.Success);
  return event.failure || pick(text.Failure);
};

const earned = (saga, level) =>
  saga.status === "success" ? level.adventure : Math.floor(level.adventure * consolation);

const render = async (id, locale, translated = false) => {
  const context = await gather(id, locale);
  const text = Text.themed(locale, context.event.kind);
  const { saga, level, event } = context;
  const reward = earned(saga, level);

  return Template.saga({
    ...context,
    event: { ...event, message: Cast.fill(event.message, context) },
    text,
    reward,
    outcome: Cast.fill(outcome(context, text), context),
    languages: translated ? [] : languages(locale)
  });
};

const edit = Errors.guard((channel, message, content) => channel.messages.edit(message, content));

const publish = async (client, id) => {
  const { message, event } = await Sagas.one(id);
  if (!message) return;

  const place = Route.of(await Events.one(event));
  const channel = await client.channels.fetch(place);
  await edit(channel, message, await render(id, Locale.of(place)));
};

const schedule = (client, id, delay) => {
  if (delay === null) return;
  timers.set(Number(id), setTimeout(Errors.guard(close), delay, client, id));
};

const span = async (event) => {
  if (event.duration) return event.duration * 1e3;
  if (Number(event.automatic)) return duration;
  if (!event.building) return major.duration;
  if (Wall.trial(event)) return wall.duration;
  return null;
};

const strength = (event, length) => {
  const { power } = tier(event.level);
  if (Number(event.automatic)) return power;
  return (power * major.crowd * (length ?? major.build)) / (major.tick * major.share);
};

const required = async (event, length) => {
  if (Wall.trial(event)) return Wall.open();
  const ward = await Buff.ward(event.id);
  return Math.round(Random.around(strength(event, length), variance) * (1 - ward / 100));
};

const next = async () => {
  const queued = await Queue.next();
  if (!queued) return Draw.pick(Sky.of());

  await Queue.remove(queued.id);
  return Events.one(queued.event);
};

export const trigger = async (client, chosen, build = null) => {
  const event = chosen ? await Events.one(chosen) : await next();
  if (!event) return Errors.warning("No adventure event is available.");
  const site = await Site.load(build, "english");
  if (!site && (await Events.personal(event))) return Errors.warning("A personal build opens only with its site.");

  const length = site ? null : await span(event);
  const power = await required(event, site ? Site.length(site) : length);
  if (Fire.trial(event.id)) await Fire.settle(client);
  const id = await Sagas.open(event.id, power, length === null ? null : length / 1e3, site?.id ?? null);
  await Events.count(event.id);
  schedule(client, id, length);

  const place = Route.of(event);
  const channel = await client.channels.fetch(place);
  const message = await channel.send(await render(id, Locale.of(place)));

  await Sagas.attach(id, message.id);
  await Notice.post(client, event, message, site?.id);

  return id;
};

const remove = Errors.guard((channel, message) => channel.messages.delete(message));

const repost = async (client) => {
  const channel = await client.channels.fetch(Route.story);
  const former = await client.channels.fetch(FESTIVAL);
  const sagas = await Sagas.majors();
  for (const { id } of sagas) {
    const { message } = await Sagas.one(id);
    const posted = await channel.send(await render(id, Locale.of(Route.story)));
    await Sagas.attach(id, posted.id);
    if (message) await remove(channel, message);
    if (message && former.id !== channel.id) await remove(former, message);
  }
  return sagas.length;
};

export const summon = async (interaction) => {
  const { client, options, channelId } = interaction;
  const { Frame } = Text.load(Locale.of(channelId));

  await interaction.deferReply({ flags });

  if (options.getBoolean("repost"))
    return interaction.editReply((await repost(client)) ? Frame.reposted : Frame.unposted);

  const id = await trigger(client, options.getInteger("event"));
  await interaction.editReply(id ? Frame.summoned : Frame.missing);
};

export const suggest = async (interaction) => {
  const events = await Events.search(interaction.options.getFocused());

  const choices = events.map(({ id, title, level, automatic }) => ({
    name: `${title} · ${level}${Number(automatic) ? "" : " · major"}`.slice(0, 100),
    value: id
  }));

  await interaction.respond(choices);
};

const depart = async (user, locale, Frame) => {
  const engaged = await Participants.engaged(user);
  const left = [];
  const lines = [];
  for (const { id, event, title } of engaged) {
    await Participants.leave(id, user);
    await Pieces.digest(id, user);
    const translation = await Events.translation(event, locale);
    left.push(id);
    lines.push(Strings.inject(Frame.pulled, { saga: translation?.title || title }));
  }
  return { left, lines };
};

export const join = async (interaction) => {
  const { customId, member, client } = interaction;
  const [, , id, locale] = customId.split(":");
  const saga = await Sagas.one(id);
  const { Frame: Closed } = Text.load(locale);
  if (saga?.status !== "open" || (saga.closes && Number(saga.remaining) <= 0))
    return interaction.reply({ content: Closed.closed, flags });

  const { kind, automatic } = await Events.one(saga.event);
  const { Frame, Joined } = Text.themed(locale, kind);

  await User.create(member.id);

  const { experience, adventure } = await User.one(member.id);
  const jobs = await Job.list(locale);
  const bonuses = await Events.bonuses(saga.event);

  const job = jobs.find(({ id }) => member.roles.cache.has(id))?.id ?? null;
  const favoured = bonuses.includes(job);
  const gear = await Inventory.power(member.id);
  const boost = await Buff.of(member.id);
  const fire = await Fire.level(client);
  const own = ((Number(experience) + Number(adventure)) * fire) / 100;
  const power = Math.ceil((own + gear) * (favoured ? 2 : 1) * (1 + boost / 100));

  const joined = await Participants.join(id, member.id, job, power);
  if (!joined) return interaction.reply({ content: Frame.already, flags });
  const plates = await Pieces.plates(member.id);
  await Pieces.consume(member.id, id);

  const { left, lines } = Number(automatic) ? await depart(member.id, locale, Frame) : { left: [], lines: [] };
  const buffed = boost && Strings.inject(Frame.buffed, { power: boost });
  const dimmed = fire < 100 && Strings.inject(Frame.dimmed, { fire: Math.ceil(fire) });
  const fed = plates.length && Strings.inject(Frame.fed, { items: plates.join(", ") });
  const content = [pick(Joined), favoured && Frame.bonus, buffed, dimmed, fed, ...lines].filter(Boolean).join("\n\n");
  await interaction.reply({ content, flags });

  for (const saga of left) await publish(client, saga);
  await publish(client, id);
};

export const leave = async (interaction) => {
  const { customId, user, client } = interaction;
  const [, , id, locale] = customId.split(":");
  const { Frame } = Text.load(locale);

  const left = await Participants.leave(id, user.id);
  if (left) await Pieces.digest(id, user.id);
  await interaction.reply({ content: left ? Frame.left : Frame.away, flags });

  if (left) await publish(client, id);
};

export const search = async (interaction) => {
  const found = await Spoils.search(interaction);
  if (found) await publish(interaction.client, interaction.customId.split(":")[2]);
};

export const translate = async (interaction) => {
  const [, , id, locale] = interaction.customId.split(":");
  await interaction.reply({ ...(await render(id, locale, true)), flags });
};

const promote = async (client, before) => {
  const guild = await client.guilds.fetch(GUILD);
  const members = await guild.members.fetch({ user: before.map(({ id }) => id) });

  for (const { id, rank } of before) {
    const member = members.get(id);
    if (member) await Experience.advance({ member, guild, channelId: FESTIVAL }, rank);
  }
};

const reward = async (context, amount) => {
  const groups = new Map();
  for (const [user, share] of Party.shares(context)) {
    const given = Math.round(amount * share);
    if (given) groups.set(given, [...(groups.get(given) ?? []), user]);
  }
  for (const [given, users] of groups) await Members.increase(users, given);
};

const breakage = async (context, success) => {
  const { event, saga } = context;
  if (!wear.kinds.includes(event.kind)) return;
  const chance = success ? wear.success : wear.failure;
  for (const { user } of Party.rewarded(context)) {
    if (Math.random() >= chance) continue;
    const pieces = await Pieces.breakable(user);
    if (pieces.length) await Pieces.shatter(pick(pieces), user, saga.id);
  }
};

const succeeded = async (context) => {
  const { event, saga } = context;
  if (Wall.trial(event)) return Wall.success(saga);
  if (Fire.trial(event.id)) return Fire.burning();
  return Party.success(context);
};

export const close = async (client, id) => {
  clearTimeout(timers.get(Number(id)));
  timers.delete(Number(id));

  const context = await gather(id, "english");
  const { event, participants, rewards, level, buff } = context;

  const success = await succeeded(context);
  const settled = await Sagas.close(id, success ? "success" : "failure");
  if (!settled) return;

  const ids = participants.map(({ user }) => user);
  const before = await Promise.all(ids.map(async (id) => ({ id, rank: await User.rank(id) })));

  await reward(context, earned({ status: success ? "success" : "failure" }, level));
  if (Party.major(context)) await Participants.settle(id);
  await Pieces.digest(id);

  if (success && buff) await Buff.grant({ ...context, participants: Party.rewarded(context) });
  await breakage(context, success);
  if (success && rewards.length) await Stock.add(rewards.map(({ id, quantity }) => [id, quantity]));
  if (success && event.followup) await Queue.push(event.followup);
  if (Wall.trial(event)) await Wall.release();
  else if (success && context.site) await Site.complete(context.site);
  else if (success && event.building && !Number(event.automatic)) await Thing.complete(event.building);
  if (success && Number(event.archive) && !event.followup) await Events.archive(await Thing.chain(event.id));

  await publish(client, id);
  await promote(client, before);

  if (!success && (await Fire.attack(client, event)) && !(await Fire.burning())) await quench(client);
};

const quench = async (client) => {
  const sagas = await Sagas.majors();
  for (const { id, event } of sagas) if (Fire.trial(event)) await close(client, id);
};

export const launch = async (client, event) => {
  const id = await trigger(client, event);
  if (id) await Queue.take(event);
};

export const cancel = async (client, id) => {
  const saga = await Sagas.one(id);
  if (saga?.status !== "open") return;

  clearTimeout(timers.get(Number(id)));
  timers.delete(Number(id));

  const event = await Events.one(saga.event);
  if (!(await Sagas.remove(id))) return;
  await Pieces.spare(id);
  await Events.uncount(event.id);
  if (Wall.trial(event)) await Wall.release();
  if (saga.site) await Queue.push(event.id, saga.site);
  else if (!Number(event.automatic) && !event.season && !(await Queue.waiting(event.id))) await Queue.push(event.id);

  if (!saga.message) return;
  const channel = await client.channels.fetch(Route.of(event));
  await remove(channel, saga.message);
};

const tend = async (client, id) => ((await Fire.burning()) ? publish(client, id) : close(client, id));

const work = async (client, { id, event, building, power, progress }) => {
  if (Fire.trial(event)) return tend(client, id);
  const participants = (await Participants.list(id)).filter(({ present }) => Number(present));
  const requirements = await Events.requirements(event);
  if (!participants.length || Party.missing(requirements, participants).length) return;

  const gained = Party.total(participants);
  await Sagas.advance(id, gained);

  const total = Number(progress) + gained;
  const done = Wall.trial({ building })
    ? await Wall.raise({ power }, total)
    : building && total >= Number(power) * major.share;
  if (done) return close(client, id);
  await publish(client, id);
};

export const advance = async (client) => {
  const sagas = await Sagas.majors();
  for (const saga of sagas) await work(client, saga);
};

export const resume = async (client) => {
  const pending = await Sagas.pending();
  pending.forEach(({ id, remaining }) => schedule(client, id, Number(remaining) * 1e3));
};
