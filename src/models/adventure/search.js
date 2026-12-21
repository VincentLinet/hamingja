import sql from "@/libs/database/sql";

export const mark = async (saga, user) =>
  sql`INSERT IGNORE INTO search (saga, user)
    VALUES (${saga}, ${user});`.execute(({ affectedRows }) => affectedRows === 1);
