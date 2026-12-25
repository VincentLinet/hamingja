export default {
  language: { label: "English", emoji: "🇬🇧" },
  join: "Join the company",
  summoned: "The horn sounds over Eldvangr. A new saga begins.",
  reposted: "The running sagas are told again at the bottom of the story channel.",
  notice: {
    minor: "⚔️ **%title**: a new quest calls the Clan. %link",
    major: "📜 **%title**: a great saga begins, and the whole Clan is called. %link"
  },
  unposted: "No major saga is running.",
  site: "%member's %building",
  missing: "No saga is waiting to be told. Every event is already underway, or none is written in the runes.",
  closed: "The company has already set out. This saga goes on without you.",
  already: "You are already part of the company.",
  leave: "Leave the company",
  left: "You leave the company. The hours you gave still count.",
  away: "You are not in this company.",
  pulled: "You leave **%saga** to answer this call. The hours you gave there still count.",
  bonus: "Your class is favoured here: your strength counts twice.",
  buffed: "A blessing is upon you: your strength rises by %power %.",
  dimmed: "The Bonfire burns at %fire %, and your own strength burns with it. Only your gear keeps its full weight.",
  fed: "What you ate and drank (%items) gives its strength to this quest. It is spent when you leave it.",
  search: "Search the spoils",
  spoils: {
    found: "You search the spoils and find **%item**. It is in your pack.",
    nothing: [
      "You turn over every hide and every broken spear, and find nothing worth keeping.",
      "Ashes, mud and a torn strap. Whatever was worth taking, someone took it before you.",
      "You search until your fingers are numb. Nothing. Hamingja ruffles their feathers in sympathy.",
      "Hamingja mimics you searching the spoils of war, then chirps mirthfully, before flying away."
    ],
    searched: [
      "You have already searched these spoils. Hamingja stands on the pile and will not let you dig twice.",
      "Back again? Hamingja clacks their beak: one search each, that is the custom.",
      "You already took your share of this one. Leave some for the others.",
      "Hamingja tilts their head at you. They remember: you have searched here already.",
      "The pile has nothing left for you. You had your turn."
    ],
    outsider: "You were not part of this company: these spoils are not yours to search.",
    unsettled: "There is nothing to search here.",
    equip: "Equip",
    lost: "That piece is no longer in your pack."
  },
  gift: {
    closed: "Presents are only packed from the feast until 31 December at 20:00.",
    early: "Not yet! Presents are opened from Yule Day on. Hamingja sits on yours, just in case.",
    unknown: "There is no such present in your bag.",
    someone: "someone",
    choice: "🎁 A present from %giver",
    packed: [
      "%giver slips a parcel under the tree for %receiver. What is inside? Hamingja knows, and will not say.",
      "A present for %receiver, wrapped by %giver and tied with red wool. It waits under the tree until Yule Day.",
      "%giver hides something in %receiver's bag, wrapped in birch bark. Hamingja winks at everyone.",
      "Under the tree, a new parcel with %receiver's name on it. %giver whistles innocently."
    ],
    self: "Hamingja looks at you for a long time. A gift is given to someone else.",
    nobody: "Only a member of the Clan can receive a gift.",
    missing: "That piece is not in your pack, or you are wearing it.",
    given: [
      "%giver hands %receiver a gift. The wrapping falls away: **%item**! Hamingja sings a little song about it.",
      "%giver sets a parcel in %receiver's hands. Inside, **%item**. The whole fire cheers.",
      "A gift from %giver to %receiver, torn open at once: **%item**. Hamingja nods, very pleased with everyone.",
      "%receiver unwraps %giver's present by the Bonfire and holds up **%item** for all to see."
    ]
  },
  drop: {
    choice: "%item ×%quantity",
    missing: "That piece is not in your pack, or you are wearing it, or it is packed as a gift.",
    kept: "**%item** is too rare to sit in the stores: it stays with you.",
    dropped: "You leave **%item** ×%quantity in the Clan stores. The whole Clan can use it now."
  },
  fields: {
    level: "Difficulty",
    departure: "Departure",
    end: "Ends",
    progress: "Progress",
    fire: "The Bonfire",
    classes: "Classes",
    company: "Company",
    strength: "Strength",
    loot: "For the Clan",
    found: "Found",
    broken: "Lost gear",
    buff: "Blessing",
    adventure: "Adventure"
  },
  levels: { 6: "Heroic", 7: "Legendary" },
  required: "required",
  favoured: "favoured",
  count: "%count companions",
  strength: "%total / %required",
  adventure: "+%amount adventure for each companion",
  share: "Up to +%amount adventure, by the time each companion gave",
  stayed: "+%amount adventure for each companion still there at the end",
  buff: "+%power % strength for each companion, for %hours h",
  endless: "When it stands",
  nobody: "Nobody answered.",
  item: "%item ×%quantity",
  found: "%member found **%item**",
  broken: {
    battle: {
      weapon: "%member loses **%item**, shattered against an enemy shield.",
      shield: "%member loses **%item**, split by an axe blow.",
      head: "%member loses **%item** to a blow that rang like a bell.",
      body: "%member loses **%item**, torn through by enemy blades.",
      hands: "%member loses **%item** in the crush of the shield wall.",
      legs: "%member loses **%item**, ripped by a spear thrust.",
      feet: "%member loses **%item** in the mud and blood of the field.",
      accessory: "%member loses **%item**, torn away in the fight."
    },
    hunt: {
      weapon: "%member loses **%item**, broken in the beast's charge.",
      shield: "%member loses **%item**, crushed by a boar's tusks.",
      head: "%member loses **%item** to a low branch in the chase.",
      body: "%member loses **%item**, clawed through by the quarry.",
      hands: "%member loses **%item** on thorns and antlers.",
      legs: "%member loses **%item**, ripped on the brambles of the chase.",
      feet: "%member loses **%item** in a bog during the chase.",
      accessory: "%member loses **%item** somewhere in the undergrowth."
    },
    voyage: {
      weapon: "%member loses **%item** overboard in a heavy swell.",
      shield: "%member loses **%item**, torn from the rail by a wave.",
      head: "%member loses **%item** to a gust that sweeps it into the waves.",
      body: "%member loses **%item**, rotted through by salt and rain.",
      hands: "%member loses **%item**, worn through on the oars.",
      legs: "%member loses **%item** on the rough rowing benches.",
      feet: "%member loses **%item** while wading ashore.",
      accessory: "%member loses **%item** to the deep."
    }
  },
  flames: [
    { level: 0, line: "The fire is out. The long night has won." },
    { level: 0.001, line: "Only embers glow. Feed the fire!" },
    { level: 20, line: "The fire burns low. It needs Wood." },
    { level: 50, line: "The fire burns well. Keep it fed." },
    { level: 80, line: "The Bonfire roars against the dark." }
  ],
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
    borrowed: "You take **%item** from the Clan stores and put it on (%slot).",
    returned: "Returned to the Clan stores: %items.",
    restored: "You take off **%item** and return it to the Clan stores.",
    gone: "The Clan stores no longer hold that piece.",
    stores: "Clan stores",
    present: "🎁 A present from %giver, to open with /open from Yule Day on",
    eaten: "You eat **%item**: +%power power at the next quest you join.",
    drunk: "You drink **%item**: +%power power at the next quest you join.",
    full: {
      meal: "You have already eaten **%item**. It counts at the next quest you join.",
      drink: "You already have **%item** in hand. It counts at the next quest you join."
    },
    course: "**%item** is eaten or drunk, not worn: use /eat or /drink.",
    unserved: "That is not on the table.",
    wrapped: "**%item** is still wrapped: open it with /open from Yule Day on.",
    slots: {
      twohand: "Two hands",
      mainhand: "Main hand",
      offhand: "Off hand",
      head: "Head",
      shoulders: "Shoulders",
      chest: "Chest",
      hands: "Hands",
      legs: "Legs",
      feet: "Feet",
      accessory: "Accessories",
      meal: "Meal",
      drink: "Drink"
    }
  },
  stock: {
    title: "The stores of Eldvangr",
    empty: "The stores of Eldvangr are empty. Go and fill them.",
    line: "**%item** · %quantity",
    none: "Nothing of the kind in the stores.",
    sections: { all: "All", gear: "Gear", resources: "Resources" }
  }
};
