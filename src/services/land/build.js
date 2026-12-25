import * as Discord from "discord.js";
import config from "config";

import * as Lands from "@/models/land";
import * as Sites from "@/models/land/site";
import * as Locale from "@/services/locale";
import * as Strings from "@/services/strings";
import * as Text from "@/messages/adventure";
import Data from "@/messages/build";

const { MessageFlags } = Discord;

const flags = MessageFlags.Ephemeral;

const {
  land: { rank, hall },
  adventure: { workshop }
} = config;

const refuse = (interaction, content) => interaction.reply({ content, flags });

const held = (member) => (option) => !option.job || member?.roles.cache.has(String(option.job));

const choices = async (land, member, locale) => (await Sites.options(land, locale)).filter(held(member));

const trim = (value) => value?.trim().slice(0, 50) || null;

export const raise = async (interaction) => {
  const { user, member, channelId, options } = interaction;
  const locale = Locale.of(channelId);
  const text = Data[locale];

  const standing = await Lands.standing(user.id, rank, hall);
  if (!standing?.land) return refuse(interaction, text.homeless);
  if (await Sites.pending(standing.land)) return refuse(interaction, text.busy);

  const building = options.getInteger("building");
  const chosen = (await choices(standing.land, member, locale)).find(({ id }) => Number(id) === building);
  if (!chosen) return refuse(interaction, text.unfit);

  const shop = Number(chosen.id) === workshop;
  const name = shop ? trim(options.getString("name")) : null;
  const product = shop ? trim(options.getString("product")) : null;
  if (shop && (!name || !product)) return refuse(interaction, text.named);

  const event = await Sites.major(chosen.id);
  if (!event) return refuse(interaction, text.unfit);

  const builder = member?.displayName ?? user.displayName;
  const site = await Sites.place(standing.land, chosen.id, builder, name, product);
  await Sites.queue(event, site);

  const { Frame } = Text.load(locale);
  const shown = name || Strings.inject(Frame.site, { member: builder, building: chosen.title });
  const lines = [Strings.inject(text.queued, { site: shown }), product && Strings.inject(text.proposed, { product })];
  await interaction.reply({ content: lines.filter(Boolean).join("\n") });
};

export const withdraw = async (interaction) => {
  const { user, channelId } = interaction;
  const text = Data[Locale.of(channelId)];

  const standing = await Lands.standing(user.id, rank, hall);
  if (!standing?.land) return refuse(interaction, text.homeless);
  const site = await Sites.pending(standing.land);
  if (!site) return refuse(interaction, text.idle);
  if (site.saga || !(await Sites.withdraw(site.id))) return refuse(interaction, text.underway);
  await refuse(interaction, text.withdrawn);
};

export const suggest = async (interaction) => {
  const { user, member, channelId, options } = interaction;
  const locale = Locale.of(channelId);
  const text = Data[locale];

  const standing = await Lands.standing(user.id, rank, hall);
  if (!standing?.land) return interaction.respond([]);

  const query = options.getFocused().toLowerCase();
  const found = (await choices(standing.land, member, locale)).filter(({ title }) =>
    title.toLowerCase().includes(query)
  );
  await interaction.respond(
    found.slice(0, 25).map(({ id, title, size }) => ({
      name: Strings.inject(text.choice, { building: title, size }).slice(0, 100),
      value: Number(id)
    }))
  );
};
