import sql from "@/libs/database/sql";

export const grant = async (users, saga, power, duration) =>
  sql`INSERT INTO buff (user, saga, power, expires)
    SELECT id, ${saga}, ${power}, NOW() + INTERVAL ${duration} SECOND
    FROM user
    WHERE id IN (${users});`.execute();

export const strongest = async (user) =>
  sql`SELECT COALESCE(MAX(power), 0) AS power
    FROM buff
    WHERE user = ${user}
      AND expires > NOW();`.execute(([{ power }]) => Number(power));
