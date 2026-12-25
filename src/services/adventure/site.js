import * as Sites from "@/models/land/site";
import * as Things from "@/models/thing";
import * as Strings from "@/services/strings";
import * as Text from "@/messages/adventure";

import config from "config";

const {
  adventure: { major }
} = config;

const FIELDS = ["title", "message", "resolution", "failure"];

export const load = async (id, locale) => {
  const site = id && (await Sites.one(id, locale));
  if (!site) return null;
  const { Frame } = Text.load(locale);
  const shown = site.name || Strings.inject(Frame.site, { member: site.builder, building: site.title });
  return { ...site, shown };
};

const fill = (text, { shown, builder, title }) =>
  text?.replaceAll("%site", shown).replaceAll("%member", builder).replaceAll("%building", title);

export const dress = (event, site) =>
  site ? { ...event, ...Object.fromEntries(FIELDS.map((field) => [field, fill(event[field], site)])) } : event;

export const length = (site) => major.personal * Number(site.size);

export const complete = async (site) => {
  await Things.pay(site.building);
  await Sites.raise(site);
};
