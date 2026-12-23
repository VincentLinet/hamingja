import * as Discord from "discord.js";

import * as Base from "@/templates/base";
import * as Message from "@/services/message";
import * as Strings from "@/services/strings";
import * as Party from "@/services/adventure/party";

const { ButtonStyle } = Discord;

const COLORS = { success: 0x3ba55d, failure: 0xed4245 };

const TIERS = { 6: 0x8a2be2, 7: 0xd4af37 };

const KINDS = {
  gathering: { emoji: "🌲", color: 0x57a64a },
  hunt: { emoji: "🏹", color: 0x9c6b3c },
  battle: { emoji: "⚔️", color: 0xb03a2e },
  ritual: { emoji: "🔥", color: 0x6a4fc4 },
  craft: { emoji: "🔨", color: 0x7f8c8d },
  voyage: { emoji: "⛵", color: 0x2e86c1 }
};

const NEUTRAL = { emoji: "🤝" };

const theme = ({ kind }) => KINDS[kind] ?? NEUTRAL;

const RUNE = "ᛟ";

const difficulty = ({ level }, text) => text.levels[level] ?? RUNE.repeat(Math.max(level ?? 1, 1));

const color = ({ status }, event) => COLORS[status] ?? TIERS[event.level] ?? theme(event).color;

const title = (jobs, id) => jobs.find((job) => job.id === id)?.title ?? id;

const line = (jobs, present, tag) => (id) =>
  present.includes(id) ? `✓ ~~${title(jobs, id)}~~ · ${tag}` : `<@&${id}> · ${tag}`;

const classes = ({ jobs, requirements, bonuses, participants, text }) => {
  const present = Party.present(participants);
  const favoured = bonuses.filter((id) => !requirements.includes(id));
  return [
    ...requirements.map(line(jobs, present, text.required)),
    ...favoured.map(line(jobs, present, text.favoured))
  ].join("\n");
};

const gauge = (context, text) =>
  context.fire === null
    ? text.gauge.findLast(({ ratio }) => Party.ratio(context) >= ratio).line
    : text.flames.findLast(({ level }) => context.fire >= level).line;

const flame = (fire) => {
  const lit = Math.ceil(fire / 10);
  return `${"▰".repeat(lit)}${"▱".repeat(10 - lit)} ${Math.ceil(fire)} %`;
};

const progression = (context, text) =>
  context.fire === null
    ? { name: text.fields.progress, value: percent(context), inline: true }
    : { name: text.fields.fire, value: flame(context.fire), inline: true };

const join = (id, locale, text, event) =>
  new Discord.ButtonBuilder()
    .setCustomId(`adventure:join:${id}:${locale}`)
    .setStyle(ButtonStyle.Success)
    .setLabel(text.join)
    .setEmoji(theme(event).emoji);

const leave = (id, locale, text) =>
  new Discord.ButtonBuilder()
    .setCustomId(`adventure:leave:${id}:${locale}`)
    .setStyle(ButtonStyle.Secondary)
    .setLabel(text.leave)
    .setEmoji("🚪");

const search = (id, locale, text) =>
  new Discord.ButtonBuilder()
    .setCustomId(`adventure:search:${id}:${locale}`)
    .setStyle(ButtonStyle.Success)
    .setLabel(text.search)
    .setEmoji("🔍");

const translation =
  (id) =>
  ({ locale, label, emoji }) =>
    new Discord.ButtonBuilder()
      .setCustomId(`adventure:translate:${id}:${locale}`)
      .setStyle(ButtonStyle.Secondary)
      .setLabel(label)
      .setEmoji(emoji);

const buttons = ({ saga, event, spoils, participants, locale, languages, text }) => [
  ...(saga.status === "open" ? [join(saga.id, locale, text.Frame, event)] : []),
  ...(saga.status === "open" && !Number(event.automatic) ? [leave(saga.id, locale, text.Frame)] : []),
  ...(saga.status === "success" && spoils && participants.length ? [search(saga.id, locale, text.Frame)] : []),
  ...languages.map(translation(saga.id))
];

