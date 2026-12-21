import * as Discord from "discord.js";

import * as Stock from "@/models/adventure/stock";
import * as Locale from "@/services/locale";
import * as Strings from "@/services/strings";
import * as Base from "@/templates/base";
import * as Text from "@/messages/adventure";

const { MessageFlags, ButtonStyle } = Discord;

const flags = MessageFlags.Ephemeral;

const COURSES = ["meal", "drink"];

const worn = ({ slot }) => Boolean(slot) && !COURSES.includes(slot);

const SECTIONS = { all: () => true, gear: worn, resources: (item) => !worn(item) };

const tab = (section, locale, current, label) =>
  new Discord.ButtonBuilder()
    .setCustomId(`stores:${section}:${locale}`)
    .setLabel(label)
    .setStyle(section === current ? ButtonStyle.Primary : ButtonStyle.Secondary)
    .setDisabled(section === current);

const view = async (section, locale) => {
  const { title, empty, none, line, sections } = Text.load(locale).Frame.stock;

  const stored = await Stock.list();
  const items = stored.filter(SECTIONS[section]);
  const lines = items.map(({ title, quantity }) => Strings.inject(line, { item: title, quantity })).join("\n");
  const description = lines || (stored.length ? none : empty);
  const tabs = Object.keys(SECTIONS).map((name) => tab(name, locale, section, sections[name]));

  return { ...Base.message({ title, description }), components: [new Discord.ActionRowBuilder().addComponents(tabs)] };
};

export const show = async (interaction) =>
  interaction.reply({ ...(await view("all", Locale.of(interaction.channelId))), flags });

export const browse = async (interaction) => {
  const [, section, locale] = interaction.customId.split(":");
  await interaction.update(await view(SECTIONS[section] ? section : "all", locale));
};
