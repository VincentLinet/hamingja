import * as Discord from "discord.js";

import * as Board from "@/services/board";

const data = new Discord.SlashCommandBuilder()
  .setName("board")
  .setDescription("Choose the calls of Hamingja.")
  .addSubcommand((command) =>
    command.setName("festival").setDescription("Be called, or no longer, for the great sagas and the Festival's news.")
  )
  .addSubcommand((command) =>
    command.setName("quest").setDescription("Be called, or no longer, for every new minor quest.")
  );

const execute = async (interaction) => {
  if (interaction.isChatInputCommand()) return Board.toggle(interaction);
};

export default { data, execute };