const components = (context) => {
  const list = buttons(context);
  return list.length ? [new Discord.ActionRowBuilder().addComponents(list)] : [];
};

const percent = (context) => `${Math.min(Math.floor(Party.ratio(context) * 100), 100)} %`;

const blessing = ({ buff }, text) =>
  buff
    ? [
        {
          name: text.fields.buff,
          value: Strings.inject(text.buff, { power: buff.power, hours: Math.round(buff.duration / 3600) })
        }
      ]
    : [];

const open = (context, text) => {
  const { saga, event, participants } = context;
  const roles = classes({ ...context, text });
  const major = Party.major(context);

  return [
    { name: text.fields.level, value: difficulty(event, text), inline: true },
    {
      name: major ? text.fields.end : text.fields.departure,
      value: saga.deadline ? `<t:${saga.deadline}:R>` : text.endless,
      inline: true
    },
    ...(major ? [progression(context, text)] : []),
    ...(roles ? [{ name: text.fields.classes, value: roles }] : []),
    ...blessing(context, text),
    {
      name: text.fields.company,
      value: `${Strings.inject(text.count, { count: participants.filter(({ present }) => Number(present)).length })}\n*${gauge(context, text)}*`
    }
  ];
};

const GEAR = { twohand: "weapon", mainhand: "weapon", offhand: "shield", chest: "body", shoulders: "body" };

const lost = (event, text, { slot, ...injections }) => {
  const lines = text.broken[event.kind] ?? text.broken.battle;
  return Strings.inject(lines[GEAR[slot] ?? slot], injections);
};

const resolved = (context, text) => {
  const { saga, event, participants, rewards, reward, found, broken } = context;
  const names = participants.map(({ user }) => `<@${user}>`).join(" ");
  const count = Strings.inject(text.count, { count: participants.length });
  const loot = rewards.map(({ title, quantity }) => Strings.inject(text.item, { item: title, quantity })).join("\n");
  const strength = Strings.inject(text.strength, { total: Party.strength(context), required: saga.power });
  const earned = { time: text.share, all: text.adventure, end: text.stayed }[Party.payout(context)];

  return [
    { name: text.fields.level, value: difficulty(event, text), inline: true },
    context.fire === null
      ? { name: text.fields.strength, value: strength, inline: true }
      : { name: text.fields.fire, value: flame(context.fire), inline: true },
    { name: text.fields.company, value: names ? Message.field(names, count) : text.nobody },
    ...(saga.status === "success" && loot ? [{ name: text.fields.loot, value: loot }] : []),
    ...(saga.status === "success" ? blessing(context, text) : []),
    ...(found.length
      ? [
          {
            name: text.fields.found,
            value: found
              .map(({ user, title }) => Strings.inject(text.found, { member: `<@${user}>`, item: title }))
              .join("\n")
          }
        ]
      : []),
    ...(broken.length
      ? [
          {
            name: text.fields.broken,
            value: broken
              .map(({ user, title, slot }) => lost(event, text, { member: `<@${user}>`, item: title, slot }))
              .join("\n")
          }
        ]
      : []),
    ...(participants.length && reward
      ? [{ name: text.fields.adventure, value: Strings.inject(earned, { amount: reward }) }]
      : [])
  ];
};

export const saga = (context) => {
  const { saga, event, outcome, text } = context;
  const { Frame } = text;
  const description = [event.message, outcome && `*${outcome}*`].filter(Boolean).join("\n\n");
  const fields = saga.status === "open" ? open(context, Frame) : resolved(context, Frame);
  const tint = color(saga, event);

  return {
    ...Base.message({
      title: `${theme(event).emoji} ${event.title}`,
      description,
      fields,
      ...(tint && { color: tint })
    }),
    components: components(context)
  };
};
