import * as Discord from "discord.js";

import * as Inventory from "@/services/user/inventory";

const data = new Discord.SlashCommandBuilder()
  .setName("unequip")
  .setDescription("Take off an item you wear.")
  .setContexts(
    Discord.InteractionContextType.Guild,
    Discord.InteractionContextType.BotDM,
    Discord.InteractionContextType.PrivateChannel
  )
  .addIntegerOption((option) =>
    option.setName("item").setDescription("The item to take off.").setRequired(true).setAutocomplete(true)
  );

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Inventory.suggest(interaction, 1);
  if (interaction.isChatInputCommand()) return Inventory.unequip(interaction);
};

export default { data, execute };
