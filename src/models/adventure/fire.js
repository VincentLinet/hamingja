import config from "config";

import sql from "@/libs/database/sql";

const { decay } = config.adventure.fire;

const CURRENT = sql`GREATEST(level - ${decay} * TIMESTAMPDIFF(SECOND, updated, NOW()) / 3600, 0)`;

export const level = async () =>
  sql`SELECT`
    .append(CURRENT)
    .append(sql`AS level FROM fire WHERE id = 1;`)
    .execute(([fire]) => Number(fire?.level ?? 0));

export const change = async (delta) =>
  sql`UPDATE fire SET level = LEAST(GREATEST(`
    .append(CURRENT)
    .append(sql`+ ${delta}, 0), 100), updated = NOW() WHERE id = 1;`)
    .execute();
