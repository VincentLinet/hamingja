import sql from "@/libs/database/sql";

export const add = async (items) =>
  sql`
    INSERT INTO stock (item, quantity)
    $VALUES
    ON DUPLICATE KEY UPDATE
      quantity = quantity + VALUES(quantity);`.bulk(items);

export const list = async () =>
  sql`SELECT item.title, item.slot, stock.quantity
    FROM stock
    JOIN item ON item.id = stock.item
    WHERE stock.quantity > 0
    ORDER BY item.id;`.execute();

export const piece = async (item) =>
  sql`SELECT item.id AS item, item.title, item.slot
    FROM stock
    JOIN item ON item.id = stock.item
    WHERE stock.item = ${item}
      AND stock.quantity > 0;`.execute(([piece]) => piece);

export const gear = async (query) =>
  sql`SELECT item.id, item.title, item.slot
    FROM stock
    JOIN item ON item.id = stock.item
    WHERE stock.quantity > 0
      AND item.slot NOT IN ('meal', 'drink')
      AND item.title LIKE ${`%${query}%`}
    ORDER BY item.title
    LIMIT 25;`.execute();

export const courses = async (slot, query) =>
  sql`SELECT item.id, item.title, item.slot
    FROM stock
    JOIN item ON item.id = stock.item
    WHERE stock.quantity > 0
      AND item.slot = ${slot}
      AND item.title LIKE ${`%${query}%`}
    ORDER BY item.title
    LIMIT 25;`.execute();

export const take = async (item) =>
  sql`UPDATE stock
    SET quantity = quantity - 1
    WHERE item = ${item}
      AND quantity > 0;`.execute(({ affectedRows }) => affectedRows === 1);

export const count = async (item) =>
  sql`SELECT COALESCE(SUM(quantity), 0) AS quantity
    FROM stock
    WHERE item = ${item};`.execute(([{ quantity }]) => Number(quantity));

export const burn = async (item, quantity) =>
  sql`UPDATE stock
    SET quantity = quantity - ${quantity}
    WHERE item = ${item}
      AND quantity >= ${quantity};`.execute(({ affectedRows }) => affectedRows === 1);
