import sql from "@/libs/database/sql";

export const join = async (saga, user, job, power) =>
  sql`INSERT INTO saga_participant (saga, user, job, power, since)
    VALUES (${saga}, ${user}, ${job}, ${power}, NOW())
    ON DUPLICATE KEY UPDATE since = IF(since IS NULL, NOW(), since);`.execute(({ affectedRows }) => affectedRows > 0);

const SPENT = sql`IF(since IS NULL, 0, GREATEST(TIMESTAMPDIFF(SECOND, since, NOW()), 0))`;

export const leave = async (saga, user) =>
  sql`UPDATE saga_participant
    SET served = served +`
    .append(SPENT)
    .append(
      sql`, since = NULL
    WHERE saga = ${saga}
      AND user = ${user}
      AND since IS NOT NULL;`
    )
    .execute(({ affectedRows }) => affectedRows === 1);

export const settle = async (saga) =>
  sql`UPDATE saga_participant
    SET served = served +`
    .append(SPENT)
    .append(
      sql`, since = NULL
    WHERE saga = ${saga}
      AND since IS NOT NULL;`
    )
    .execute();

export const engaged = async (user) =>
  sql`SELECT saga.id, event.id AS event, event.title
    FROM saga_participant
    JOIN saga ON saga.id = saga_participant.saga
    JOIN event ON event.id = saga.event
    WHERE saga_participant.user = ${user}
      AND saga_participant.since IS NOT NULL
      AND saga.status = 'open'
      AND event.automatic = 0;`.execute();

export const list = async (saga) =>
  sql`SELECT saga, user, job, power, since IS NOT NULL AS present, served +`
    .append(SPENT)
    .append(
      sql`AS presence
    FROM saga_participant
    WHERE saga = ${saga};`
    )
    .execute();
