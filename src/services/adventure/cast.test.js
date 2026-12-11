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
