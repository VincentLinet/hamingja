import * as Discord from "discord.js";

import * as Stock from "@/models/adventure/stock";
import * as Locale from "@/services/locale";
import * as Strings from "@/services/strings";
import * as Base from "@/templates/base";
import * as Text from "@/messages/adventure";

const { MessageFlags } = Discord;

const flags = MessageFlags.Ephemeral;

export const show = async (interaction) => {
  const { Frame } = Text.load(Locale.of(interaction.channelId));
  const { title, empty, line } = Frame.stock;

  const items = await Stock.list();
  const description =
    items.map(({ title, quantity }) => Strings.inject(line, { item: title, quantity })).join("\n") || empty;

  await interaction.reply({ ...Base.message({ title, description }), flags });
};
