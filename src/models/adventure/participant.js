import sql from "@/libs/database/sql";

const present = async (saga, user) =>
  sql`SELECT 1 FROM saga_participant
    WHERE saga = ${saga}
      AND user = ${user}
      AND since IS NOT NULL;`.execute((rows) => rows.length > 0);

export const join = async (saga, user, job, power) => {
  if (await present(saga, user)) return false;
  return sql`INSERT INTO saga_participant (saga, user, job, power, since)
    VALUES (${saga}, ${user}, ${job}, ${power}, NOW())
    ON DUPLICATE KEY UPDATE
      power = VALUES(power),
      since = NOW();`.execute(() => true);
};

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
    SET stayed = since IS NOT NULL, served = served +`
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
  sql`SELECT saga, user, job, power, since IS NOT NULL AS present, stayed,
      user.experience + user.adventure AS points, served +`
    .append(SPENT)
    .append(
      sql`AS presence
    FROM saga_participant
    JOIN user ON user.id = saga_participant.user
    WHERE saga = ${saga};`
    )
    .execute();
