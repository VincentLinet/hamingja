import config from "config";

import * as Pause from "@/models/adventure/pause";
import * as Counters from "@/models/adventure/counter";
import * as Errors from "@/core/errors";
import * as Random from "@/libs/random";
import * as Experience from "@/services/user/experience";
import * as Adventure from "@/services/adventure";

const { adventure } = config;
const { threshold, spread } = adventure;

const KIND = "minor";

const roll = () => Random.around(threshold, spread);

const load = async () => {
  const saved = await Counters.one(KIND);
  return saved ? { points: Number(saved.points), goal: Number(saved.goal) } : { points: 0, goal: roll() };
};

let counter;

export const tick = Errors.guard(async (message) => {
  const { author, client } = message;

  if (author.bot) return;

  counter ??= await load();

  counter.points += Experience.evaluate(message);
  const reached = counter.points >= counter.goal;
  if (reached) Object.assign(counter, { points: 0, goal: roll() });

  await Counters.save(KIND, counter);
  if (!reached || (await Pause.held(KIND))) return;

  await Adventure.trigger(client);
});
