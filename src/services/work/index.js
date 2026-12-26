import * as Discord from "discord.js";
import config from "config";

import * as Works from "@/models/work";
import * as Stock from "@/models/adventure/stock";
import * as Pieces from "@/models/user/inventory";
import * as Lands from "@/models/land";
import * as Errors from "@/core/errors";
import * as Time from "@/libs/time";
import * as Locale from "@/services/locale";
import * as Sky from "@/services/sky";
import * as Strings from "@/services/strings";
import * as Notice from "@/services/adventure/notice";
import * as Site from "@/services/adventure/site";
import Data from "@/messages/work";

const { MessageFlags } = Discord;

const flags = MessageFlags.Ephemeral;

const {
  work: { hour, tick, growth, levels },
  land: { rank, hall }
} = config;

const RARE = ["legendary", "unique"];

const refuse = (interaction, content) => interaction.reply({ content, flags });

export const level = (points) => levels.filter((least) => Number(points) >= least).length;

const round = (value) => Math.floor(value) + (Math.random() < value % 1 ? 1 : 0);

export const yielded = (quantity, points) => round(Number(quantity) * (1 + growth * (level(points) - 1)));

const place = async (site, text, locale) => {
  const found = await Site.load(site, locale);
  return found ? Strings.inject(text.at, { site: found.shown }) : text.bonfire;
};

const list = (rows, titles, text) =>
  rows.map(({ item, quantity }) => Strings.inject(text.made, { quantity, item: titles.get(Number(item)) })).join(", ");

const open = async (user, locale) =>
  (await Works.recipes(user, locale)).filter((recipe) => level(recipe.points) >= recipe.level);

const key = ({ site, recipe }) => `${site ?? 0}:${recipe}`;

const pick = async (bonuses, points) => {
  for (const bonus of bonuses) {
    if (level(points) < bonus.level || Math.random() >= Number(bonus.chance)) continue;
    if (!RARE.includes(bonus.rarity) || (await Pieces.claim(bonus.item))) return bonus;
  }
  return null;
};

const finish = async (client, id) => {
  const work = await Works.one(id);
  if (!work) return;

  const bonus = await pick(await Works.bonuses(work.recipe), work.points);
  const rare = RARE.includes(bonus?.rarity);
  const quantity = Math.max(yielded(work.quantity, work.points) - (bonus ? 1 : 0), 0);
  if (!(await Works.finish(id, quantity, bonus?.item ?? null))) return;

  const made = [quantity && [work.item, quantity], bonus && !rare && [bonus.item, 1]].filter(Boolean);
  if (made.length) await Stock.add(made);
  if (bonus && rare) await Pieces.give(work.user, bonus.item, null);
  await Works.train(work.user, work.craft, Number(work.hours) >= 6 ? 2 : 1);

  await Notice.roleplay(client, async (locale) => {
    const text = Data[locale];
    const { emoji, verb } = (await Works.crafts(locale)).get(work.craft);
    const titles = await Works.titles([work.item, bonus?.item].filter(Boolean), locale);
    const rows = made.map(([item, count]) => ({ item, quantity: count }));
    const lines = [
      Strings.inject(text.done, {
        emoji,
        member: work.user,
        verb,
        made: list(rows, titles, text),
        place: await place(work.site, text, locale)
      }),
      bonus && !rare && Strings.inject(text.finer, { item: titles.get(Number(bonus.item)) }),
      bonus && rare && Strings.inject(text.legendary, { item: titles.get(Number(bonus.item)), member: work.user })
    ];
    return lines.filter(Boolean).join("\n");
  });
};

const schedule = (client, id, delay) => setTimeout(Errors.guard(finish), delay, client, id);

const take = async (inputs) => {
  const taken = [];
  for (const input of inputs) {
    if (!(await Stock.burn(input.item, input.quantity))) break;
    taken.push(input);
  }
  if (taken.length === inputs.length) return true;
  if (taken.length) await Stock.add(taken.map(({ item, quantity }) => [item, quantity]));
  return false;
};

