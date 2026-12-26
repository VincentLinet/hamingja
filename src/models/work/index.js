import sql from "@/libs/database/sql";

export const recipes = async (user, locale) =>
  sql`SELECT recipe.id AS recipe, site.id AS site, recipe.craft, recipe.level, recipe.hours, recipe.quantity,
      COALESCE(recipe.item, site.product) AS item,
      COALESCE(translation.title, item.title) AS title,
      COALESCE(skill.points, 0) AS points
    FROM recipe
    LEFT JOIN land_building AS site ON site.building = recipe.building
      AND site.built = 1
      AND (site.land = (SELECT land FROM user WHERE id = ${user})
        OR site.land IN (SELECT land FROM worker WHERE user = ${user}))
    JOIN item ON item.id = COALESCE(recipe.item, site.product)
    LEFT JOIN item_translation AS translation ON translation.item = item.id AND translation.locale = ${locale}
    LEFT JOIN skill ON skill.user = ${user} AND skill.craft = recipe.craft
    WHERE recipe.building IS NULL OR site.id IS NOT NULL
    ORDER BY site.id IS NOT NULL, site.id, recipe.level, recipe.id;`.execute();

export const inputs = async (recipe) =>
  sql`SELECT item, quantity FROM recipe_input WHERE recipe = ${recipe};`.execute();

export const bonuses = async (recipe) =>
  sql`SELECT recipe_bonus.item, recipe_bonus.level, recipe_bonus.chance, item.rarity
    FROM recipe_bonus
    JOIN item ON item.id = recipe_bonus.item
    WHERE recipe_bonus.recipe = ${recipe}
    ORDER BY recipe_bonus.level DESC, recipe_bonus.chance;`.execute();

export const current = async (user) =>
  sql`SELECT work.id, work.site, work.recipe, work.item, work.ends, recipe.craft
    FROM work
    JOIN recipe ON recipe.id = work.recipe
    WHERE work.user = ${user}
      AND work.status = 'open'
    LIMIT 1;`.execute(([work]) => work);

export const start = async (user, site, recipe, item, hours) =>
  sql`INSERT INTO work (user, site, recipe, item, ends)
    VALUES (${user}, ${site}, ${recipe}, ${item}, NOW() + INTERVAL ${hours} HOUR);`.execute(({ insertId }) => insertId);

export const one = async (id) =>
  sql`SELECT work.id, work.user, work.site, work.recipe, work.item, recipe.craft, recipe.quantity, recipe.hours,
      COALESCE(skill.points, 0) AS points
    FROM work
    JOIN recipe ON recipe.id = work.recipe
    LEFT JOIN skill ON skill.user = work.user AND skill.craft = recipe.craft
    WHERE work.id = ${id}
      AND work.status = 'open';`.execute(([work]) => work);

export const finish = async (id, quantity, bonus) =>
  sql`UPDATE work
    SET status = 'done', quantity = ${quantity}, bonus = ${bonus}
    WHERE id = ${id}
      AND status = 'open';`.execute(({ affectedRows }) => affectedRows === 1);

export const pending = async () =>
  sql`SELECT id, GREATEST(TIMESTAMPDIFF(SECOND, NOW(), ends), 0) AS remaining
    FROM work
    WHERE status = 'open';`.execute();

export const skills = async (user) =>
  sql`SELECT craft, points FROM skill WHERE user = ${user} ORDER BY points DESC, craft;`.execute();

export const train = async (user, craft, points) =>
  sql`INSERT INTO skill (user, craft, points)
    VALUES (${user}, ${craft}, ${points})
    ON DUPLICATE KEY UPDATE points = points + VALUES(points);`.execute();

export const invite = async (land, user) =>
  sql`INSERT IGNORE INTO worker (land, user) VALUES (${land}, ${user});`.execute(
    ({ affectedRows }) => affectedRows === 1
  );

export const dismiss = async (land, user) =>
  sql`DELETE FROM worker WHERE land = ${land} AND user = ${user};`.execute(({ affectedRows }) => affectedRows === 1);

export const workers = async (land) => sql`SELECT user FROM worker WHERE land = ${land} ORDER BY user;`.execute();

export const harvest = async (day) =>
  sql`INSERT IGNORE INTO harvest (day) VALUES (${day});`.execute(({ affectedRows }) => affectedRows === 1);

export const yields = async () =>
  sql`SELECT produced.item, SUM(produced.quantity) AS quantity
    FROM land_building AS site
    JOIN building_yield AS produced ON produced.building = site.building
    WHERE site.built = 1
      AND NOT EXISTS (SELECT 1 FROM building_yield AS spent WHERE spent.building = site.building AND spent.quantity < 0)
    GROUP BY produced.item
    ORDER BY produced.item;`.execute();

export const titles = async (items, locale) =>
  sql`SELECT item.id, COALESCE(translation.title, item.title) AS title
    FROM item
    LEFT JOIN item_translation AS translation ON translation.item = item.id AND translation.locale = ${locale}
    WHERE item.id IN (${items});`.execute((rows) => new Map(rows.map(({ id, title }) => [Number(id), title])));

export const crafts = async (locale) =>
  sql`SELECT craft.id, craft.emoji, COALESCE(translation.title, craft.title) AS title,
      COALESCE(translation.verb, craft.verb) AS verb
    FROM craft
    LEFT JOIN craft_translation AS translation ON translation.craft = craft.id AND translation.locale = ${locale};`.execute(
    (rows) => new Map(rows.map((craft) => [craft.id, craft]))
  );
