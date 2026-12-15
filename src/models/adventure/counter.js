import sql from "@/libs/database/sql";

export const one = async (kind) =>
  sql`SELECT points, goal FROM counter WHERE kind = ${kind};`.execute(([counter]) => counter);

export const save = async (kind, { points, goal }) =>
  sql`INSERT INTO counter (kind, points, goal)
    VALUES (${kind}, ${points}, ${goal})
    ON DUPLICATE KEY UPDATE points = VALUES(points), goal = VALUES(goal);`.execute();
