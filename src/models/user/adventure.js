import sql from "@/libs/database/sql";

export const increase = async (ids, amount) =>
  sql`UPDATE user
    SET adventure = adventure + ${amount}
    WHERE id IN (${ids});`.execute();
