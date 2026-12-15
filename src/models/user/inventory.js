import sql from "@/libs/database/sql";

export const list = async (user) =>
  sql`SELECT inventory.id, inventory.equipped, item.title, item.power, item.slot
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
    ORDER BY item.id, inventory.id;`.execute();

export const one = async (id, user) =>
  sql`SELECT inventory.id, inventory.equipped, item.title, item.power, item.slot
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
      AND item.slot IS NOT NULL
      AND item.title LIKE ${`%${query}%`}
    GROUP BY item.id, item.title, item.slot
    ORDER BY item.title
    LIMIT 25;`.execute();

export const power = async (user) =>
  sql`SELECT COALESCE(SUM(item.power), 0) AS power
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.user = ${user}
      AND inventory.equipped = 1;`.execute(([{ power }]) => Number(power));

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

export const give = async (user, item, saga) =>
  sql`INSERT INTO inventory (user, item, equipped, saga)
    VALUES (${user}, ${item}, 0, ${saga});`.execute();

export const claim = async (item) =>
  sql`UPDATE item
    SET looted = NOW()
    WHERE id = ${item}
      AND looted IS NULL;`.execute(({ affectedRows }) => affectedRows === 1);

export const found = async (saga) =>
  sql`SELECT inventory.user, item.title
    FROM inventory
    JOIN item ON item.id = inventory.item
    WHERE inventory.saga = ${saga}
    ORDER BY inventory.id;`.execute();
