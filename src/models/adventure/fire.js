import config from "config";

import sql from "@/libs/database/sql";

const { decay, every } = config.adventure.fire;

const ticks = sql`FLOOR(TIMESTAMPDIFF(SECOND, updated, NOW()) / ${every / 1000})`;

const current = (floor) => sql`GREATEST(CEIL(level) - ${decay} * `.append(ticks).append(sql`, ${floor})`);

export const level = async (floor = 0) =>
  sql`SELECT`
    .append(current(floor))
    .append(sql`AS level FROM fire WHERE id = 1;`)
    .execute(([fire]) => Number(fire?.level ?? 0));

export const change = async (delta, floor = 0) =>
  sql`UPDATE fire SET level = LEAST(GREATEST(`
    .append(current(floor))
    .append(sql`+ ${delta}, ${floor}), 100), updated = updated + INTERVAL `)
    .append(ticks)
    .append(sql`* ${every / 1000} SECOND WHERE id = 1;`)
    .execute();