export const start = async (interaction) => {
  const { user, channelId, options, client } = interaction;
  const locale = Locale.of(channelId);
  const text = Data[locale];

  const busy = await Works.current(user.id);
  if (busy) {
    const titles = await Works.titles([busy.item], locale);
    return refuse(
      interaction,
      Strings.inject(text.busy, { item: titles.get(Number(busy.item)), ends: Time.standardize(busy.ends) })
    );
  }

  const chosen = (await open(user.id, locale)).find((recipe) => key(recipe) === options.getString("work"));
  if (!chosen) return refuse(interaction, text.closed);

  const inputs = await Works.inputs(chosen.recipe);
  const titles = await Works.titles([chosen.item, ...inputs.map(({ item }) => item)], locale);
  const needed = list(inputs, titles, text) || text.none;
  if (!(await take(inputs))) return refuse(interaction, Strings.inject(text.short, { inputs: needed }));

  const id = await Works.start(user.id, chosen.site, chosen.recipe, chosen.item, chosen.hours);
  const delay = Number(chosen.hours) * 36e5;
  schedule(client, id, delay);

  const { emoji } = (await Works.crafts(locale)).get(chosen.craft);
  await refuse(
    interaction,
    Strings.inject(text.started, {
      emoji,
      made: list([chosen], titles, text),
      place: await place(chosen.site, text, locale),
      ends: Math.floor((Date.now() + delay) / 1e3),
      inputs: needed
    })
  );
};

export const suggest = async (interaction) => {
  const { user, channelId, options } = interaction;
  const locale = Locale.of(channelId);
  const text = Data[locale];

  const query = options.getFocused().toLowerCase();
  const found = (await open(user.id, locale)).filter(({ title }) => title.toLowerCase().includes(query)).slice(0, 25);
  const crafts = await Works.crafts(locale);
  const places = new Map();
  for (const { site } of found) if (!places.has(site)) places.set(site, await place(site, text, locale));

  await interaction.respond(
    found.map((recipe) => ({
      name: Strings.inject(text.choice, {
        emoji: crafts.get(recipe.craft).emoji,
        made: Strings.inject(text.made, { quantity: recipe.quantity, item: recipe.title }),
        place: places.get(recipe.site).replaceAll("**", ""),
        hours: recipe.hours
      }).slice(0, 100),
      value: key(recipe)
    }))
  );
};

export const skills = async (interaction) => {
  const { user, channelId } = interaction;
  const locale = Locale.of(channelId);
  const text = Data[locale];

  const known = await Works.skills(user.id);
  const crafts = await Works.crafts(locale);
  const busy = await Works.current(user.id);
  const standing = await Lands.standing(user.id, rank, hall);
  const workers = standing?.land ? await Works.workers(standing.land) : [];

  const lines = known.length
    ? [
        text.skills,
        ...known.map(({ craft, points }) => {
          const { emoji, title } = crafts.get(craft);
          const next = levels[level(points)];
          const line = Strings.inject(text.skill, { emoji, craft: title, level: level(points), points });
          return next ? line + Strings.inject(text.next, { next }) : line;
        })
      ]
    : [text.unskilled];

  if (busy) {
    const titles = await Works.titles([busy.item], locale);
    lines.push(
      Strings.inject(text.current, {
        item: titles.get(Number(busy.item)),
        place: await place(busy.site, text, locale),
        ends: Time.standardize(busy.ends)
      })
    );
  }
  if (workers.length)
    lines.push(Strings.inject(text.workers, { members: workers.map(({ user: id }) => `<@${id}>`).join(", ") }));

  await refuse(interaction, lines.join("\n"));
};

export const invite = async (interaction, welcome) => {
  const { user, channelId, options } = interaction;
  const text = Data[Locale.of(channelId)];

  const standing = await Lands.standing(user.id, rank, hall);
  if (!standing?.land) return refuse(interaction, text.homeless);
  const member = options.getUser("member");
  if (member.id === user.id) return refuse(interaction, text.self);

  const changed = welcome
    ? await Works.invite(standing.land, member.id)
    : await Works.dismiss(standing.land, member.id);
  const [done, idle] = welcome ? [text.invited, text.already] : [text.dismissed, text.stranger];
  await interaction.reply({
    content: Strings.inject(changed ? done : idle, { member: member.id }),
    allowedMentions: { users: [] }
  });
};

const harvest = Errors.guard(async (client) => {
  const sky = Sky.of();
  if (sky.hour < hour) return;
  if (!(await Works.harvest(sky.today))) return;

  const yields = (await Works.yields()).filter(({ quantity }) => Number(quantity) > 0);
  if (!yields.length) return;
  await Stock.add(yields.map(({ item, quantity }) => [item, Number(quantity)]));

  await Notice.roleplay(client, async (locale) => {
    const text = Data[locale];
    const titles = await Works.titles(
      yields.map(({ item }) => item),
      locale
    );
    return Strings.inject(text.harvest, { items: list(yields, titles, text) });
  });
});

export const resume = async (client) => {
  const pending = await Works.pending();
  pending.forEach(({ id, remaining }) => schedule(client, id, Number(remaining) * 1e3));
};

export const watch = async (client) => {
  await harvest(client);
  setTimeout(watch, tick, client);
};
