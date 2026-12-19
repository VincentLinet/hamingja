import { jest } from "@jest/globals";

const Events = { candidates: jest.fn(), weights: jest.fn(), one: jest.fn(async (id) => ({ id })) };

jest.unstable_mockModule("@/models/adventure/event", () => Events);
jest.unstable_mockModule("config", () => ({
  default: { adventure: { wild: 0.2, shares: { night: 0.35, solstice: 0.6, yule: 0.5 } } }
}));

const Draw = await import("@/services/adventure/draw");

const quest = (id, fields = {}) => ({ id, sent: 0, season: null, sky: null, tags: [1], ...fields });

const draws = async (count, sky) => {
  const picked = [];
  for (let n = 0; n < count; n++) picked.push((await Draw.pick(sky)).id);
  return picked;
};

beforeEach(() => {
  Events.weights.mockResolvedValue([{ id: 1, weight: 10 }]);
});

describe("draw", () => {
  test("never draws night quests by day nor season quests outside the season pool share", async () => {
    Events.candidates.mockResolvedValue([quest(1), quest(2, { sky: "night" }), quest(3, { season: "yule" })]);
    const picked = await draws(200, { night: false, seasons: [] });
    expect(new Set(picked)).toEqual(new Set([1]));
  });

  test("gives night quests about their share at night", async () => {
    Events.candidates.mockResolvedValue([quest(1), quest(2, { sky: "night" })]);
    const picked = await draws(2000, { night: true, seasons: [] });
    const share = picked.filter((id) => id === 2).length / picked.length;
    expect(share).toBeGreaterThan(0.28);
    expect(share).toBeLessThan(0.42);
  });

  test("gives the season's quests their share in season", async () => {
    Events.candidates.mockResolvedValue([quest(1), quest(3, { season: "yule" })]);
    const picked = await draws(2000, { night: false, seasons: ["yule"] });
    const share = picked.filter((id) => id === 3).length / picked.length;
    expect(share).toBeGreaterThan(0.43);
    expect(share).toBeLessThan(0.57);
  });

  test("tries the solstice before yule on the longest night", async () => {
    Events.candidates.mockResolvedValue([quest(1), quest(3, { season: "yule" }), quest(4, { season: "solstice" })]);
    const picked = await draws(2000, { night: false, seasons: ["solstice", "yule"] });
    const share = picked.filter((id) => id === 4).length / picked.length;
    expect(share).toBeGreaterThan(0.53);
    expect(share).toBeLessThan(0.67);
  });

  test("takes the least sent quest of the chosen pool", async () => {
    Events.candidates.mockResolvedValue([quest(1, { sent: 3 }), quest(2, { sent: 1 })]);
    expect(new Set(await draws(50, { night: false, seasons: [] }))).toEqual(new Set([2]));
  });

  test("leaves untagged quests to the wild draw", async () => {
    Events.candidates.mockResolvedValue([quest(1), quest(2, { tags: [] })]);
    const picked = await draws(2000, { night: false, seasons: [] });
    const share = picked.filter((id) => id === 2).length / picked.length;
    expect(share).toBeGreaterThan(0.05);
    expect(share).toBeLessThan(0.16);
  });

  test("draws nothing without candidates", async () => {
    Events.candidates.mockResolvedValue([]);
    expect(await Draw.pick({ night: false, seasons: [] })).toBeUndefined();
  });
});
