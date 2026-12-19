import * as Discord from "discord.js";
import config from "config";

import * as Models from "@/models/land";
import * as Locale from "@/services/locale";
import * as Strings from "@/services/strings";
import Data from "@/messages/land";

const { MessageFlags } = Discord;

const flags = MessageFlags.Ephemeral;

const { land: { rank, hall } } = config;

const refuse = (interaction, content) => interaction.reply({ content, flags });

export const claim = async (interaction) => {
  const { user, member, channelId, options } = interaction;
  const locale = Locale.of(channelId);
  const text = Data[locale];

  const standing = await Models.standing(user.id, rank, hall);
  if (!standing) return refuse(interaction, text.missing);
  if (!Number(standing.open)) return refuse(interaction, text.closed);

  const land = await Models.one(options.getInteger("land"), locale);
  if (!land) return refuse(interaction, text.missing);
  if (land.kind !== "homestead") return refuse(interaction, text.community);
  if (land.owner) return refuse(interaction, text.taken);

  if (standing.land) return refuse(interaction, text.holding);
  if (!Number(standing.worthy)) return refuse(interaction, Strings.inject(text.unworthy, { rank: standing.rank }));

  const claimed = await Models.claim(land.id, user.id, rank, hall);
  if (!claimed) return refuse(interaction, text.taken);

  const name = member?.displayName ?? user.displayName;
  await interaction.reply({ content: Strings.inject(text.claimed, { member: name, land: land.title ?? land.id }) });
};

export const suggest = async (interaction) => {
  const { channelId, options } = interaction;
  const locale = Locale.of(channelId);
  const text = Data[locale];

  const lands = await Models.search(options.getFocused(), locale);
  const choices = lands.map(({ id, title, size }) => ({
    name: Strings.inject(text.choice, { id, land: title ?? id, size }).slice(0, 100),
    value: Number(id)
  }));

  await interaction.respond(choices);
};
