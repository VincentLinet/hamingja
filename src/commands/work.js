import * as Discord from "discord.js";

import * as Work from "@/services/work";

const data = new Discord.SlashCommandBuilder()
  .setName("work")
  .setDescription("Work your annexes, or cook by the Bonfire, for the Clan stores.")
  .setContexts(Discord.InteractionContextType.Guild)
  .addSubcommand((command) =>
    command
      .setName("start")
      .setDescription("Set to work: the inputs come from the Clan stores, and what you make goes back to them.")
      .addStringOption((option) =>
        option.setName("work").setDescription("What to make, and where.").setRequired(true).setAutocomplete(true)
      )
  )
  .addSubcommand((command) => command.setName("skills").setDescription("Your crafts, their levels and your work."))
  .addSubcommand((command) =>
    command
      .setName("invite")
      .setDescription("Let a member work the annexes of your land.")
      .addUserOption((option) => option.setName("member").setDescription("The member to invite.").setRequired(true))
  )
  .addSubcommand((command) =>
    command
      .setName("dismiss")
      .setDescription("Stop a member from working the annexes of your land.")
      .addUserOption((option) => option.setName("member").setDescription("The member to dismiss.").setRequired(true))
  );

const RUN = {
  start: Work.start,
  skills: Work.skills,
  invite: (interaction) => Work.invite(interaction, true),
  dismiss: (interaction) => Work.invite(interaction, false)
};

const execute = async (interaction) => {
  if (interaction.isAutocomplete()) return Work.suggest(interaction);
  if (!interaction.isChatInputCommand()) return;
  return RUN[interaction.options.getSubcommand()](interaction);
};

export default { data, execute };
