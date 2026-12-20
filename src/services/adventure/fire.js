import * as Discord from "discord.js";
import * as Canvas from "@napi-rs/canvas";

import * as Fire from "@/models/adventure/fire";
import * as Stock from "@/models/adventure/stock";
import * as Events from "@/models/adventure/event";
import * as Sagas from "@/models/adventure/saga";
import * as Locale from "@/services/locale";
import * as Strings from "@/services/strings";
import Data from "@/messages/bonfire";

import config from "config";

const { AttachmentBuilder, MessageFlags } = Discord;

const { GUILD } = process.env;

const { event, wood, gain, strike, tag, picture } = config.adventure.fire;

const [WIDTH, HEIGHT] = [800, 250];

const BAR = { x: 50, y: 165, width: 700, height: 30 };

export const trial = (id) => Number(id) === event;

const floor = async (client) => {
  const sagas = await Sagas.majors();
  if (sagas.some(({ event }) => trial(event))) return 0;
  const guild = await client.guilds.fetch(GUILD);
  return guild.premiumSubscriptionCount ?? 0;
};

export const level = async (client) => Fire.level(await floor(client));

export const flame = async () => Fire.level();

export const burning = async () => (await flame()) > 0;

export const settle = async (client) => Fire.change(0, await floor(client));

const percent = (value) => Math.ceil(value);

export const attack = async (client, { id, level: tier, building, automatic }) => {
  if (trial(id) || (Number(building) === config.thing.wall && !Number(automatic))) return false;
  if (!(await Events.tagged(id, tag))) return false;
  await Fire.change(-strike * Math.max(Number(tier) || 1, 1), await floor(client));
  return true;
};

const cover = (ctx, image) => {
  const scale = Math.max(WIDTH / image.width, HEIGHT / image.height);
  const [width, height] = [image.width * scale, image.height * scale];
  ctx.drawImage(image, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);
};

const state = (value, text) => text.states.findLast(({ level }) => value >= level).line;

const card = async (value, stored, text) => {
  const canvas = Canvas.createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");

  cover(ctx, await Canvas.loadImage(picture));
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.font = "40px NotoSansBold";
  ctx.fillText(text.title, BAR.x, 95);

  ctx.textAlign = "right";
  ctx.font = "30px NotoSansBold";
  ctx.fillText(state(value, text), BAR.x + BAR.width, 95);

  ctx.textAlign = "left";
  ctx.font = "20px NotoSansBold";
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.fillText(Strings.inject(text.stores, { wood: stored }), BAR.x, 140);

  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  ctx.beginPath();
  ctx.roundRect(BAR.x, BAR.y, BAR.width, BAR.height, BAR.height / 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
  ctx.lineWidth = 0.5;
  ctx.stroke();

  if (value > 0) {
    const flame = ctx.createLinearGradient(BAR.x, 0, BAR.x + BAR.width, 0);
    flame.addColorStop(0, "rgba(200, 40, 10, 0.9)");
    flame.addColorStop(0.6, "rgba(245, 120, 20, 0.9)");
    flame.addColorStop(1, "rgba(255, 210, 80, 0.9)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.roundRect(BAR.x, BAR.y, Math.max((BAR.width * value) / 100, BAR.height), BAR.height, BAR.height / 2);
    ctx.fill();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "20px NotoSansBold";
  ctx.fillText(`${percent(value)} %`, BAR.x + BAR.width / 2, BAR.y + 22);

  return new AttachmentBuilder(await canvas.encode("png"), { name: "bonfire.png" });
};

const feed = async (client, amount, text, member) => {
  const before = await level(client);
  const stored = await Stock.count(wood);
  const needed = Math.ceil((100 - before) / gain);
  const used = Math.min(amount, needed, stored);
  if (!needed) return { content: text.full };
  if (!used) return { content: text.empty };
  if (!(await Stock.burn(wood, used))) return { content: text.taken };
  await Fire.change(used * gain, await floor(client));
  const value = await level(client);
  return {
    content: Strings.inject(text.fed, { member: `<@${member}>`, wood: used, level: percent(value) }),
    fed: true
  };
};

export const show = async (interaction) => {
  const { options, channelId, user, client } = interaction;
  const text = Data[Locale.of(channelId)];
  const amount = options.getInteger("feed");
  const shown = options.getBoolean("public") ?? false;

  const { content, fed } = amount ? await feed(client, amount, text, user.id) : {};
  const visible = fed || (shown && !amount);
  await interaction.deferReply({ flags: visible ? undefined : MessageFlags.Ephemeral });

  const files = [await card(await level(client), await Stock.count(wood), text)];
  await interaction.editReply({ content, files, allowedMentions: { users: [] } });
};
