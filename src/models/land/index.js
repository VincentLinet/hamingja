import sql from "@/libs/database/sql";

export const one = async (id, locale) =>
  sql`SELECT land.id, land.kind, COALESCE(translation.title, land.title) AS title, holder.id AS owner
    FROM land
    LEFT JOIN land_translation AS translation ON translation.land = land.id AND translation.locale = ${locale}
    LEFT JOIN user AS holder ON holder.land = land.id
    WHERE land.id = ${id};`.execute(([land]) => land);

export const search = async (query, locale) =>
  sql`SELECT land.id, land.size, COALESCE(translation.title, land.title) AS title
    FROM land
    LEFT JOIN land_translation AS translation ON translation.land = land.id AND translation.locale = ${locale}
    LEFT JOIN user AS holder ON holder.land = land.id
    WHERE land.kind = 'homestead'
      AND holder.id IS NULL
      AND (COALESCE(translation.title, land.title) LIKE ${`%${query}%`} OR land.id = ${query})
    ORDER BY land.id
    LIMIT 25;`.execute();

export const standing = async (user, rank) =>
  sql`SELECT rank.title AS rank, member.land, COALESCE(member.experience >= rank.experience, 0) AS worthy
    FROM rank
    LEFT JOIN user AS member ON member.id = ${user}
    WHERE rank.id = ${rank};`.execute(([standing]) => standing);

export const claim = async (id, user, rank) =>
  sql`UPDATE user
    SET land = ${id}
    WHERE id = ${user}
      AND land IS NULL
      AND experience >= (SELECT experience FROM rank WHERE id = ${rank})
      AND ${id} IN (SELECT id FROM land WHERE kind = 'homestead')
      AND ${id} NOT IN (SELECT land FROM (SELECT land FROM user WHERE land IS NOT NULL) AS held);`.execute(
    ({ affectedRows }) => affectedRows === 1
  );
