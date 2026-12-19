import { Events } from "discord.js";
import * as Board from "@/services/board";

const name = Events.MessageReactionRemove;
const kind = "on";

const execute = async (reaction, user) => {
  await Board.react(reaction, user, false);
};

const event = { name, kind, execute };

export default event;
