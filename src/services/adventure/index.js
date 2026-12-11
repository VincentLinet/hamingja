import * as Discord from "discord.js";

import * as Events from "@/models/adventure/event";
import * as Sagas from "@/models/adventure/saga";
import * as Participants from "@/models/adventure/participant";
import * as Stock from "@/models/adventure/stock";
import * as Queue from "@/models/adventure/queue";
import * as Members from "@/models/user/adventure";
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
import * as Sky from "@/services/sky";
import * as Template from "@/templates/adventure";
import * as Text from "@/messages/adventure";

import config from "config";

const { MessageFlags } = Discord;

const { FESTIVAL, GUILD } = process.env;

const { adventure } = config;
const { duration, consolation, variance, levels, major } = adventure;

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
  const participants = await Participants.list(id);
  const jobs = await Job.list(locale);
  const roles = await Job.list("english");
  const level = tier(event.level);

  return {
    saga,
    event: { ...event, ...filled(translation) },
    requirements,
    bonuses,
    rewards,
    participants,
    jobs,
    roles,
    level,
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

const render = async (id, locale, translated = false) => {
  const context = await gather(id, locale);
  const text = Text.themed(locale, context.event.kind);
  const { saga, level, event } = context;
  const reward = saga.status === "success" ? level.adventure : Math.floor(level.adventure * consolation);

  return Template.saga({
    ...context,
    event: { ...event, message: Cast.fill(event.message, context) },
    text,
    reward,
    outcome: Cast.fill(outcome(context, text), context),
    languages: translated ? [] : languages(locale)
  });
};

const publish = async (client, id) => {
  const { message } = await Sagas.one(id);
  if (!message) return;

  const channel = await client.channels.fetch(FESTIVAL);
  await channel.messages.edit(message, await render(id, Locale.of(FESTIVAL)));
};

const schedule = (client, id, delay) => {
  timers.set(Number(id), setTimeout(Errors.guard(close), delay, client, id));
};

const next = async () => {
  const queued = await Queue.next();
  if (!queued) return Draw.pick(Sky.of());

  await Queue.remove(queued.id);
  return Events.one(queued.event);
};

export const trigger = async (client, chosen) => {
  const event = chosen ? await Events.one(chosen) : await next();
  if (!event) return Errors.warning("No adventure event is available.");

  const power = Random.around(tier(event.level).power, variance);

  const construction = event.building && !Number(event.automatic);
  const days = construction ? await Thing.times(event.building) : 1;
  const length = event.duration ? event.duration * 1e3 : Number(event.automatic) ? duration : major.duration * days;
  const id = await Sagas.open(event.id, power, length / 1e3);
  await Events.count(event.id);
  schedule(client, id, length);

  const channel = await client.channels.fetch(FESTIVAL);
  const message = await channel.send(await render(id, Locale.of(FESTIVAL)));

  await Sagas.attach(id, message.id);

  return id;
};

export const summon = async (interaction) => {
  const { client, options, channelId } = interaction;
  const { Frame } = Text.load(Locale.of(channelId));

  await interaction.deferReply({ flags });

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

const depart = async (client, user, locale, Frame) => {
  const engaged = await Participants.engaged(user);
  const lines = [];
  for (const { id, event, title } of engaged) {
    await Participants.leave(id, user);
    await publish(client, id);
    const translation = await Events.translation(event, locale);
    lines.push(Strings.inject(Frame.pulled, { saga: translation?.title || title }));
  }
  return lines;
};

export const join = async (interaction) => {
  const { customId, member, client } = interaction;
  const [, , id, locale] = customId.split(":");
  const saga = await Sagas.one(id);
  const { Frame: Closed } = Text.load(locale);
  if (saga?.status !== "open" || Number(saga.remaining) <= 0)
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
  const power = (Number(experience) + Number(adventure) + gear) * (favoured ? 2 : 1);

  const joined = await Participants.join(id, member.id, job, power);
  if (!joined) return interaction.reply({ content: Frame.already, flags });

  const pulled = Number(automatic) ? await depart(client, member.id, locale, Frame) : [];
  const content = [pick(Joined), favoured && Frame.bonus, ...pulled].filter(Boolean).join("\n\n");
  await interaction.reply({ content, flags });

  await publish(client, id);
};

export const leave = async (interaction) => {
  const { customId, user, client } = interaction;
  const [, , id, locale] = customId.split(":");
  const { Frame } = Text.load(locale);

  const left = await Participants.leave(id, user.id);
  await interaction.reply({ content: left ? Frame.left : Frame.away, flags });

  if (left) await publish(client, id);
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

export const close = async (client, id) => {
  timers.delete(Number(id));

  const context = await gather(id, Locale.of(FESTIVAL));
  const { event, participants, rewards, level } = context;

  const success = Party.success(context);
  const settled = await Sagas.close(id, success ? "success" : "failure");
  if (!settled) return;

  const ids = participants.map(({ user }) => user);
  const amount = success ? level.adventure : Math.floor(level.adventure * consolation);

  const before = await Promise.all(ids.map(async (id) => ({ id, rank: await User.rank(id) })));

  if (ids.length && amount) await Members.increase(ids, amount);

  if (success && rewards.length) await Stock.add(rewards.map(({ id, quantity }) => [id, quantity]));
  if (success && event.followup) await Queue.push(event.followup);
  if (success && event.building && !Number(event.automatic)) await Thing.complete(event.building);

  await publish(client, id);
  await promote(client, before);
};

export const resume = async (client) => {
  const pending = await Sagas.pending();
  pending.forEach(({ id, remaining }) => schedule(client, id, Number(remaining) * 1e3));
};
