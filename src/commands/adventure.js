import * as Discord from "discord.js";

import * as Adventure from "@/services/adventure";

const data = new Discord.SlashCommandBuilder()
  .setName("adventure")
  .setDescription("Summon a saga for the Clan right now.")
  .setDefaultMemberPermissions(Discord.PermissionFlagsBits.ManageEvents)
  .addIntegerOption((option) =>
    option.setName("event").setDescription("A specific event, otherwise the next one in line.").setAutocomplete(true)
  )
  .addBooleanOption((option) =>
    option
      .setName("repost")
      .setDescription("Post the running major events again at the bottom of the festival channel.")
  );

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Adventure.suggest(interaction);
  if (interaction.isChatInputCommand()) return Adventure.summon(interaction);
};

export default { data, execute };
