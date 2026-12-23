import * as Discord from "discord.js";

import * as Inventory from "@/services/user/inventory";

const data = new Discord.SlashCommandBuilder()
  .setName("open")
  .setDescription("From Yule Day on, open a present waiting in your bag.")
  .setContexts(Discord.InteractionContextType.Guild)
  .addIntegerOption((option) =>
    option.setName("present").setDescription("The present to open.").setRequired(true).setAutocomplete(true)
  );

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Inventory.wrappings(interaction);
  if (interaction.isChatInputCommand()) return Inventory.open(interaction);
};

export default { data, execute };
