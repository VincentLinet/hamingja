import * as Discord from "discord.js";

import * as Errors from "@/core/errors";
import * as Strings from "@/services/strings";
import Data from "@/messages/board";

const { MessageFlags } = Discord;

const { BOARD, ROLE_FESTIVAL, ROLE_QUEST, EMOJI_FESTIVAL, EMOJI_QUEST } = process.env;

const ROLES = { festival: ROLE_FESTIVAL, quest: ROLE_QUEST };

const EMOJIS = new Map([
  [EMOJI_FESTIVAL, ROLE_FESTIVAL],
  [EMOJI_QUEST, ROLE_QUEST]
]);

const flags = MessageFlags.Ephemeral;

const language = ({ locale }) => (locale?.startsWith("fr") ? "french" : "english");

const assign = Errors.guard(async (guild, user, role, given) => {
  const member = await guild.members.fetch(user);
  await (given ? member.roles.add(role) : member.roles.remove(role));
  return given ? "added" : "removed";
});

export const toggle = async (interaction) => {
  const { guild, member, options } = interaction;
  const role = ROLES[options.getSubcommand()];
  const text = Data[language(interaction)];
  const done = role && (await assign(guild, member.id, role, !member.roles.cache.has(role)));
  const content = done ? Strings.inject(text[done], { role: `<@&${role}>` }) : text.failed;
  await interaction.reply({ content, flags, allowedMentions: { parse: [] } });
};

export const react = async (reaction, user, given) => {
  const { message, emoji } = reaction;
  const role = EMOJIS.get(emoji.id);
  if (user.bot || !role || message.channelId !== BOARD) return;
  await assign(message.guild, user.id, role, given);
};
