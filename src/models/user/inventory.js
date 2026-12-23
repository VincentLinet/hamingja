import sql from "@/libs/database/sql";

const COURSES = ["meal", "drink"];

export const list = async (user) =>
  sql`SELECT inventory.id, inventory.item, inventory.equipped, inventory.borrowed, inventory.packed, item.title,
      item.power, item.slot
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
    ORDER BY item.id, inventory.id;`.execute();

export const one = async (id, user) =>
  sql`SELECT inventory.id, inventory.item, inventory.equipped, inventory.borrowed, inventory.packed, item.title,
      item.power, item.slot, item.rarity
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.id = ${id}
      AND inventory.user = ${user};`.execute(([piece]) => piece);

export const search = async (user, query, equipped) =>
  sql`SELECT MIN(inventory.id) AS id, item.title, item.slot
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
      AND inventory.equipped = ${equipped}
      AND inventory.packed = 0
      AND item.slot NOT IN (${COURSES})
      AND item.title LIKE ${`%${query}%`}
    GROUP BY item.id, item.title, item.slot
    ORDER BY item.title
    LIMIT 25;`.execute();

export const power = async (user) =>
  sql`SELECT COALESCE(SUM(item.power), 0) AS power
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
      AND inventory.equipped = 1
      AND inventory.consumed IS NULL;`.execute(([{ power }]) => Number(power));

export const outfit = async (user, titles) =>
  sql`INSERT INTO inventory (user, item, equipped)
    SELECT ${user}, id, 1
    FROM item
    WHERE title IN (${titles});`.execute();

export const vacate = async (user, slots) =>
  sql`UPDATE inventory
    JOIN item ON item.id = inventory.item
    SET inventory.equipped = 0
    WHERE inventory.user = ${user}
      AND inventory.equipped = 1
      AND item.slot IN (${slots});`.execute();

export const wear = async (id, user, equipped) =>
  sql`UPDATE inventory
    SET equipped = ${equipped}
    WHERE id = ${id}
      AND user = ${user};`.execute();

export const borrow = async (user, item) =>
  sql`INSERT INTO inventory (user, item, equipped, borrowed)
    VALUES (${user}, ${item}, 1, 1);`.execute();

export const release = async (ids) => sql`DELETE FROM inventory WHERE id IN (${ids});`.execute();

export const bestow = async (user, title) =>
  sql`INSERT INTO inventory (user, item, equipped)
    SELECT ${user}, item.id, 0
    FROM item
    WHERE item.title = ${title}
      AND NOT EXISTS (SELECT 1 FROM inventory WHERE inventory.user = ${user} AND inventory.item = item.id);`.execute(
    ({ affectedRows }) => affectedRows === 1
  );

export const give = async (user, item, saga) =>
  sql`INSERT INTO inventory (user, item, equipped, saga)
    VALUES (${user}, ${item}, 0, ${saga});`.execute(({ insertId }) => insertId);

export const served = async (user, slot) =>
  sql`SELECT inventory.id, item.title, item.power
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
      AND inventory.equipped = 1
      AND item.slot = ${slot};`.execute(([piece]) => piece);

export const courses = async (user, slot, query) =>
  sql`SELECT MIN(inventory.id) AS id, item.title, item.slot
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
      AND inventory.equipped = 0
      AND inventory.packed = 0
      AND item.slot = ${slot}
      AND item.title LIKE ${`%${query}%`}
    GROUP BY item.id, item.title, item.slot
    ORDER BY item.title
    LIMIT 25;`.execute();

export const serve = async (user, item) =>
  sql`INSERT INTO inventory (user, item, equipped)
    VALUES (${user}, ${item}, 1);`.execute();

export const plates = async (user) =>
  sql`SELECT item.title
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
      AND inventory.equipped = 1
      AND inventory.consumed IS NULL
      AND item.slot IN (${COURSES})
    ORDER BY item.slot;`.execute((rows) => rows.map(({ title }) => title));

export const consume = async (user, saga) =>
  sql`UPDATE inventory
    JOIN item ON item.id = inventory.item
    SET inventory.consumed = ${saga}
    WHERE inventory.user = ${user}
      AND inventory.equipped = 1
      AND inventory.consumed IS NULL
      AND item.slot IN (${COURSES});`.execute();

export const digest = async (saga, user) =>
  sql`DELETE FROM inventory
    WHERE consumed = ${saga}`
    .appendIf(user, sql`AND user = ${user}`)
    .append(sql`;`)
    .execute();

export const spare = async (saga) => sql`UPDATE inventory SET consumed = NULL WHERE consumed = ${saga};`.execute();

export const gifts = async (user, query) =>
  sql`SELECT MIN(inventory.id) AS id, item.title, item.slot
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
      AND inventory.equipped = 0
      AND inventory.borrowed = 0
      AND inventory.packed = 0
      AND item.title LIKE ${`%${query}%`}
    GROUP BY item.id, item.title, item.slot
    ORDER BY item.title
    LIMIT 25;`.execute();

export const presents = async (user) =>
  sql`SELECT id, packed
    FROM inventory
    WHERE user = ${user}
      AND packed <> 0
    ORDER BY id
    LIMIT 25;`.execute();

export const spares = async (user, query) =>
  sql`SELECT MIN(inventory.id) AS id, item.title, item.slot, COUNT(*) AS quantity
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
      AND inventory.equipped = 0
      AND inventory.borrowed = 0
      AND inventory.packed = 0
      AND item.rarity = 'common'
      AND item.title LIKE ${`%${query}%`}
    GROUP BY item.id, item.title, item.slot
    ORDER BY item.title
    LIMIT 25;`.execute();

export const discard = async (user, item, quantity) =>
  sql`DELETE FROM inventory
    WHERE user = ${user}
      AND item = ${item}
      AND equipped = 0
      AND borrowed = 0
      AND packed = 0
    ORDER BY id
    LIMIT ${quantity};`.execute(({ affectedRows }) => affectedRows);

export const pack = async (id, from, to) =>
  sql`UPDATE inventory
    SET user = ${to}, packed = ${from}
    WHERE id = ${id}
      AND user = ${from}
      AND equipped = 0
      AND borrowed = 0
      AND packed = 0;`.execute(({ affectedRows }) => affectedRows === 1);

export const unwrap = async (id, user) =>
  sql`UPDATE inventory
    SET packed = 0
    WHERE id = ${id}
      AND user = ${user}
      AND packed <> 0;`.execute(({ affectedRows }) => affectedRows === 1);

export const claim = async (item) =>
  sql`UPDATE item
    SET looted = NOW()
    WHERE id = ${item}
      AND looted IS NULL;`.execute(({ affectedRows }) => affectedRows === 1);

export const breakable = async (user) =>
  sql`SELECT inventory.id, inventory.item
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
      AND inventory.equipped = 1
      AND item.rarity = 'common'
      AND item.slot NOT IN (${COURSES});`.execute();

export const shatter = async ({ id, item }, user, saga) => {
  await sql`DELETE FROM inventory WHERE id = ${id};`.execute();
  await sql`INSERT INTO breakage (saga, user, item) VALUES (${saga}, ${user}, ${item});`.execute();
};

export const broken = async (saga) =>
  sql`SELECT breakage.user, item.title, item.slot
    FROM breakage
    JOIN item ON item.id = breakage.item
    WHERE breakage.saga = ${saga}
    ORDER BY breakage.id;`.execute();

export const found = async (saga) =>
  sql`SELECT inventory.user, item.title
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.saga = ${saga}
    ORDER BY inventory.id;`.execute();
