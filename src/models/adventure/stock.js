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
