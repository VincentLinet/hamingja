import config from "config";

import * as Things from "@/models/thing";

const { adventure, thing } = config;
const { wall, major } = adventure;

const need = async () => {
  const cost = await Things.cost(thing.wall, "english");
  return (
    Math.max(
      cost.reduce((sum, { quantity }) => sum + Number(quantity), 0),
      1
    ) * wall.strength
  );
};

const stocked = async () => {
  const cost = await Things.cost(thing.wall, "english");
  return cost.every(({ quantity, stock }) => Number(stock) >= Number(quantity));
};

export const trial = ({ building, automatic }) => Number(building) === thing.wall && !Number(automatic);

export const open = async () => {
  if (!(await Things.walling()).length) await Things.enclose();
  return (await Things.walling()).length * (await need());
};

export const raise = async ({ power }, progress) => {
  const land = await need();
  const waiting = await Things.walling();
  const built = Math.round(Number(power) / land) - waiting.length;
  const due = Math.floor(Number(progress) / major.share / land) - built;
  let walled = 0;
  while (walled < Math.min(due, waiting.length) && (await stocked())) {
    await Things.pay(thing.wall);
    await Things.fortify(waiting[walled]);
    walled += 1;
  }
  return walled === waiting.length;
};

export const success = async ({ power }) =>
  Math.round(Number(power) / (await need())) > (await Things.walling()).length;

export const release = async () => Things.release();
