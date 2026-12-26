import * as Events from "@/models/adventure/event";
import * as Errors from "@/core/errors";
import * as Route from "@/services/channel/route";
import * as Strings from "@/services/strings";
import * as Text from "@/messages/adventure";
import * as Site from "@/services/adventure/site";

const { ROLE_QUEST, ROLE_FESTIVAL } = process.env;

const role = ({ automatic }) => (Number(automatic) ? ROLE_QUEST : ROLE_FESTIVAL);

const send = Errors.guard(async (client, place, content, called) => {
  const channel = await client.channels.fetch(place);
  await channel.send({ content, allowedMentions: { roles: called ? [called] : [] } });
});

const announce = async (client, from, called, line) => {
  const ping = called ? `<@&${called}> ` : "";
  for (const [place, locale] of Route.roleplay) {
    if (place === from) continue;
    await send(client, place, ping + (await line(locale)), called);
  }
};

export const post = (client, event, message, site) =>
  announce(client, Route.of(event), role(event), async (locale) => {
    const { Frame } = Text.load(locale);
    const translation = await Events.translation(event.id, locale);
    const line = Number(event.automatic) ? Frame.notice.minor : Frame.notice.major;
    const { title } = Site.dress({ title: translation?.title || event.title }, await Site.load(site, locale));
    return Strings.inject(line, { title, link: message.url });
  });

export const festival = (client, from, line) => announce(client, from, ROLE_FESTIVAL, line);

export const roleplay = (client, line) => announce(client, null, null, line);
