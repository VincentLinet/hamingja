const Cast = await import("@/services/adventure/cast");

const roles = [
  { id: "1", title: "Runeblade" },
  { id: "2", title: "Völva" },
  { id: "3", title: "Brimseiðr" }
];
const jobs = [
  { id: "1", title: "Lamerune" },
  { id: "2", title: "Völva" }
];

test("names the first participant of the class", () => {
  const participants = [
    { user: "a", job: "2" },
    { user: "b", job: "1" },
    { user: "c", job: "1" }
  ];
  expect(Cast.fill("%runeblade sets the stone, %volva sings.", { participants, roles, jobs })).toBe(
    "<@b> sets the stone, <@a> sings."
  );
});

test("falls back to the class name in the text's language", () => {
  expect(Cast.fill("%Runeblade laisse tomber la pierre.", { participants: [], roles, jobs })).toBe(
    "**Lamerune** laisse tomber la pierre."
  );
});

test("leaves unknown tokens and empty texts alone", () => {
  expect(Cast.fill("100%done %nobody", { participants: [], roles, jobs })).toBe("100%done %nobody");
  expect(Cast.fill(null, { participants: [], roles, jobs })).toBeFalsy();
});

test("matches Norse letters with or without them", () => {
  const participants = [{ user: "d", job: "3" }];
  expect(Cast.fill("%brimseidr and %Brimseiðr", { participants, roles, jobs })).toBe("<@d> and <@d>");
});

const ranks = [
  { title: "Villager", experience: 0 },
  { title: "Squire", experience: 250 },
  { title: "Guard", experience: 700 },
  { title: "Raid Companion", experience: 1000 },
  { title: "Húskarl", experience: 3500 }
];

const ranked = [
  { user: "e", job: "9", points: 300 },
  { user: "f", job: "9", points: 800 },
  { user: "g", job: "9", points: 4000 },
  { user: "h", job: "9", points: 950 }
];

test("names a participant holding exactly the rank", () => {
  expect(Cast.fill("%guard watches.", { participants: ranked, roles, jobs, ranks })).toBe("<@f> watches.");
});

test("names a participant holding the rank or higher with %!", () => {
  expect(Cast.fill("%!guard and %!guard and %!guard", { participants: ranked, roles, jobs, ranks })).toBe(
    "<@f> and <@g> and <@h>"
  );
});

test("names the next participant at each repeated token, then starts over", () => {
  expect(Cast.fill("%guard and %guard and %guard", { participants: ranked, roles, jobs, ranks })).toBe(
    "<@f> and <@h> and <@f>"
  );
});

test("matches ranks with spaces and accents, and falls back to the rank's title", () => {
  expect(Cast.fill("%raidcompanion, %huskarl, %!huskarl", { participants: [], roles, jobs, ranks })).toBe(
    "**Raid Companion**, **Húskarl**, **Húskarl**"
  );
  expect(Cast.fill("%huskarl!", { participants: ranked, roles, jobs, ranks })).toBe("<@g>!");
});
