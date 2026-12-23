import * as Discord from "discord.js";

import * as Sagas from "@/models/adventure/saga";
import * as Events from "@/models/adventure/event";
import * as Participants from "@/models/adventure/participant";
import * as Searches from "@/models/adventure/search";
import * as Pieces from "@/models/user/inventory";
import * as Inventory from "@/services/user/inventory";
import * as Party from "@/services/adventure/party";
import * as Strings from "@/services/strings";
import * as Text from "@/messages/adventure";

const { MessageFlags, ButtonStyle } = Discord;

const flags = MessageFlags.Ephemeral;

const ROWS = 5;

const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];

const roll = async (event, user, saga) => {
  const loot = await Events.loot(event);
  const found = [];
  for (const { id, title, rarity, chance } of loot) {
    if (Math.random() >= Number(chance)) continue;
    if (rarity === "legendary" && !(await Pieces.claim(id))) continue;
    found.push({ id: await Pieces.give(user, id, saga), title });
  }
  return found;
};

const button = (action, piece, locale, label, style) =>
  new Discord.ButtonBuilder().setCustomId(`adventure:${action}:${piece}:${locale}`).setLabel(label).setStyle(style);

const row = (locale, text, packing) => (piece) =>
  new Discord.ActionRowBuilder().addComponents(
    [
      button("wear", piece.id, locale, `${text.equip} · ${piece.title}`.slice(0, 80), ButtonStyle.Primary),
      packing && button("wrap", piece.id, locale, text.pack, ButtonStyle.Secondary)
    ].filter(Boolean)
  );

export const search = async (interaction) => {
  const { customId, user } = interaction;
  const [, , id, locale] = customId.split(":");
  const { spoils: text } = Text.load(locale).Frame;
  const reply = (content) => interaction.reply({ content, flags });

  const saga = await Sagas.one(id);
  if (saga?.status !== "success") return reply(text.unsettled);
  const event = await Events.one(saga.event);
  const participants = Party.rewarded({ event, participants: await Participants.list(id) });
  if (!participants.some((participant) => String(participant.user) === user.id)) return reply(text.outsider);
  if (!(await Searches.mark(id, user.id))) return reply(pick(text.searched));

  const found = await roll(saga.event, user.id, id);
  if (!found.length) return reply(pick(text.nothing));

  const packing = await Inventory.feasting();
  const content = found.map(({ title }) => Strings.inject(text.found, { item: title })).join("\n");
  const components = found.slice(0, ROWS).map(row(locale, text, packing));
  await interaction.reply({ content, components, flags });
  return true;
};

export const wear = async (interaction) => {
  const { customId, user } = interaction;
  const [, , id, locale] = customId.split(":");
  const { inventory, spoils } = Text.load(locale).Frame;

  const piece = await Pieces.one(id, user.id);
  if (!piece) return interaction.reply({ content: spoils.lost, flags });
  await interaction.reply({ content: await Inventory.wear(user.id, piece, false, inventory), flags });
};

export const wrap = async (interaction) => {
  const { customId, user } = interaction;
  const [, , id, locale] = customId.split(":");
  const { spoils: text } = Text.load(locale).Frame;

  if (!(await Inventory.feasting())) return interaction.reply({ content: text.unpackable, flags });
  const piece = await Pieces.one(id, user.id);
  if (!piece || !(await Pieces.wrap(id, user.id))) return interaction.reply({ content: text.lost, flags });
  await interaction.reply({ content: Strings.inject(text.packed, { item: piece.title }), flags });
};
