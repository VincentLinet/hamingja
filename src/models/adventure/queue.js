import config from "config";

import sql from "@/libs/database/sql";

const {
  thing: { wall },
  adventure: {
    wall: { order }
  }
} = config;

export const push = async (event, site = null) =>
  sql`INSERT INTO queue (event, site, position)
    SELECT ${event}, ${site}, COALESCE(MAX(position), 0) + 1
    FROM queue;`.execute();

export const next = async () =>
  sql`SELECT queue.id, queue.event
    FROM queue
    JOIN event ON event.id = queue.event
    WHERE event.automatic = 1
      AND event.published = 1
      AND queue.event NOT IN (SELECT event FROM saga WHERE status = 'open')
    ORDER BY queue.position, queue.id
    LIMIT 1;`.execute(([entry]) => entry);

export const remove = async (id) => sql`DELETE FROM queue WHERE id = ${id};`.execute();

export const take = async (event) =>
  sql`DELETE FROM queue WHERE event = ${event} ORDER BY position, id LIMIT 1;`.execute();

export const majors = async () =>
  sql`SELECT queue.id, queue.event, queue.site, COALESCE(site.building, event.building) AS building
    FROM queue
    JOIN event ON event.id = queue.event
    LEFT JOIN land_building AS site ON site.id = queue.site
    WHERE event.automatic = 0
      AND event.published = 1
      AND (queue.site IS NULL OR site.built = 0)
      AND (
        queue.site IS NOT NULL
        OR event.template = 0 AND NOT EXISTS (SELECT 1 FROM building WHERE building.id = event.building AND building.kind IN ('home', 'annex'))
      )
      AND (
        event.building IS NULL
        OR event.building IN (SELECT building FROM land_building WHERE built = 0)
        OR event.building = ${wall} AND EXISTS (SELECT 1 FROM land WHERE walling = 1 OR walled = 0 AND id IN (${order}))
      )
      AND queue.event NOT IN (SELECT event FROM saga WHERE status = 'open')
    ORDER BY queue.position, queue.id;`.execute();

export const waiting = async (event) =>
  sql`SELECT
      EXISTS (SELECT 1 FROM queue WHERE event = ${event})
      OR EXISTS (SELECT 1 FROM saga WHERE event = ${event} AND status = 'open') AS waiting;`.execute(([{ waiting }]) =>
    Boolean(Number(waiting))
  );
