import * as Discord from "discord.js";

import * as Inventory from "@/services/user/inventory";

const data = new Discord.SlashCommandBuilder()
  .setName("eat")
  .setDescription("Eat something before your next quest")
  .setContexts(
    Discord.InteractionContextType.Guild,
    Discord.InteractionContextType.BotDM,
    Discord.InteractionContextType.PrivateChannel
  )
  .addIntegerOption((option) =>
    option
      .setName("item")
      .setDescription(" Food from the Clan stores, or a dish from your pack.:What to eat.")
      .setRequired(true)
      .setAutocomplete(true)
  );

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Inventory.courses(interaction, "meal");
  if (interaction.isChatInputCommand()) return Inventory.serve(interaction, "meal");
};

export default { data, execute };
