import * as Discord from "discord.js";

import * as Inventory from "@/services/user/inventory";

const data = new Discord.SlashCommandBuilder()
  .setName("gift")
  .setDescription("During the feast and on Yule Day, pack a piece of your bag as a present for another member.")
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
