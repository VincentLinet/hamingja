import sql from "@/libs/database/sql";

export const pending = async () => sql`SELECT id, kind, target FROM command ORDER BY id;`.execute();

export const remove = async (id) => sql`DELETE FROM command WHERE id = ${id};`.execute();
