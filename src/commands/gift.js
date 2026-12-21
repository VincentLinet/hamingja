import * as Discord from "discord.js";

import * as Inventory from "@/services/user/inventory";

const data = new Discord.SlashCommandBuilder()
  .setName("gift")
  .setDescription("On Yule Day, give a piece of your pack to another member.")
  .setContexts(Discord.InteractionContextType.Guild)
  .addUserOption((option) => option.setName("member").setDescription("Who receives it.").setRequired(true))
  .addIntegerOption((option) =>
    option.setName("item").setDescription("The piece to give.").setRequired(true).setAutocomplete(true)
  );

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Inventory.presents(interaction);
  if (interaction.isChatInputCommand()) return Inventory.gift(interaction);
};

export default { data, execute };
