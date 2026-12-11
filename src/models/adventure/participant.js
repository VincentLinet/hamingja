import sql from "@/libs/database/sql";

export const join = async (saga, user, job, power) =>
  sql`INSERT INTO saga_participant (saga, user, job, power, since)
    VALUES (${saga}, ${user}, ${job}, ${power}, NOW())
    ON DUPLICATE KEY UPDATE since = IF(since IS NULL, NOW(), since);`.execute(({ affectedRows }) => affectedRows > 0);

const SPENT = sql`GREATEST(TIMESTAMPDIFF(SECOND, saga_participant.since, LEAST(NOW(), saga.closes)), 0)`;

export const leave = async (saga, user) =>
  sql`UPDATE saga_participant
    JOIN saga ON saga.id = saga_participant.saga
    SET saga_participant.served = saga_participant.served +`
    .append(SPENT)
    .append(
      sql`, saga_participant.since = NULL
    WHERE saga_participant.saga = ${saga}
      AND saga_participant.user = ${user}
      AND saga_participant.since IS NOT NULL;`
    )
    .execute(({ affectedRows }) => affectedRows === 1);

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
  sql`SELECT
      saga_participant.saga,
      saga_participant.user,
      saga_participant.job,
      saga_participant.since IS NOT NULL AS present,
      IF(
        event.automatic = 1,
        saga_participant.power,
        ROUND(
          saga_participant.power * LEAST(
            (saga_participant.served + IF(saga_participant.since IS NULL, 0,`
    .append(SPENT)
    .append(
      sql`+ GREATEST(TIMESTAMPDIFF(SECOND, GREATEST(NOW(), saga_participant.since), saga.closes), 0)))
              / GREATEST(TIMESTAMPDIFF(SECOND, saga.opened, saga.closes), 1),
            1
          )
        )
      ) AS power
    FROM saga_participant
    JOIN saga ON saga.id = saga_participant.saga
    JOIN event ON event.id = saga.event
    WHERE saga_participant.saga = ${saga};`
    )
    .execute();
