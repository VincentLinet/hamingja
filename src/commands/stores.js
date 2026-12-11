import * as Discord from "discord.js";

import * as Stores from "@/services/stores";

const data = new Discord.SlashCommandBuilder().setName("stores").setDescription("Look into the stores of the Clan.");

const execute = async (interaction) => {
  if (interaction.isChatInputCommand()) Stores.show(interaction);
};

export default { data, execute };
