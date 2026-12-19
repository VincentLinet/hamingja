import * as Discord from "discord.js";
import config from "config";

import * as Errors from "@/core/errors";
import * as Route from "@/services/channel/route";
import * as Strings from "@/services/strings";
import Data from "@/messages/board";

const { MessageFlags, ButtonStyle } = Discord;

const { ROLE_FESTIVAL, ROLE_QUEST, BOARD, FESTIVAL, ENGLISH, FRENCH } = process.env;

const { guide } = config;

const ROLES = { festival: ROLE_FESTIVAL, quest: ROLE_QUEST };

const CHANNELS = { board: BOARD, story: Route.story, quests: Route.quests, bonfire: FESTIVAL, english: ENGLISH, french: FRENCH };

const LOCALES = { english: "en", french: "fr" };

const flags = MessageFlags.Ephemeral;

const language = ({ locale }) => (locale?.startsWith("fr") ? "french" : "english");

const fill = (text, names, mention) =>
  Object.keys(names).reduce((filled, key) => filled.replaceAll(`%${key}`, mention(key)), text);

const channel = (key) => (CHANNELS[key] ? `<#${CHANNELS[key]}>` : `#${key}`);

const role = (key) => (ROLES[key] ? `<@&${ROLES[key]}>` : `@${Data.roles[key].label}`);

const button = (key) =>
  new Discord.ButtonBuilder()
    .setCustomId(`board:role:${key}`)
    .setStyle(ButtonStyle.Secondary)
    .setLabel(Data.roles[key].label)
    .setEmoji(Data.roles[key].emoji);

const link = (locale) =>
  new Discord.ButtonBuilder()
    .setStyle(ButtonStyle.Link)
    .setURL(`${guide}/${LOCALES[locale]}`)
    .setLabel(Data[locale].read)
    .setEmoji("📖");

const row = (buttons) => (buttons.length ? [new Discord.ActionRowBuilder().addComponents(buttons)] : []);

const edda = (locale) => ({
  content: fill(Data[locale].edda, CHANNELS, channel),
  components: row([link(locale)]),
  allowedMentions: { parse: [] }
});

const calls = () => ({
  content: fill(Data.roles.content, ROLES, role),
  components: row(
    Object.keys(ROLES)
      .filter((key) => ROLES[key])
      .map(button)
  ),
  allowedMentions: { parse: [] }
});

export const post = async (interaction) => {
  const { channel: place } = interaction;
  await interaction.deferReply({ flags });
  for (const message of [edda("english"), edda("french"), calls()]) await place.send(message);
  await interaction.editReply(Data[language(interaction)].posted);
};

const swap = Errors.guard(async (member, id) => {
  const held = member.roles.cache.has(id);
  await (held ? member.roles.remove(id) : member.roles.add(id));
  return held ? "removed" : "added";
});

export const toggle = async (interaction) => {
  const { customId, member } = interaction;
  const [, , key] = customId.split(":");
  const id = ROLES[key];
  const text = Data[language(interaction)];
  const done = id && (await swap(member, id));
  const content = done ? Strings.inject(text[done], { role: `<@&${id}>` }) : text.failed;
  await interaction.reply({ content, flags });
};
