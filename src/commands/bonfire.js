import * as Discord from "discord.js";

import * as Fire from "@/services/adventure/fire";

import config from "config";

const { most } = config.adventure.fire;

const data = new Discord.SlashCommandBuilder()
  .setName("bonfire")
  .setDescription("Shows the Bonfire's fire, or feeds it with Wood from the Clan stores.")
  .setContexts(Discord.InteractionContextType.Guild)
  .addIntegerOption((option) =>
    option
      .setName("feed")
      .setDescription("Wood to burn from the Clan stores: each one raises the fire by 5 %")
      .setMinValue(1)
      .setMaxValue(most)
      .setRequired(false)
  )
  .addBooleanOption((option) =>
    option.setName("public").setDescription("Show the Bonfire's card publicly").setRequired(false)
  );

const execute = async (interaction) => {
  if (interaction.isChatInputCommand()) return Fire.show(interaction);
};

export default { data, execute };
