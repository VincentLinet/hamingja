import config from "config";

import * as Events from "@/models/adventure/event";
import * as Sagas from "@/models/adventure/saga";
import * as Queue from "@/models/adventure/queue";
import * as Errors from "@/core/errors";
import * as Adventure from "@/services/adventure";
import * as Sky from "@/services/sky";
import * as Thing from "@/services/thing";

const { adventure } = config;
const { major } = adventure;

const YEAR = 300 * 864e5;

const due = async (id) => {
  const opened = await Sagas.opened(id);
  return !opened || Date.now() - opened.getTime() > YEAR;
};

const seasonal = async (client, { seasons, hour }) => {
  if (hour < major.hour) return;
  const events = await Events.seasonal(seasons);
  for (const id of events) if (await due(id)) await Adventure.trigger(client, id);
};

const daily = async (client, { today, hour }) => {
  if (hour < major.hour) return;
  const opened = await Sagas.opened();
  if (opened && Sky.day(opened) === today) return;
  if (await Sagas.running()) return;
  if (await Thing.sitting()) return;

  const majors = await Queue.majors();
  const ready = await Promise.all(majors.map(Thing.ready));
  const queued = majors.find((_, index) => ready[index]);
  if (!queued) return Thing.convene(client);

  const id = await Adventure.trigger(client, queued.event, queued.site);
  if (id) await Queue.remove(queued.id);
};

const tick = Errors.guard(async (client) => {
  const sky = Sky.of();
  await Adventure.advance(client);
  await seasonal(client, sky);
  await Thing.requeue();
  await daily(client, sky);
});

export const watch = async (client) => {
  await tick(client);
  setTimeout(watch, major.tick, client);
};
