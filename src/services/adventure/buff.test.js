import { jest } from "@jest/globals";

const Events = { tagged: jest.fn() };
const Things = { counts: jest.fn() };

jest.unstable_mockModule("@/models/adventure/event", () => Events);
jest.unstable_mockModule("@/models/thing", () => Things);
jest.unstable_mockModule("@/models/adventure/buff", () => ({}));
jest.unstable_mockModule("config", () => ({
  default: { adventure: { wall: { tag: "defense", power: 30, full: 10 } } }
}));

const Buff = await import("@/services/adventure/buff");

describe("ward", () => {
  test("lowers a defense quest by the share of occupied lands inside the wall", async () => {
    Events.tagged.mockResolvedValue(true);
    Things.counts.mockResolvedValue({ walled: 12, sheltered: 5, occupied: 10 });
    expect(await Buff.ward(1)).toBe(15);
  });

  test("weakens a zone of fewer than ten lands more and more", async () => {
    Events.tagged.mockResolvedValue(true);
    Things.counts.mockResolvedValue({ walled: 5, sheltered: 4, occupied: 4 });
    expect(await Buff.ward(1)).toBe(7.5);

    Things.counts.mockResolvedValue({ walled: 1, sheltered: 1, occupied: 1 });
    expect(await Buff.ward(1)).toBeCloseTo(0.3);
  });

  test("leaves other quests and a village without a wall alone", async () => {
    Events.tagged.mockResolvedValue(false);
    Things.counts.mockResolvedValue({ walled: 10, sheltered: 10, occupied: 10 });
    expect(await Buff.ward(1)).toBe(0);

    Events.tagged.mockResolvedValue(true);
    Things.counts.mockResolvedValue({ walled: 0, sheltered: 0, occupied: 3 });
    expect(await Buff.ward(1)).toBe(0);
  });
});
