import config from "config";

import * as Sky from "@/libs/sky";

const { sky } = config;
const { latitude, longitude, timezone, seasons } = sky;
const { eve, hours } = sky.solstice;

const DAY = 864e5;

const within = (today, { from, to }) => (from <= to ? today >= from && today <= to : today >= from || today <= to);

const HOUR = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "numeric", hourCycle: "h23" });

export const day = (date) => Sky.day(date, timezone);

const solstices = new Map();

export const solstice = (date = new Date()) => {
  const year = date.getUTCFullYear();
  if (!solstices.has(year)) solstices.set(year, day(Sky.solstice(year)));
  return solstices.get(year);
};

const hour = (date) => Number(HOUR.format(date));

const ordinal = (text) => Date.parse(`${text}T00:00:00Z`) / DAY;

const solar = (date) => {
  const elapsed = (ordinal(day(date)) - ordinal(solstice(date)) + 1) * 24 + hour(date) - eve;
  return elapsed >= 0 && elapsed < hours;
};

export const of = (date = new Date()) => {
  const today = day(date);
  const longest = solar(date);
  const active = Object.entries(seasons)
    .filter(([, window]) => within(today.slice(5), window))
    .map(([season]) => season);

  return {
    today,
    hour: hour(date),
    night: longest || Sky.down(date, latitude, longitude),
    seasons: longest ? ["solstice", ...active] : active
  };
};
