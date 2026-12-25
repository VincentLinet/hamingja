import config from "config";

import sql from "@/libs/database/sql";

const {
  thing: { wall, bridge },
  adventure: {
    wall: { order }
  }
} = config;

export const open = async (stage, building, seconds) =>
  sql`INSERT INTO thing (stage, building, closes)
    VALUES (${stage}, ${building}, NOW() + INTERVAL ${seconds} SECOND);`.execute(({ insertId }) => insertId);

export const offer = async (id, choices) =>
  sql`INSERT INTO thing_option (thing, choice, position)
    $VALUES;`.bulk(choices.map((choice, position) => [id, choice, position]));

export const attach = async (id, message) =>
  sql`UPDATE thing
    SET message = ${message}
    WHERE id = ${id};`.execute();

export const one = async (id) =>
  sql`SELECT
      *,
      UNIX_TIMESTAMP(closes) AS deadline,
      GREATEST(TIMESTAMPDIFF(SECOND, NOW(), closes), 0) AS remaining
    FROM thing
    WHERE id = ${id};`.execute(([thing]) => thing);

export const current = async () => sql`SELECT id FROM thing WHERE status = 'open' LIMIT 1;`.execute(([thing]) => thing);

export const pending = async () =>
  sql`SELECT
      id,
      GREATEST(TIMESTAMPDIFF(SECOND, NOW(), closes), 0) AS remaining
    FROM thing
    WHERE status = 'open';`.execute();

export const tally = async (id, locale) =>
  sql`SELECT
      thing_option.choice AS id,
      COALESCE(building_translation.title, building.title, land_translation.title, land.title) AS title,
      land.size,
      land.size -`
    .append(USED)
    .append(
      sql`AS free,
      COUNT(thing_vote.user) AS votes
    FROM thing_option
    JOIN thing ON thing.id = thing_option.thing
    LEFT JOIN building ON thing.stage = 'building' AND building.id = thing_option.choice
    LEFT JOIN building_translation ON building_translation.building = building.id AND building_translation.locale = ${locale}
    LEFT JOIN land ON thing.stage = 'land' AND land.id = thing_option.choice
    LEFT JOIN land_translation ON land_translation.land = land.id AND land_translation.locale = ${locale}
    LEFT JOIN thing_vote ON thing_vote.thing = thing_option.thing AND thing_vote.choice = thing_option.choice
    WHERE thing_option.thing = ${id}
    GROUP BY thing_option.choice, thing_option.position
    ORDER BY thing_option.position;`
    )
    .execute();

export const vote = async (id, user, choice) =>
  sql`INSERT INTO thing_vote (thing, user, choice)
    SELECT ${id}, ${user}, ${choice}
    FROM thing_option
    JOIN thing ON thing.id = thing_option.thing
    WHERE thing_option.thing = ${id}
      AND thing_option.choice = ${choice}
      AND thing.status = 'open'
    ON DUPLICATE KEY UPDATE choice = VALUES(choice);`.execute(({ affectedRows }) => affectedRows > 0);

export const close = async (id) =>
  sql`UPDATE thing
    SET status = 'closed'
    WHERE id = ${id}
      AND status = 'open';`.execute(({ affectedRows }) => affectedRows === 1);

export const choose = async (id, choice) =>
  sql`UPDATE thing
    SET choice = ${choice}
    WHERE id = ${id};`.execute();

export const name = async (building, locale) =>
  sql`SELECT COALESCE(translation.title, building.title) AS title
    FROM building
    LEFT JOIN building_translation AS translation ON translation.building = building.id AND translation.locale = ${locale}
    WHERE building.id = ${building};`.execute(([found]) => found?.title);

const USED = sql`COALESCE(
  (SELECT SUM(placed.size) FROM land_building AS site JOIN building AS placed ON placed.id = site.building WHERE site.land = land.id),
  0
)`;

const REACHABLE = sql`(land.far = 0 OR ${bridge} IN (SELECT building FROM land_building WHERE built = 1))`;

const FITS = sql`(
    land.kind = 'homestead'
      AND land.id NOT IN (SELECT land FROM user WHERE land IS NOT NULL)
      AND land.id NOT IN (SELECT land FROM land_building)
    OR land.kind = 'community' AND land.id IN (SELECT land FROM land_building)
  )
  AND (building.terrain IS NULL OR land.terrain = building.terrain)
  AND`
  .append(REACHABLE)
  .append(sql`AND land.size -`)
  .append(USED)
  .append(sql`>= building.size`);

const WALLABLE = sql`land.walled = 0
  AND land.walling = 0
  AND`.append(REACHABLE).append(sql`AND land.id IN (
    SELECT id FROM (
      SELECT land_near.land AS id FROM land_near JOIN land AS inside ON inside.id = land_near.near WHERE inside.walled = 1
    ) AS edge
  )`);

const OCCUPIED = sql`(land.kind = 'community' OR land.id IN (SELECT land FROM user WHERE land IS NOT NULL))`;

