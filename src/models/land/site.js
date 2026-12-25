import sql from "@/libs/database/sql";

const USED = sql`COALESCE((SELECT SUM(placed.size) FROM land_building AS site JOIN building AS placed ON placed.id = site.building WHERE site.land = land.id), 0)`;

const HOME = sql`EXISTS (SELECT 1 FROM land_building AS site JOIN building AS placed ON placed.id = site.building WHERE site.land = land.id AND placed.kind = 'home')`;

const BASE = sql`building.base IN (SELECT site.building FROM land_building AS site WHERE site.land = land.id AND site.built = 1)`;

const MAJOR = sql`(
    EXISTS (SELECT 1 FROM event WHERE event.template = 1 AND event.published = 1)
    OR EXISTS (SELECT 1 FROM event WHERE event.building = building.id AND event.automatic = 0 AND event.published = 1)
  )`;

export const one = async (id, locale) =>
  sql`SELECT
      site.id,
      site.land,
      site.building,
      site.built,
      site.title AS name,
      site.builder,
      building.kind,
      building.size,
      building.base,
      COALESCE(translation.title, building.title) AS title
    FROM land_building AS site
    JOIN building ON building.id = site.building
    LEFT JOIN building_translation AS translation ON translation.building = building.id AND translation.locale = ${locale}
    WHERE site.id = ${id};`.execute(([site]) => site);

export const pending = async (land) =>
  sql`SELECT site.id, queue.id AS queued, saga.id AS saga
    FROM land_building AS site
    LEFT JOIN queue ON queue.site = site.id
    LEFT JOIN saga ON saga.site = site.id AND saga.status = 'open'
    WHERE site.land = ${land}
      AND site.built = 0
    LIMIT 1;`.execute(([site]) => site);

export const options = async (land, locale) =>
  sql`SELECT building.id, building.kind, building.size, building.job, COALESCE(translation.title, building.title) AS title
    FROM building
    JOIN land ON land.id = ${land}
    LEFT JOIN building_translation AS translation ON translation.building = building.id AND translation.locale = ${locale}
    WHERE building.kind IN ('home', 'annex')
      AND (building.terrain IS NULL OR building.terrain = land.terrain)
      AND`
    .append(MAJOR)
    .append(sql`AND (building.kind = 'annex' AND land.size -`)
    .append(USED)
    .append(sql`>= building.size OR building.kind = 'home' AND building.base IS NULL AND NOT`)
    .append(HOME)
    .append(sql`AND land.size -`)
    .append(USED)
    .append(sql`>= building.size OR building.kind = 'home' AND`)
    .append(BASE)
    .append(sql`AND land.size -`)
    .append(USED)
    .append(
      sql`+ (SELECT base.size FROM building AS base WHERE base.id = building.base) >= building.size
      )
    ORDER BY building.kind, building.id;`
    )
    .execute();

export const major = async (building) =>
  sql`SELECT id
    FROM event
    WHERE automatic = 0
      AND published = 1
      AND (building = ${building} OR template = 1)
    ORDER BY building IS NULL, id
    LIMIT 1;`.execute(([event]) => event?.id);

export const place = async (land, building, builder, name, proposal) =>
  sql`INSERT INTO land_building (land, building, built, title, builder, proposal)
    VALUES (${land}, ${building}, 0, ${name}, ${builder}, ${proposal});`.execute(({ insertId }) => insertId);

export const queue = async (event, site) =>
  sql`INSERT INTO queue (event, site, position)
    SELECT ${event}, ${site}, COALESCE(MAX(position), 0) + 1
    FROM queue;`.execute();

export const withdraw = async (id) => {
  await sql`DELETE FROM queue WHERE site = ${id};`.execute();
  return sql`DELETE FROM land_building
    WHERE id = ${id}
      AND built = 0
      AND id NOT IN (SELECT site FROM (SELECT site FROM saga WHERE status = 'open' AND site IS NOT NULL) AS open);`.execute(
    ({ affectedRows }) => affectedRows === 1
  );
};

export const raise = async ({ id, land, base }) => {
  if (base)
    await sql`DELETE FROM land_building WHERE land = ${land} AND building = ${base} AND built = 1 LIMIT 1;`.execute();
  await sql`UPDATE land SET cleared = 1 WHERE id = ${land};`.execute();
  await sql`UPDATE land_building SET built = 1 WHERE id = ${id};`.execute();
};
