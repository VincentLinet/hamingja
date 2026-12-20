import config from "config";

import sql from "@/libs/database/sql";

const { decay } = config.adventure.fire;

const current = (floor) => sql`GREATEST(level - ${decay} * TIMESTAMPDIFF(SECOND, updated, NOW()) / 3600, ${floor})`;

export const level = async (floor = 0) =>
  sql`SELECT`
    .append(current(floor))
    .append(sql`AS level FROM fire WHERE id = 1;`)
    .execute(([fire]) => Number(fire?.level ?? 0));

export const change = async (delta, floor = 0) =>
  sql`UPDATE fire SET level = LEAST(GREATEST(`
    .append(current(floor))
    .append(sql`+ ${delta}, ${floor}), 100), updated = NOW() WHERE id = 1;`)
    .execute();
