import sql from "@/libs/database/sql";

export const open = async (event, power, seconds) =>
  sql`INSERT INTO saga (event, power, closes)
    VALUES (${event}, ${power}, NOW() + INTERVAL ${seconds} SECOND);`.execute(({ insertId }) => insertId);

export const attach = async (id, message) =>
  sql`UPDATE saga
    SET message = ${message}
    WHERE id = ${id};`.execute();

export const one = async (id) =>
  sql`SELECT
      *,
      UNIX_TIMESTAMP(closes) AS deadline,
      GREATEST(TIMESTAMPDIFF(SECOND, NOW(), closes), 0) AS remaining
    FROM saga
    WHERE id = ${id};`.execute(([saga]) => saga);

export const pending = async () =>
  sql`SELECT
      id,
      GREATEST(TIMESTAMPDIFF(SECOND, NOW(), closes), 0) AS remaining
    FROM saga
    WHERE status = 'open';`.execute();

export const close = async (id, status) =>
  sql`UPDATE saga
    SET status = ${status}
    WHERE id = ${id}
      AND status = 'open';`.execute(({ affectedRows }) => affectedRows === 1);

export const opened = async (event) =>
  sql`SELECT UNIX_TIMESTAMP(MAX(saga.opened)) AS opened
    FROM saga
    JOIN event ON event.id = saga.event
    WHERE event.automatic = 0
      AND (${event ?? null} IS NULL AND event.season IS NULL OR saga.event = ${event ?? null});`.execute(([{ opened }]) =>
    opened ? new Date(opened * 1e3) : null
  );
