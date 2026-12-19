import config from "config";

import * as Buffs from "@/models/adventure/buff";
import * as Events from "@/models/adventure/event";
import * as Things from "@/models/thing";

const { adventure } = config;
const { wall } = adventure;

export const of = async (user) => Buffs.strongest(user);

export const grant = async ({ participants, saga, buff }) =>
  Buffs.grant(
    participants.map(({ user }) => user),
    saga.id,
    buff.power,
    buff.duration
  );

export const ward = async (event) => {
  if (!(await Events.tagged(event, wall.tag))) return 0;
  const { walled, sheltered, occupied } = await Things.counts();
  if (!walled || !occupied) return 0;
  return wall.power * (sheltered / occupied) * Math.min(walled / wall.full, 1) ** 2;
};
