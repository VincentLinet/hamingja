import { Events } from "discord.js";
import * as Board from "@/services/board";

const name = Events.MessageReactionAdd;
const kind = "on";

const execute = async (reaction, user) => {
  await Board.react(reaction, user, true);
};

const event = { name, kind, execute };

export default event;
