export const total = (participants) => participants.reduce((sum, { power }) => sum + Number(power), 0);

export const present = (participants) => participants.map(({ job }) => job).filter(Boolean);

export const missing = (requirements, participants) =>
  requirements.filter((job) => !present(participants).includes(job));

export const ratio = ({ requirements, participants, saga }) => {
  const reached = total(participants) / saga.power;
  return missing(requirements, participants).length ? Math.min(reached, 0.99) : reached;
};

export const success = (context) => context.participants.length > 0 && ratio(context) >= 1;
