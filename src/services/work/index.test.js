import { jest } from "@jest/globals";

const Works = {
  recipes: jest.fn(),
  inputs: jest.fn(),
  bonuses: jest.fn(),
  current: jest.fn(),
  start: jest.fn(),
  one: jest.fn(),
  finish: jest.fn(),
  pending: jest.fn(),
  train: jest.fn(),
  titles: jest.fn(),
  crafts: jest.fn()
};
const Stock = { burn: jest.fn(), add: jest.fn() };
const Pieces = { claim: jest.fn(), give: jest.fn() };
const Notice = { roleplay: jest.fn() };
const Site = { load: jest.fn() };

jest.unstable_mockModule("@/models/work", () => Works);
jest.unstable_mockModule("@/models/adventure/stock", () => Stock);
jest.unstable_mockModule("@/models/user/inventory", () => Pieces);
jest.unstable_mockModule("@/models/land", () => ({ standing: jest.fn() }));
jest.unstable_mockModule("@/services/locale", () => ({ of: () => "english" }));
jest.unstable_mockModule("@/services/adventure/notice", () => Notice);
jest.unstable_mockModule("@/services/adventure/site", () => Site);

const Work = await import("@/services/work");

const SWORD = { recipe: 15, site: 9, craft: "forging", level: 1, hours: 4, quantity: 1, item: 5, title: "Iron Sword" };

const interaction = (work) => ({
  user: { id: "7" },
  channelId: "1",
  client: {},
  options: { getString: () => work },
  reply: jest.fn()
});

const settle = async () => {
  await jest.runAllTimersAsync();
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  Works.current.mockResolvedValue(undefined);
  Works.recipes.mockResolvedValue([{ ...SWORD, points: 0 }]);
  Works.inputs.mockResolvedValue([
    { item: 32, quantity: 3 },
    { item: 1, quantity: 1 }
  ]);
  Works.titles.mockResolvedValue(
    new Map([
      [5, "Iron Sword"],
      [32, "Iron"],
      [1, "Wood"],
      [84, "Brand-Spear"],
      [68, "Spear of the Einherjar"]
    ])
  );
  Works.start.mockResolvedValue(40);
  Works.crafts.mockResolvedValue(new Map([["forging", { emoji: "⚒️", title: "Forging", verb: "forged" }]]));
  Works.finish.mockResolvedValue(true);
  Site.load.mockResolvedValue({ shown: "Jenny's Forge" });
  Notice.roleplay.mockImplementation(async (client, line) => line("english"));
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("levels follow the thresholds", () => {
  expect([0, 19, 20, 59, 60, 150, 299, 300, 900].map(Work.level)).toEqual([1, 1, 2, 2, 3, 4, 4, 5, 5]);
});

test("skill brings more", () => {
  expect(Work.yielded(3, 0)).toBe(3);
  expect(Work.yielded(10, 60)).toBe(12);
  Math.random.mockReturnValue(0.1);
  expect(Work.yielded(3, 20)).toBe(4);
});

test("a work takes its inputs and is scheduled", async () => {
  Stock.burn.mockResolvedValue(true);
  const asked = interaction("9:15");
  await Work.start(asked);
  expect(Stock.burn).toHaveBeenCalledWith(32, 3);
  expect(Stock.burn).toHaveBeenCalledWith(1, 1);
  expect(Works.start).toHaveBeenCalledWith("7", 9, 15, 5, 4);
  expect(asked.reply.mock.calls[0][0].content).toContain("1 × Iron Sword");
  expect(asked.reply.mock.calls[0][0].content).toContain("3 × Iron, 1 × Wood");
});

test("short stores give back what was taken", async () => {
  Stock.burn.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
  const asked = interaction("9:15");
  await Work.start(asked);
  expect(Stock.add).toHaveBeenCalledWith([[32, 3]]);
  expect(Works.start).not.toHaveBeenCalled();
});

test("a work out of reach is refused", async () => {
  Works.recipes.mockResolvedValue([{ ...SWORD, level: 5, points: 0 }]);
  const asked = interaction("9:15");
  await Work.start(asked);
  expect(Stock.burn).not.toHaveBeenCalled();
  expect(asked.reply.mock.calls[0][0].content).toContain("not open to you");
});

test("a finished work fills the stores and trains the craft", async () => {
  Works.pending.mockResolvedValue([{ id: 40, remaining: 10 }]);
  Works.one.mockResolvedValue({
    id: 40,
    user: "7",
    site: 9,
    recipe: 15,
    item: 5,
    craft: "forging",
    quantity: 2,
    hours: 6,
    points: 0
  });
  Works.bonuses.mockResolvedValue([]);
  await Work.resume({});
  await settle();
  expect(Works.finish).toHaveBeenCalledWith(40, 2, null);
  expect(Stock.add).toHaveBeenCalledWith([[5, 2]]);
  expect(Works.train).toHaveBeenCalledWith("7", "forging", 2);
  expect(await Notice.roleplay.mock.results[0].value).toBe(
    "⚒️ <@7> forged **2 × Iron Sword** at **Jenny's Forge**, for the Clan stores."
  );
});

const MASTER = {
  id: 40,
  user: "7",
  site: 9,
  recipe: 15,
  item: 5,
  craft: "forging",
  quantity: 2,
  hours: 4,
  points: 300
};

const SPEAR = { item: 68, level: 5, chance: 0.003, rarity: "legendary" };

test("a finer piece replaces one piece of the work", async () => {
  Math.random.mockReturnValue(0);
  Works.pending.mockResolvedValue([{ id: 40, remaining: 0 }]);
  Works.one.mockResolvedValue(MASTER);
  Works.bonuses.mockResolvedValue([SPEAR, { item: 84, level: 3, chance: 0.15, rarity: "common" }]);
  Pieces.claim.mockResolvedValue(false);
  await Work.resume({});
  await settle();
  expect(Works.finish).toHaveBeenCalledWith(40, 2, 84);
  expect(Stock.add).toHaveBeenCalledWith([
    [5, 2],
    [84, 1]
  ]);
  expect(Pieces.give).not.toHaveBeenCalled();
});

test("a legendary goes to the maker's pack while nobody holds it", async () => {
  Math.random.mockReturnValue(0);
  Works.pending.mockResolvedValue([{ id: 40, remaining: 0 }]);
  Works.one.mockResolvedValue(MASTER);
  Works.bonuses.mockResolvedValue([SPEAR]);
  Pieces.claim.mockResolvedValue(true);
  await Work.resume({});
  await settle();
  expect(Pieces.give).toHaveBeenCalledWith("7", 68, null);
  expect(Stock.add).toHaveBeenCalledWith([[5, 2]]);
  expect(await Notice.roleplay.mock.results[0].value).toContain("Spear of the Einherjar");
});
