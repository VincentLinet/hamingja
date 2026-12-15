import sql from "@/libs/database/sql";

export const increase = async (id, experience, cooldown) =>
  sql`UPDATE user
      SET
        experience = experience + ${experience},
        updated = NOW()
      WHERE id = ${id}
        AND (
          updated IS NULL
          OR updated <= NOW() - INTERVAL ${cooldown} SECOND
        )`.execute();

export const get = async (id) =>
  sql`SELECT experience + adventure AS experience
      FROM user
      WHERE id = ${id};`.execute(([{ experience }]) => experience);

export const leaderboard = async (id, excluded) =>
  sql`SELECT rank
    FROM (
        SELECT
            id,
            DENSE_RANK() OVER (ORDER BY experience + adventure DESC) AS rank
        FROM user
        WHERE id NOT IN (${excluded})
    ) ranked
    WHERE id = ${id};`.execute(([{ rank }]) => rank);

export const page = async (size, offset, excluded) =>
  sql`SELECT
      id,
      experience + adventure AS experience,
      DENSE_RANK() OVER (ORDER BY experience + adventure DESC) AS position
    FROM user
    WHERE experience + adventure > 0
      AND id NOT IN (${excluded})
    ORDER BY experience + adventure DESC, id ASC
    LIMIT ${size} OFFSET ${offset};`.execute();

export const total = async (excluded) =>
  sql`SELECT COUNT(*) AS total
    FROM user
    WHERE experience + adventure > 0
      AND id NOT IN (${excluded});`.execute(([{ total }]) => total);

export const place = async (id, excluded) =>
  sql`SELECT position
    FROM (
        SELECT
            id,
            DENSE_RANK() OVER (ORDER BY experience + adventure DESC) AS position
        FROM user
        WHERE experience + adventure > 0
          AND id NOT IN (${excluded})
    ) ranked
    WHERE id = ${id};`.execute(([ranked]) => ranked?.position);
