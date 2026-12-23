import * as Discord from "discord.js";

import * as Inventory from "@/services/user/inventory";

const data = new Discord.SlashCommandBuilder()
  .setName("drop")
  .setDescription("Leave pieces of your pack in the Clan stores.")
  .setContexts(
    Discord.InteractionContextType.Guild,
    Discord.InteractionContextType.BotDM,
    Discord.InteractionContextType.PrivateChannel
  )
  .addIntegerOption((option) =>
    option.setName("item").setDescription("What to leave.").setRequired(true).setAutocomplete(true)
  )
  .addIntegerOption((option) => option.setName("quantity").setDescription("How many, one by default.").setMinValue(1));

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Inventory.spares(interaction);
  if (interaction.isChatInputCommand()) return Inventory.drop(interaction);
};

export default { data, execute };
