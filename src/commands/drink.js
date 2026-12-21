import * as Discord from "discord.js";

import * as Inventory from "@/services/user/inventory";

const data = new Discord.SlashCommandBuilder()
  .setName("drink")
  .setDescription("Drink something before your next quest")
  .setContexts(
    Discord.InteractionContextType.Guild,
    Discord.InteractionContextType.BotDM,
    Discord.InteractionContextType.PrivateChannel
  )
  .addIntegerOption((option) =>
    option
      .setName("item")
      .setDescription(" Mead from the Clan stores, or a drink from your pack.:What to drink.")
      .setRequired(true)
      .setAutocomplete(true)
  );

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Inventory.courses(interaction, "drink");
  if (interaction.isChatInputCommand()) return Inventory.serve(interaction, "drink");
};

export default { data, execute };
