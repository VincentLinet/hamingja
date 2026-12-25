import * as Discord from "discord.js";

import * as Base from "@/templates/base";
import * as Strings from "@/services/strings";

const COLOR = 0x6a4fc4;

export const kind = (thing, walls) => (thing.stage === "building" ? "building" : walls ? "wall" : "land");

const needs = (cost, text) =>
  cost.map(({ title, quantity, stock }) => Strings.inject(text.need, { title, quantity, stock })).join(" · ");

const totals = (cost, text) =>
  cost.map(({ title, quantity }) => Strings.inject(text.total, { title, quantity })).join(" · ");

const line = (format, text) => (option) => {
  const shown = Strings.inject(format.line, { ...option, votes: Number(option.votes) });
  return option.cost?.length ? `${shown}\n-# ${needs(option.cost, text)}` : shown;
};

const choice = (format, text) => (option) => ({
  label: Strings.inject(format.label, option).slice(0, 100),
  value: String(option.id),
  ...(option.cost?.length && { description: totals(option.cost, text).slice(0, 100) })
});

const menu = (thing, options, format, text) =>
  new Discord.ActionRowBuilder().addComponents(
    new Discord.StringSelectMenuBuilder()
      .setCustomId(`thing:vote:${thing.id}`)
      .setPlaceholder(text.placeholder)
      .addOptions(options.map(choice(format, text)))
  );

const verdict = (thing, options, building, format, text) => {
  const chosen = options.find(({ id }) => Number(id) === Number(thing.choice));
  if (!chosen) return text.lost;
  if (!Number(chosen.id)) return text.rest;
  const silent = options.every(({ votes }) => !Number(votes));
  return [Strings.inject(format.verdict, { choice: chosen.title, building }), silent && `*${text.silent}*`]
    .filter(Boolean)
    .join("\n");
};

export const thing = ({ thing, options, building, walls, text }) => {
  const open = thing.status === "open";
  const format = text[kind(thing, walls)];
  const voices = options.map(line(format, text)).join("\n");
  const description = [Strings.inject(format.description, { building }), `**${text.fields.voices}**\n${voices}`].join(
    "\n\n"
  );
  const fields = [
    open
      ? { name: text.fields.closes, value: `<t:${thing.deadline}:R>` }
      : { name: text.fields.verdict, value: verdict(thing, options, building, format, text) }
  ];

  return {
    ...Base.message({ title: format.title, description, fields, color: COLOR }),
    components: open ? [menu(thing, options, format, text)] : []
  };
};
