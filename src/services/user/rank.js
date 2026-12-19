import * as Discord from "discord.js";
import * as Canvas from "@napi-rs/canvas";

import * as Models from "@/models/user/rank";
import * as Role from "@/services/user/role";
import * as Job from "@/services/user/job";
import * as Locale from "@/services/locale";
import * as Strings from "@/services/strings";
import * as User from "@/services/user";
import * as Experience from "@/services/user/experience";
import * as Member from "@/services/user/member";
import * as Route from "@/services/channel/route";
import Data from "@/messages/rank";

import config from "config";

const { AttachmentBuilder, MessageFlags } = Discord;

const { experience } = config;
const { choice } = experience;

const PICTURE = "https://cdn.vincentlinet.fr/bark.jpg";

export const one = async (id) => {
  return Models.one(id);
};

export const list = async () => {
  return Models.list();
};

export const floor = async (current) => {
  return Models.floor(current);
};

const truncate = (text, ctx) =>
  Array.from(text).findIndex((_, index) => ctx.measureText(`${text.slice(0, index + 1)}...`).width > 450);

export const individual = async (interaction) => {
  const { options, channelId: channel } = interaction;

  const member = await Member.resolve(interaction);
  if (!member) return Member.absent(interaction);

  const { id, roles, displayName } = member;

  const show = options.getBoolean("public") ?? false;

  const ranks = await list();
  const jobs = await Job.list(Locale.of(channel));

  const cursor = Math.max(
    0,
    ranks.findIndex(({ id }) => roles.cache.has(id))
  );

  const [{ title: rank, ...current }, next] =
    cursor === ranks.length - 1 ? [ranks[cursor], ranks[cursor]] : ranks.slice(cursor, cursor + 2);

  const { title: job, color = "255, 255, 255" } = jobs.find(({ id }) => roles.cache.has(id)) || {};

  const { experience: earned, adventure } = await User.one(id);
  const experience = Number(earned) + Number(adventure);
  const leaderboard = await Experience.leaderboard(id);

  const level = current.experience === 0 ? experience : experience - +current.experience;
  const previous = next.experience - current.experience;
  const progress = previous === 0 ? 500 : Math.min(Math.max(Math.ceil((+level / +previous) * 500), 30), 500);
  const text = previous === 0 ? "Max" : `${level} / ${previous} XP`;

  const canvas = Canvas.createCanvas(800, 250);
  const ctx = canvas.getContext("2d");

  const background = await Canvas.loadImage(PICTURE);

  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const avatarURL = member.displayAvatarURL({
    extension: "png",
    forceStatic: true,
    size: 256
  });

  const avatar = await Canvas.loadImage(avatarURL);

  const decorationURL = member.displayAvatarDecorationURL();

  const decoration = decorationURL ? await Canvas.loadImage(`${decorationURL}?size=256&passthrough=false`) : null;

  ctx.save();
  ctx.beginPath();
  ctx.arc(125, 125, 80, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  ctx.drawImage(avatar, 45, 45, 160, 160);
  ctx.restore();

  if (decoration) ctx.drawImage(decoration, 29, 29, 192, 192);

  ctx.fillStyle = "#ffffff";
  ctx.font = "36px NotoSansBold";
  ctx.textAlign = "left";

  const cutoff = truncate(displayName, ctx);

  const username = cutoff === -1 ? displayName : `${displayName.slice(0, Math.max(0, cutoff - 1))}...`;

  ctx.fillText(username, 240, 90);

  ctx.font = "36px NotoSans";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "right";

  ctx.fillText(`#${leaderboard}`, 740, 90);

  ctx.font = "28px NotoSans";
  ctx.textAlign = "left";

  if (job) {
    ctx.font = "28px NotoSansExtraBold";
    ctx.fillStyle = `rgb(${color})`;

    ctx.fillText(job, 240, 140);
  }

  const width = job ? ctx.measureText(job + ".").width : 0;

  ctx.font = "28px NotoSans";
  ctx.fillStyle = "#ffffff";

  ctx.fillText(rank, 240 + width, 140);

  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.roundRect(240, 170, 500, 30, 15);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 0.5;
  ctx.stroke();

  ctx.fillStyle = `rgba(${color}, 0.8)`;
  ctx.beginPath();
  ctx.roundRect(240, 170, progress, 30, 15);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0)";
  ctx.lineWidth = 0.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "20px Sans";
  ctx.fillText(text, 500, 193);

  const buffer = await canvas.encode("png");

  const attachment = new AttachmentBuilder(buffer, {
    name: "rank.png"
  });

  await interaction.reply({
    files: [attachment],
    flags: show ? undefined : MessageFlags.Ephemeral
  });
};

export const promote = async (interaction, rank, superior) => {
  const { member, guild } = interaction;
  const { cache } = guild.channels;
  const { id, title, announce } = superior;
  const { id: user } = member;

  await Role.swap(member, rank, id);
  if (id === choice) await Job.chose(interaction);
  const first = await Models.claim(id, user);

  for (const [place, locale] of Route.roleplay) {
    const channel = cache.get(place);
    const { announces, pioneer } = Data[locale];
    const line = announces[title] ?? announce;
    const announcement = Strings.inject(line.replace("%member", "<@%member>"), { member: user });
    const carved = Strings.inject(pioneer, { member: `<@${user}>`, rank: `<@&${id}>` });
    const content = first ? `${announcement}\n${carved}` : announcement;
    if (channel) await channel.send({ content, allowedMentions: { users: [user] } });
  }
};
