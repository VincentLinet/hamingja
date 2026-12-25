import config from "config";

import sql from "@/libs/database/sql";

const {
  thing: { wall },
  adventure: {
    wall: { gathering }
  }
} = config;

const WALLING = sql`EXISTS (
  SELECT 1
  FROM saga
  JOIN event AS raising ON raising.id = saga.event
  WHERE saga.status = 'open'
    AND raising.automatic = 0
    AND raising.building = ${wall}
)`;

export const one = async (id) =>
  sql`SELECT *
    FROM event
    WHERE id = ${id};`.execute(([event]) => event);

export const personal = async ({ template, building }) =>
  Number(template) > 0 ||
  sql`SELECT EXISTS (SELECT 1 FROM building WHERE id = ${building} AND kind IN ('home', 'annex')) AS personal;`.execute(
    ([{ personal }]) => Boolean(Number(personal))
  );

export const archive = async (ids) => sql`UPDATE event SET archived = 1, published = 0 WHERE id IN (${ids});`.execute();

export const candidates = async (sky, seasons) =>
  sql`WITH standing AS (
      SELECT building
      FROM land_building
      WHERE built = 1
      UNION
      SELECT ${wall}
      FROM land
      WHERE walled = 1
    )
    SELECT event.id, event.season, event.sky, COALESCE(event.sent, 0) AS sent, GROUP_CONCAT(event_tag.tag) AS tags
    FROM event
    LEFT JOIN event_tag ON event_tag.event = event.id
    WHERE event.automatic = 1
      AND event.published = 1
      AND event.id NOT IN (SELECT followup FROM event WHERE followup IS NOT NULL)
      AND event.id NOT IN (SELECT event FROM saga WHERE status = 'open')
      AND (event.sky IS NULL OR event.sky = ${sky})
      AND (event.season IS NULL OR FIND_IN_SET(event.season, ${seasons.join(",")}))
      AND (event.building IS NULL OR event.building IN (SELECT building FROM standing))
      AND NOT EXISTS (
        SELECT 1
        FROM event_tag AS needed
        JOIN tag ON tag.id = needed.tag
        WHERE needed.event = event.id
          AND tag.building IS NOT NULL
          AND tag.building NOT IN (SELECT building FROM standing)
      )
    GROUP BY event.id;`.execute((rows) =>
    rows.map(({ tags, ...event }) => ({ ...event, tags: tags ? tags.split(",").map(Number) : [] }))
  );

export const weights = async () =>
  sql`SELECT tag.id, tag.weight + COALESCE(SUM(building_tag.weight), 0) AS weight, IF(tag.title = ${gathering.tag} AND`
    .append(WALLING)
    .append(
      sql`, ${gathering.weight}, 0) AS gathering
    FROM tag
    LEFT JOIN land_building ON land_building.built = 1
    LEFT JOIN building_tag ON building_tag.building = land_building.building AND building_tag.tag = tag.id
    GROUP BY tag.id, tag.weight;`
    )
    .execute((rows) =>
      rows.map(({ id, weight, gathering }) => ({ id, weight: Number(weight), gathering: Number(gathering) }))
    );

export const pulls = async () =>
  sql`SELECT event.draw_tag AS tag, event.draw_share AS share
    FROM saga
    JOIN event ON event.id = saga.event
    WHERE saga.status = 'open'
      AND event.automatic = 0
      AND event.draw_tag IS NOT NULL
      AND event.draw_share > 0;`.execute((rows) => rows.map(({ tag, share }) => ({ tag, share: Number(share) / 100 })));

export const seasonal = async (seasons) =>
  sql`SELECT id
    FROM event
    WHERE automatic = 0
      AND published = 1
      AND FIND_IN_SET(season, ${seasons.join(",")})
      AND id NOT IN (SELECT followup FROM event WHERE followup IS NOT NULL)
      AND id NOT IN (SELECT event FROM saga WHERE status = 'open');`.execute((rows) => rows.map(({ id }) => id));

export const uncount = async (id) =>
  sql`UPDATE event
    SET sent = GREATEST(COALESCE(sent, 0) - 1, 0)
    WHERE id = ${id};`.execute();

export const count = async (id) =>
  sql`UPDATE event
    SET sent = COALESCE(sent, 0) + 1
    WHERE id = ${id};`.execute();

export const requirements = async (id) =>
  sql`SELECT job
    FROM event_requirement
    WHERE event = ${id};`.execute((rows) => rows.map(({ job }) => job));

export const bonuses = async (id) =>
  sql`SELECT job
    FROM event_bonus
    WHERE event = ${id};`.execute((rows) => rows.map(({ job }) => job));

export const rewards = async (id) =>
  sql`SELECT item.id, item.title, event_reward.quantity
    FROM event_reward
    JOIN item ON item.id = event_reward.item
    WHERE event_reward.event = ${id}
    ORDER BY item.id;`.execute();

export const tagged = async (id, title) =>
  sql`SELECT EXISTS (
      SELECT 1
      FROM event_tag
      JOIN tag ON tag.id = event_tag.tag
      WHERE event_tag.event = ${id}
        AND tag.title = ${title}
    ) AS tagged;`.execute(([{ tagged }]) => Boolean(Number(tagged)));

export const buff = async (id) =>
  sql`SELECT power, duration
    FROM event_buff
    WHERE event = ${id};`.execute(([buff]) => buff);

export const loot = async (id) =>
  sql`SELECT item.id, item.title, item.rarity, event_loot.chance
    FROM event_loot
    JOIN item ON item.id = event_loot.item
    WHERE event_loot.event = ${id};`.execute();

export const translation = async (id, locale) =>
  sql`SELECT title, message, resolution, failure
    FROM event_translation
    WHERE event = ${id}
      AND locale = ${locale};`.execute(([translation]) => translation);

export const search = async (query) =>
  sql`SELECT id, title, level, automatic
    FROM event
    WHERE published = 1
      AND title LIKE ${`%${query}%`}
    ORDER BY title
    LIMIT 25;`.execute();
