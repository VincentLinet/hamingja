import config from "config";

import * as Pause from "@/models/adventure/pause";
import * as Errors from "@/core/errors";
import * as Random from "@/libs/random";
import * as Experience from "@/services/user/experience";
import * as Adventure from "@/services/adventure";

const { adventure } = config;
const { threshold, spread } = adventure;

const roll = () => Random.around(threshold, spread);

const state = { points: 0, goal: roll() };

export const tick = Errors.guard(async (message) => {
  const { author, client } = message;

  if (author.bot) return;

  state.points += Experience.evaluate(message);
  if (state.points < state.goal) return;

  state.points = 0;
  state.goal = roll();

  if (await Pause.held("minor")) return;

  await Adventure.trigger(client);
});
