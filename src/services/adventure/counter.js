import config from "config";

import * as Random from "@/libs/random";
import * as Experience from "@/services/user/experience";
import * as Adventure from "@/services/adventure";

const { adventure } = config;
const { threshold, spread } = adventure;

const roll = () => Random.around(threshold, spread);

const state = { points: 0, goal: roll() };

export const tick = (message) => {
  const { author, client } = message;

  if (author.bot) return;

  state.points += Experience.evaluate(message);
  if (state.points < state.goal) return;

  state.points = 0;
  state.goal = roll();

  Adventure.trigger(client);
};