export const buildings = async () =>
  sql`SELECT building.id
    FROM building
    LEFT JOIN item AS relic ON relic.id = building.relic
    WHERE building.kind = 'community'
      AND building.id NOT IN (SELECT building FROM land_building)
      AND (building.relic IS NULL OR relic.looted IS NOT NULL)
      AND NOT EXISTS (
        SELECT 1
        FROM building_requirement AS requirement
        WHERE requirement.building = building.id
          AND requirement.scope = 'village'
          AND requirement.required NOT IN (SELECT building FROM land_building WHERE built = 1)
      )
      AND EXISTS (
        SELECT 1 FROM event WHERE event.building = building.id AND event.automatic = 0 AND event.published = 1
      )
      AND (
        building.id = ${wall}
          AND NOT EXISTS (SELECT 1 FROM land WHERE walling = 1)
          AND (NOT EXISTS (SELECT 1 FROM land WHERE walled = 1) OR EXISTS (SELECT 1 FROM land WHERE`
    .append(WALLABLE)
    .append(
      sql`))
        OR building.id <> ${wall} AND EXISTS (SELECT 1 FROM land WHERE`
    )
    .append(FITS)
    .append(
      sql`)
      )
    ORDER BY building.id
    LIMIT 24;`
    )
    .execute((rows) => rows.map(({ id }) => id));

export const lands = async (building) =>
  sql`SELECT land.id
    FROM land
    JOIN building ON building.id = ${building}
    WHERE`
    .append(FITS)
    .append(
      sql`ORDER BY land.kind = 'community' DESC, land.id
    LIMIT 25;`
    )
    .execute((rows) => rows.map(({ id }) => id));

export const walls = async () =>
  sql`SELECT land.id FROM land WHERE`
    .append(WALLABLE)
    .append(
      sql`ORDER BY land.id
    LIMIT 25;`
    )
    .execute((rows) => rows.map(({ id }) => id));

export const settle = async (land, building) =>
  sql`INSERT INTO land_building (land, building)
    SELECT land.id, building.id
    FROM land
    JOIN building ON building.id = ${building}
    WHERE land.id = ${land}
      AND`
    .append(FITS)
    .append(sql`;`)
    .execute(async ({ affectedRows }) => {
      if (affectedRows !== 1) return false;
      await sql`UPDATE land SET kind = 'community' WHERE id = ${land};`.execute();
      return true;
    });

export const fence = async (land) =>
  sql`UPDATE land SET walling = 1 WHERE id = ${land} AND`
    .append(WALLABLE)
    .append(sql`;`)
    .execute(({ affectedRows }) => affectedRows === 1);

export const enclose = async () => sql`UPDATE land SET walling = 1 WHERE walled = 0 AND id IN (${order});`.execute();

export const walling = async () =>
  sql`SELECT id
    FROM land
    WHERE walling = 1
    ORDER BY FIELD(id, ${order}) = 0, FIELD(id, ${order}), id;`.execute((rows) => rows.map(({ id }) => id));

export const fortify = async (land) => sql`UPDATE land SET walled = 1, walling = 0 WHERE id = ${land};`.execute();

export const release = async () => sql`UPDATE land SET walling = 0 WHERE walling = 1;`.execute();

export const counts = async () =>
  sql`SELECT
      SUM(land.walled) AS walled,
      SUM(CASE WHEN`
    .append(OCCUPIED)
    .append(
      sql`THEN 1 ELSE 0 END) AS occupied,
      SUM(CASE WHEN land.walled = 1 AND`
    )
    .append(OCCUPIED)
    .append(
      sql`THEN 1 ELSE 0 END) AS sheltered
    FROM land;`
    )
    .execute(([row]) => Object.fromEntries(Object.entries(row).map(([key, value]) => [key, Number(value ?? 0)])));

export const raising = async () =>
  sql`SELECT building, event FROM (
      SELECT land_building.building, event.id AS event, land_building.id AS position
      FROM land_building
      JOIN building ON building.id = land_building.building
      JOIN event ON event.building = land_building.building AND event.automatic = 0
      WHERE building.kind = 'community'
        AND land_building.built = 0
      UNION ALL
      SELECT ${wall}, event.id, ~0
      FROM event
      WHERE event.building = ${wall}
        AND event.automatic = 0
        AND EXISTS (SELECT 1 FROM land WHERE walling = 1)
    ) AS site
    ORDER BY position, event
    LIMIT 1;`.execute(([site]) => site);

export const raise = async (building) => {
  await sql`UPDATE land SET cleared = 1 WHERE id IN (SELECT land FROM land_building WHERE building = ${building});`.execute();
  await sql`UPDATE land_building SET built = 1 WHERE building = ${building} AND built = 0;`.execute();
};

export const construction = async (building) =>
  sql`SELECT id FROM event WHERE building = ${building} AND automatic = 0 ORDER BY id LIMIT 1;`.execute(
    ([event]) => event?.id
  );

export const origin = async (event) =>
  sql`SELECT id FROM event WHERE followup = ${event} AND automatic = 0 ORDER BY id LIMIT 1;`.execute(
    ([row]) => row?.id
  );

export const cost = async (building, locale) =>
  sql`SELECT
      COALESCE(translation.title, item.title) AS title,
      building_cost.quantity,
      COALESCE(stock.quantity, 0) AS stock
    FROM building_cost
    JOIN item ON item.id = building_cost.item
    LEFT JOIN item_translation AS translation ON translation.item = item.id AND translation.locale = ${locale}
    LEFT JOIN stock ON stock.item = item.id
    WHERE building_cost.building = ${building}
    ORDER BY item.id;`.execute();

export const pay = async (building) =>
  sql`UPDATE stock
    JOIN building_cost ON building_cost.item = stock.item
    SET stock.quantity = IF(stock.quantity > building_cost.quantity, stock.quantity - building_cost.quantity, 0)
    WHERE building_cost.building = ${building};`.execute();
