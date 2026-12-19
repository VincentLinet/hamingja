const { FESTIVAL, STORY, QUESTS, ENGLISH, FRENCH } = process.env;

export const story = STORY ?? FESTIVAL;

export const quests = QUESTS ?? FESTIVAL;

export const of = ({ automatic }) => (Number(automatic) ? quests : story);

export const roleplay = [
  [ENGLISH ?? FESTIVAL, "english"],
  [FRENCH, "french"]
].filter(([channel]) => channel);
