import * as Discord from "discord.js";
import config from "config";

import * as Things from "@/models/thing";
import * as Queue from "@/models/adventure/queue";
import * as Sagas from "@/models/adventure/saga";
import * as Errors from "@/core/errors";
import * as Locale from "@/services/locale";
import * as Notice from "@/services/adventure/notice";
import * as Route from "@/services/channel/route";
import * as Strings from "@/services/strings";
import * as Template from "@/templates/thing";
import Data from "@/messages/thing";

const { MessageFlags } = Discord;

const {
  thing: { duration, wall }
} = config;

const flags = MessageFlags.Ephemeral;

const timers = new Map();

const NOTHING = 0;

const named = (text) => (option) => (Number(option.id) === NOTHING ? { ...option, title: text.nothing } : option);

const tally = async (id, locale) => (await Things.tally(id, locale)).map(named(Data[locale]));

export const chain = async (event) => {
  const steps = [event];
  for (let id = await Things.origin(event); id && !steps.includes(id); id = await Things.origin(id)) steps.unshift(id);
  return steps;
};

const start = async (building) => {
  const [first] = await chain(await Things.construction(building));
  await Queue.push(first);
};

const priced = (locale) => async (option) => ({
  ...option,
  cost: await Things.cost(option.id, locale)
});

const view = async (id) => {
  const locale = Locale.of(Route.story);
  const thing = await Things.one(id);
  const votes = await tally(id, locale);
  const options = thing.stage === "building" ? await Promise.all(votes.map(priced(locale))) : votes;
  const building = thing.building && (await Things.name(thing.building, locale));
  const walls = Number(thing.building) === wall;
  return Template.thing({ thing, options, building, walls, text: Data[locale] });
};

const announce = async (client, id, message) => {
  const thing = await Things.one(id);
  const walls = Number(thing.building) === wall;
  await Notice.festival(client, Route.story, async (locale) => {
    const building = thing.building && (await Things.name(thing.building, locale));
    return Strings.inject(Data[locale][Template.kind(thing, walls)].notice, { building, link: message.url });
  });
};

const edit = Errors.guard((channel, message, content) => channel.messages.edit(message, content));

const publish = async (client, id) => {
  const { message } = await Things.one(id);
  if (!message) return;

  const channel = await client.channels.fetch(Route.story);
  await edit(channel, message, await view(id));
};

const schedule = (client, id, delay) => {
  timers.set(Number(id), setTimeout(Errors.guard(close), delay, client, id));
};

const open = async (client, stage, building, choices) => {
  if (!choices.length) return;

  const id = await Things.open(stage, building, duration / 1e3);
  await Things.offer(id, choices);
  schedule(client, id, duration);

  const channel = await client.channels.fetch(Route.story);
  const message = await channel.send(await view(id));
  await Things.attach(id, message.id);
  await announce(client, id, message);
};

const ranked = (options) => [...options].sort((a, b) => Number(b.votes) - Number(a.votes));

const settle = async (options, building) => {
  const take = Number(building) === wall ? Things.fence : (land) => Things.settle(land, building);
  for (const { id } of ranked(options)) if (await take(id)) return id;
  return null;
};

const found = async (client, building) => {
  if (Number(building) !== wall) return open(client, "land", building, await Things.lands(building));
  const { walled } = await Things.counts();
  if (walled) return open(client, "land", building, await Things.walls());
  await Things.enclose();
  await start(building);
};

export const close = async (client, id) => {
  timers.delete(Number(id));

  if (!(await Things.close(id))) return;

  const thing = await Things.one(id);
  const options = await tally(id, Locale.of(Route.story));

  if (thing.stage === "building") {
    const [chosen] = ranked(options);
    await Things.choose(id, chosen.id);
    await publish(client, id);
    if (Number(chosen.id) === NOTHING) return;
    return found(client, chosen.id);
  }

  const land = await settle(options, thing.building);
  await Things.choose(id, land);
  if (land) await start(thing.building);
  await publish(client, id);
};

export const requeue = async () => {
  const site = await Things.raising();
  if (!site) return;

  const steps = await chain(site.event);
  const waiting = await Promise.all(steps.map(Queue.waiting));
  if (!waiting.some(Boolean)) await Queue.push(steps[0]);
};

export const sitting = async () => Boolean(await Things.current());

export const convene = async (client) => {
  if (await Things.current()) return;
  if (await Things.raising()) return;
  if (await Sagas.seasonal()) return;

  const buildings = await Things.buildings();
  if (!buildings.length) return;

  await open(client, "building", null, [...buildings, NOTHING]);
};

export const ready = async ({ building }) => {
  if (!building || Number(building) === wall) return true;
  const cost = await Things.cost(building, "english");
  return cost.every(({ quantity, stock }) => Number(stock) >= Number(quantity));
};

export const complete = async (building) => {
  await Things.pay(building);
  await Things.raise(building);
};

export const vote = async (interaction) => {
  const { customId, user, values, channelId, client } = interaction;
  const [, , id] = customId.split(":");
  const choice = Number(values[0]);
  const locale = Locale.of(channelId);
  const text = Data[locale];

  if (!(await Things.vote(id, user.id, choice))) return interaction.reply({ content: text.closed, flags });

  const options = await tally(id, locale);
  const { title } = options.find((option) => Number(option.id) === choice);
  await interaction.reply({ content: Strings.inject(text.voted, { choice: title }), flags });

  await publish(client, id);
};

export const resume = async (client) => {
  const pending = await Things.pending();
  pending.forEach(({ id, remaining }) => schedule(client, id, Number(remaining) * 1e3));
};
