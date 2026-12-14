import sql from "@/libs/database/sql";

export const list = async (locale) => sql`SELECT * FROM job WHERE locale = ${locale};`.execute();

export const since = async (id) =>
  sql` SELECT classed
    FROM user
    WHERE id = ${id};`.execute(([user]) => user?.classed ?? null);

export const mark = async (id) =>
  sql`
    INSERT INTO user (id, classed)
    VALUES (${id}, CURRENT_TIMESTAMP)
    ON DUPLICATE KEY UPDATE
      classed = VALUES(classed);`.execute();
