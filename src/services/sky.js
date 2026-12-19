import config from "config";

import * as Sky from "@/libs/sky";

const { sky } = config;
const { latitude, longitude, timezone, seasons } = sky;

const within = (today, { from, to }) => (from <= to ? today >= from && today <= to : today >= from || today <= to);

const HOUR = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "numeric", hourCycle: "h23" });

export const day = (date) => Sky.day(date, timezone);

const solstices = new Map();

export const solstice = (date = new Date()) => {
  const year = date.getUTCFullYear();
  if (!solstices.has(year)) solstices.set(year, day(Sky.solstice(year)));
  return solstices.get(year);
};

export const of = (date = new Date()) => {
  const today = day(date);
  const longest = today === solstice(date);
  const active = Object.entries(seasons)
    .filter(([, window]) => within(today.slice(5), window))
    .map(([season]) => season);

  return {
    today,
    hour: Number(HOUR.format(date)),
    night: longest || Sky.down(date, latitude, longitude),
    seasons: longest ? ["solstice", ...active] : active
  };
};
