const TOKEN = /%([a-zÀ-ÿ]+)/gi;

const plain = (text) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/ð/g, "d").replace(/þ/g, "th").replace(/æ/g, "ae");

export const fill = (text, { participants, roles, jobs }) =>
  text?.replace(TOKEN, (token, name) => {
    const role = roles.find(({ title }) => plain(title) === plain(name));
    if (!role) return token;
    const member = participants.find(({ job }) => job === role.id);
    if (member) return `<@${member.user}>`;
    const job = jobs.find(({ id }) => id === role.id);
    return `**${job?.title ?? role.title}**`;
  });
