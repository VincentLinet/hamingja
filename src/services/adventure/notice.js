import * as Events from "@/models/adventure/event";
import * as Errors from "@/core/errors";
import * as Route from "@/services/channel/route";
import * as Strings from "@/services/strings";
import * as Text from "@/messages/adventure";

const { ROLE_QUEST, ROLE_FESTIVAL } = process.env;

const role = ({ automatic }) => (Number(automatic) ? ROLE_QUEST : ROLE_FESTIVAL);

const send = Errors.guard(async (client, place, content, called) => {
  const channel = await client.channels.fetch(place);
  await channel.send({ content, allowedMentions: { roles: called ? [called] : [] } });
});

export const post = async (client, event, message) => {
  const called = role(event);
  const ping = called ? `<@&${called}> ` : "";
  for (const [place, locale] of Route.roleplay) {
    if (place === Route.of(event)) continue;
    const { Frame } = Text.load(locale);
    const translation = await Events.translation(event.id, locale);
    const line = Number(event.automatic) ? Frame.notice.minor : Frame.notice.major;
    const title = translation?.title || event.title;
    await send(client, place, ping + Strings.inject(line, { title, link: message.url }), called);
  }
};
