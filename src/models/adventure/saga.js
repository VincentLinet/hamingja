import sql from "@/libs/database/sql";

export const open = async (event, power, seconds, site = null) =>
  sql`INSERT INTO saga (event, site, power, closes)
    VALUES (${event}, ${site}, ${power}, NOW() + INTERVAL ${seconds} SECOND);`.execute(({ insertId }) => insertId);

export const attach = async (id, message) =>
  sql`UPDATE saga
    SET message = ${message}
    WHERE id = ${id};`.execute();

export const one = async (id) =>
  sql`SELECT
      *,
      UNIX_TIMESTAMP(opened) AS started,
      UNIX_TIMESTAMP(closes) AS deadline,
      GREATEST(TIMESTAMPDIFF(SECOND, NOW(), closes), 0) AS remaining
    FROM saga
    WHERE id = ${id};`.execute(([saga]) => saga);

export const pending = async () =>
  sql`SELECT
      id,
      GREATEST(TIMESTAMPDIFF(SECOND, NOW(), closes), 0) AS remaining
    FROM saga
    WHERE status = 'open'
      AND closes IS NOT NULL;`.execute();

export const close = async (id, status) =>
  sql`UPDATE saga
    SET status = ${status},
      closes = IF(closes IS NULL OR closes > NOW(), NOW(), closes)
    WHERE id = ${id}
      AND status = 'open';`.execute(({ affectedRows }) => affectedRows === 1);

export const majors = async () =>
  sql`SELECT saga.id, saga.event, saga.power, saga.progress, COALESCE(site.building, event.building) AS building
    FROM saga
    JOIN event ON event.id = saga.event
    LEFT JOIN land_building AS site ON site.id = saga.site
    WHERE saga.status = 'open'
      AND event.automatic = 0;`.execute();

export const advance = async (id, power) =>
  sql`UPDATE saga
    SET progress = progress + ${power}
    WHERE id = ${id}
      AND status = 'open';`.execute();

export const running = async () =>
  sql`SELECT EXISTS (
      SELECT 1
      FROM saga
      JOIN event ON event.id = saga.event
      WHERE saga.status = 'open'
        AND event.automatic = 0
        AND event.season IS NULL
    ) AS running;`.execute(([{ running }]) => Boolean(Number(running)));

export const seasonal = async () =>
  sql`SELECT EXISTS (
      SELECT 1
      FROM saga
      JOIN event ON event.id = saga.event
      WHERE saga.status = 'open'
        AND event.automatic = 0
        AND event.season IS NOT NULL
    ) AS seasonal;`.execute(([{ seasonal }]) => Boolean(Number(seasonal)));

export const opened = async (event) =>
  sql`SELECT UNIX_TIMESTAMP(MAX(saga.opened)) AS opened
    FROM saga
    JOIN event ON event.id = saga.event
    WHERE event.automatic = 0
      AND (${event ?? null} IS NULL AND event.season IS NULL OR saga.event = ${event ?? null});`.execute(
    ([{ opened }]) => (opened ? new Date(opened * 1e3) : null)
  );

export const remove = async (id) => {
  await sql`DELETE FROM saga_participant WHERE saga = ${id};`.execute();
  return sql`DELETE FROM saga WHERE id = ${id} AND status = 'open';`.execute(({ affectedRows }) => affectedRows === 1);
};
