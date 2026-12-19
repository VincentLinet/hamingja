const TOKEN = /%(!?)([a-zÀ-ÿ]+)/gi;

const plain = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/ð/g, "d")
    .replace(/þ/g, "th")
    .replace(/æ/g, "ae")
    .replace(/[^a-z]/g, "");

const named = (list, name) => list.find(({ title }) => plain(title) === plain(name));

const holds = (ranks, rank, above) => (participant) => {
  const points = Number(participant.points);
  const next = ranks.find(({ experience }) => experience > rank.experience);
  return points >= rank.experience && (above || !next || points < next.experience);
};

const cast = ({ participants, roles, jobs, ranks = [] }, above, name) => {
  const role = !above && named(roles, name);
  if (role) {
    const job = jobs.find(({ id }) => id === role.id);
    return { members: participants.filter(({ job }) => job === role.id), title: job?.title ?? role.title };
  }
  const rank = named(ranks, name);
  if (rank) return { members: participants.filter(holds(ranks, rank, above)), title: rank.title };
  return null;
};

export const fill = (text, context) => {
  const seen = new Map();
  return text?.replace(TOKEN, (token, above, name) => {
    const found = cast(context, !!above, name);
    if (!found) return token;
    const { members, title } = found;
    if (!members.length) return `**${title}**`;
    const key = `${above}${plain(name)}`;
    const index = seen.get(key) ?? 0;
    seen.set(key, index + 1);
    return `<@${members[index % members.length].user}>`;
  });
};
