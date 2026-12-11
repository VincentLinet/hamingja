import * as Discord from "discord.js";

import * as Inventory from "@/services/user/inventory";

const data = new Discord.SlashCommandBuilder()
  .setName("inventory")
  .setDescription("Look into your pack.")
  .setContexts(
    Discord.InteractionContextType.Guild,
    Discord.InteractionContextType.BotDM,
    Discord.InteractionContextType.PrivateChannel
  )
  .addBooleanOption((option) =>
    option.setName("public").setDescription("Show your inventory publicly").setRequired(false)
  );

const execute = async (interaction) => {
  if (interaction.isChatInputCommand()) Inventory.show(interaction);
};

export default { data, execute };
