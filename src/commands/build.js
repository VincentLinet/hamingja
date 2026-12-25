import * as Discord from "discord.js";

import * as Build from "@/services/land/build";

const data = new Discord.SlashCommandBuilder()
  .setName("build")
  .setDescription("Raise a home or an annex on your land, with the whole Clan's hands.")
  .setContexts(Discord.InteractionContextType.Guild)
  .addSubcommand((command) =>
    command
      .setName("raise")
      .setDescription("Choose what to raise on your land: its raising joins the major queue.")
      .addIntegerOption((option) =>
        option.setName("building").setDescription("The building to raise.").setRequired(true).setAutocomplete(true)
      )
      .addStringOption((option) =>
        option.setName("name").setDescription("A workshop's name, like Juni's Pickle Paradise.").setMaxLength(50)
      )
      .addStringOption((option) =>
        option.setName("product").setDescription("The one product a workshop makes, like Pickles.").setMaxLength(50)
      )
  )
  .addSubcommand((command) =>
    command.setName("withdraw").setDescription("Withdraw the work waiting on your land, before it begins.")
  );

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Build.suggest(interaction);
  if (!interaction.isChatInputCommand()) return;
  if (interaction.options.getSubcommand() === "withdraw") return Build.withdraw(interaction);
  return Build.raise(interaction);
};

export default { data, execute };
