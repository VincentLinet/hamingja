import config from "config";

const { share } = config.adventure.major;

export const total = (participants) => participants.reduce((sum, { power }) => sum + Number(power), 0);

export const present = (participants) =>
  participants
    .filter(({ present }) => Number(present))
    .map(({ job }) => job)
    .filter(Boolean);

export const missing = (requirements, participants) =>
  requirements.filter((job) => !present(participants).includes(job));

export const major = ({ event }) => !Number(event.automatic);

export const strength = (context) =>
  major(context) ? Math.floor(Number(context.saga.progress) / share) : total(context.participants);

export const ratio = (context) => {
  const { requirements, participants, saga } = context;
  const reached = strength(context) / saga.power;
  return !major(context) && missing(requirements, participants).length ? Math.min(reached, 0.99) : reached;
};

export const success = (context) => context.participants.length > 0 && ratio(context) >= 1;

export const payout = (context) => (major(context) ? (context.event.payout ?? "time") : "all");

export const rewarded = (context) =>
  payout(context) === "end"
    ? context.participants.filter(({ present, stayed }) => Number(present) || Number(stayed))
    : context.participants;

export const shares = (context) => {
  const { participants, saga } = context;
  if (payout(context) !== "time") return rewarded(context).map(({ user }) => [user, 1]);
  const length = Math.max(Date.now() / 1e3 - Number(saga.started), 1);
  return participants.map(({ user, presence }) => [user, Math.min(Number(presence) / length, 1)]);
};
