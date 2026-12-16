import * as Discord from "discord.js";

import * as Models from "@/models/user/inventory";
import * as Stock from "@/models/adventure/stock";
import * as Locale from "@/services/locale";
import * as Strings from "@/services/strings";
import * as Base from "@/templates/base";
import * as Text from "@/messages/adventure";

const { MessageFlags } = Discord;

const flags = MessageFlags.Ephemeral;

const SLOTS = ["twohand", "mainhand", "offhand", "head", "shoulders", "chest", "hands", "legs", "feet"];

const CONFLICTS = {
  twohand: ["twohand", "mainhand", "offhand"],
  mainhand: ["mainhand", "twohand"],
  offhand: ["offhand", "twohand"],
  accessory: []
};

const clashes = (slot) => CONFLICTS[slot] ?? [slot];

const frame = (interaction) => Text.load(Locale.of(interaction.channelId)).Frame.inventory;

export const power = async (user) => Models.power(user);

const worn = (items, text) => {
  const equipped = items.filter(({ equipped }) => Number(equipped));
  const hands = equipped.some(({ slot }) => slot === "twohand") ? ["twohand"] : ["mainhand", "offhand"];
  const slots = SLOTS.filter((slot) => !slot.endsWith("hand") || hands.includes(slot));

  const lines = slots.map((slot) => {
    const piece = equipped.find((item) => item.slot === slot);
    const value = piece ? Strings.inject(text.piece, { item: piece.title, power: piece.power }) : text.bare;
    return `**${text.slots[slot]}** · ${value}`;
  });

  const accessories = equipped
    .filter(({ slot }) => slot === "accessory")
    .map(({ title, power }) => Strings.inject(text.piece, { item: title, power }));

  return [...lines, `**${text.slots.accessory}** · ${accessories.join(", ") || text.bare}`].join("\n");
};

const pack = (items, text) => {
  const counts = items
    .filter(({ equipped }) => !Number(equipped))
    .reduce((acc, { title, power }) => ({ ...acc, [title]: { power, quantity: (acc[title]?.quantity ?? 0) + 1 } }), {});

  return Object.entries(counts)
    .map(([item, { quantity, power }]) => Strings.inject(text.line, { item, quantity, power }))
    .join("\n");
};

export const show = async (interaction) => {
  const { user, member, options } = interaction;
  const text = frame(interaction);

  const visible = options.getBoolean("public") ?? false;

  const items = await Models.list(user.id);
  const strength = await power(user.id);

  const fields = [
    { name: text.worn, value: worn(items, text) },
    { name: text.pack, value: pack(items, text) || text.empty }
  ];

  await interaction.reply({
    ...Base.message({
      title: Strings.inject(text.title, { member: member?.displayName ?? user.displayName }),
      fields,
      footer: { text: Strings.inject(text.footer, { power: strength }) }
    }),
    flags: visible ? undefined : MessageFlags.Ephemeral
  });
};

const lent = ({ borrowed }) => Number(borrowed);

const restore = async (pieces) => {
  if (!pieces.length) return;
  await Models.release(pieces.map(({ id }) => id));
  await Stock.add(pieces.map(({ item }) => [item, 1]));
};

const names = (pieces) => pieces.map(({ title }) => title).join(", ");

const choose = (choice, user) => (choice < 0 ? Stock.piece(-choice) : Models.one(choice, user));

export const equip = async (interaction) => {
  const { user, options } = interaction;
  const text = frame(interaction);
  const choice = options.getInteger("item");
  const stored = choice < 0;

  const piece = await choose(choice, user.id);
  if (!piece) return interaction.reply({ content: stored ? text.gone : text.missing, flags });
  if (!piece.slot) return interaction.reply({ content: Strings.inject(text.unwearable, { item: piece.title }), flags });
  if (Number(piece.equipped))
    return interaction.reply({ content: Strings.inject(text.already, { item: piece.title }), flags });
  if (stored && !(await Stock.take(piece.item))) return interaction.reply({ content: text.gone, flags });

  const items = await Models.list(user.id);
  const removed = items.filter(({ equipped, slot }) => Number(equipped) && clashes(piece.slot).includes(slot));
  const returned = removed.filter(lent);
  const kept = removed.filter((removal) => !lent(removal));

  await restore(returned);
  if (kept.length) await Models.vacate(user.id, clashes(piece.slot));
  if (stored) await Models.borrow(user.id, piece.item);
  else await Models.wear(piece.id, user.id, 1);

  const slot = text.slots[piece.slot].toLowerCase();
  const content = [
    Strings.inject(stored ? text.borrowed : text.equipped, { item: piece.title, slot }),
    kept.length && Strings.inject(text.removed, { items: names(kept) }),
    returned.length && Strings.inject(text.returned, { items: names(returned) })
  ]
    .filter(Boolean)
    .join("\n");

  await interaction.reply({ content, flags });
};

export const unequip = async (interaction) => {
  const { user, options } = interaction;
  const text = frame(interaction);

  const piece = await Models.one(options.getInteger("item"), user.id);
  if (!piece || !Number(piece.equipped)) return interaction.reply({ content: text.missing, flags });

  if (lent(piece)) await restore([piece]);
  else await Models.wear(piece.id, user.id, 0);

  const content = Strings.inject(lent(piece) ? text.restored : text.unequipped, { item: piece.title });
  await interaction.reply({ content, flags });
};

const option =
  (text, label) =>
  ({ id, title, slot }) => ({
    name: [title, text.slots[slot], label].filter(Boolean).join(" · ").slice(0, 100),
    value: Number(id)
  });

export const suggest = async (interaction, equipped) => {
  const { user, options } = interaction;
  const text = frame(interaction);
  const query = options.getFocused();

  const items = await Models.search(user.id, query, equipped);
  const stored = equipped ? [] : await Stock.gear(query);
  const choices = [
    ...items.map(option(text)),
    ...stored.map(({ id, ...piece }) => option(text, text.stores)({ ...piece, id: -id }))
  ];

  await interaction.respond(choices.slice(0, 25));
};
