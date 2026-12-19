import * as Discord from "discord.js";

import * as Board from "@/services/board";

const data = new Discord.SlashCommandBuilder()
  .setName("board")
  .setDescription("Post the Longhouse's guide and the buttons choosing the roles Hamingja calls members with.")
  .setDefaultMemberPermissions(Discord.PermissionFlagsBits.ManageGuild);

const execute = async (interaction) => {
  if (interaction.isChatInputCommand()) return Board.post(interaction);
};

export default { data, execute };
