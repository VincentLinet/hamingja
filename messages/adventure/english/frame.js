export default {
  language: { label: "English", emoji: "🇬🇧" },
  join: "Join the company",
  summoned: "The horn sounds over Eldvangr. A new saga begins.",
  missing: "No saga is waiting to be told. Every event is already underway, or none is written in the runes.",
  closed: "The company has already set out. This saga goes on without you.",
  already: "You are already part of the company.",
  leave: "Leave the company",
  left: "You leave the company. The hours you gave still count.",
  away: "You are not in this company.",
  pulled: "You leave **%saga** to answer this call. The hours you gave there still count.",
  bonus: "Your class is favoured here: your strength counts twice.",
  fields: {
    level: "Difficulty",
    departure: "Departure",
    classes: "Classes",
    company: "Company",
    strength: "Strength",
    loot: "For the Clan",
    adventure: "Adventure"
  },
  levels: { 6: "Heroic", 7: "Legendary" },
  required: "required",
  favoured: "favoured",
  count: "%count companions",
  strength: "%total / %required",
  adventure: "+%amount adventure for each companion",
  nobody: "Nobody answered.",
  item: "%item ×%quantity",
  gauge: [
    { ratio: 0, line: "Only a handful of hands for the task." },
    { ratio: 0.25, line: "The company grows, but the task is larger still." },
    { ratio: 0.6, line: "Many hands have gathered. Almost enough." },
    { ratio: 1, line: "The company feels ready." }
  ],
  inventory: {
    title: "The gear of %member",
    worn: "Worn",
    pack: "Pack",
    empty: "Your pack is empty. Adventures will fill it.",
    bare: "nothing",
    piece: "%item (+%power)",
    line: "**%item** ×%quantity · %power power",
    footer: "Your worn gear adds %power power",
    equipped: "You put on **%item** (%slot).",
    removed: "You set aside %items.",
    unequipped: "You take off **%item** and put it back in your pack.",
    already: "You already wear **%item**.",
    unwearable: "**%item** cannot be worn.",
    missing: "That item is not in your pack.",
    slots: {
      twohand: "Two hands",
      mainhand: "Main hand",
      offhand: "Off hand",
      head: "Head",
      shoulders: "Shoulders",
      chest: "Chest",
      hands: "Hands",
      legs: "Legs",
      accessory: "Accessories"
    }
  },
  stock: {
    title: "The stores of Eldvangr",
    empty: "The stores of Eldvangr are empty. Go and fill them.",
    line: "**%item** · %quantity"
  }
};
