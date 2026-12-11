import * as Discord from "discord.js";

import * as Lands from "@/services/land";

const data = new Discord.SlashCommandBuilder()
  .setName("land")
  .setDescription("Claim a free land of Eldvangr and keep your hearth there.")
  .setContexts(Discord.InteractionContextType.Guild)
  .addIntegerOption((option) =>
    option.setName("land").setDescription("The land to claim.").setRequired(true).setAutocomplete(true)
  );

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Lands.suggest(interaction);
  if (interaction.isChatInputCommand()) return Lands.claim(interaction);
};

export default { data, execute };
