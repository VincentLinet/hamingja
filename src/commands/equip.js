import * as Discord from "discord.js";

import * as Inventory from "@/services/user/inventory";

const data = new Discord.SlashCommandBuilder()
  .setName("equip")
  .setDescription("Wear an item from your pack or from the Clan stores.")
  .setContexts(
    Discord.InteractionContextType.Guild,
    Discord.InteractionContextType.BotDM,
    Discord.InteractionContextType.PrivateChannel
  )
  .addIntegerOption((option) =>
    option.setName("item").setDescription("The item to wear.").setRequired(true).setAutocomplete(true)
  );

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Inventory.suggest(interaction, 0);
  if (interaction.isChatInputCommand()) return Inventory.equip(interaction);
};

export default { data, execute };
