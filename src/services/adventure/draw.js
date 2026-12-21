import config from "config";

import * as Events from "@/models/adventure/event";

const { adventure } = config;
const { wild, shares } = adventure;

const chance = (share = 0) => Math.random() < share;

const any = (list) => list[Math.floor(Math.random() * list.length)];

const least = (events) => {
  const low = Math.min(...events.map(({ sent }) => Number(sent)));
  return any(events.filter(({ sent }) => Number(sent) === low));
};

const weighted = (tags) => {
  const total = tags.reduce((sum, { weight }) => sum + weight, 0);
  let roll = Math.random() * total;
  return tags.find(({ weight }) => (roll -= weight) < 0) ?? tags.at(-1);
};

const carrying = (events, tag) => events.filter(({ tags }) => tags.includes(tag));

const pool = (events, { night, seasons }, pulls) => {
  const pull = pulls.find(({ tag, share }) => carrying(events, tag).length && chance(share));
  if (pull) return { events: carrying(events, pull.tag) };

  const dark = events.filter(({ sky }) => sky === "night");
  if (night && dark.length && chance(shares.night)) return { events: dark };

  const season = seasons.find((name) => chance(shares[name]) && events.some((event) => event.season === name));
  if (season) return { events: events.filter((event) => event.season === season) };

  const common = events.filter(({ season, sky }) => !season && sky !== "night");
  return { events: common.length ? common : events, common: true };
};

const choose = ({ events, common }, weights) => {
  const tags = weights
    .map(({ id, weight, gathering = 0 }) => ({ id, weight: common ? weight + gathering : weight }))
    .filter(({ id, weight }) => weight > 0 && events.some((event) => event.tags.includes(id)));
  if (!tags.length || chance(wild)) return least(events);

  const { id } = weighted(tags);
  return least(events.filter((event) => event.tags.includes(id)));
};

export const pick = async (sky) => {
  const events = await Events.candidates(sky.night ? "night" : "day", sky.seasons);
  if (!events.length) return;

  const chosen = choose(pool(events, sky, await Events.pulls()), await Events.weights());
  return Events.one(chosen.id);
};
