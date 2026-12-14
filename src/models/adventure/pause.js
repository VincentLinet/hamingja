import sql from "@/libs/database/sql";

export const held = async (kind) =>
  sql`SELECT EXISTS (SELECT 1 FROM pause WHERE kind = ${kind}) AS held;`.execute(([{ held }]) => Boolean(Number(held)));
