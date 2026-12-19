import { jest } from "@jest/globals";

const Things = {
  walling: jest.fn(),
  enclose: jest.fn(),
  fortify: jest.fn(),
  release: jest.fn(),
  pay: jest.fn(),
  cost: jest.fn()
};

jest.unstable_mockModule("@/models/thing", () => Things);
jest.unstable_mockModule("config", () => ({
  default: {
    thing: { wall: 112 },
    adventure: { major: { share: 240 }, wall: { strength: 20 } }
  }
}));

const Wall = await import("@/services/adventure/wall");

const LAND = 300 * 20;
const progress = (lands) => lands * LAND * 240;
const stock = (wood) => Things.cost.mockResolvedValue([{ title: "Wood", quantity: 300, stock: wood }]);

beforeEach(() => {
  jest.clearAllMocks();
  stock(10_000);
});

describe("wall trial", () => {
  test("is the Wall's major only", () => {
    expect(Wall.trial({ building: 112, automatic: 0 })).toBe(true);
    expect(Wall.trial({ building: 112, automatic: 1 })).toBe(false);
    expect(Wall.trial({ building: 101, automatic: 0 })).toBe(false);
  });

  test("marks the planned lands and asks their work", async () => {
    Things.walling.mockResolvedValueOnce([]).mockResolvedValueOnce([1, 2, 147]);
    expect(await Wall.open()).toBe(3 * LAND);
    expect(Things.enclose).toHaveBeenCalled();
  });

  test("walls each land as soon as its wood is in, in order", async () => {
    const saga = { power: 3 * LAND };
    Things.walling.mockResolvedValue([1, 2, 147]);
    expect(await Wall.raise(saga, progress(1.5))).toBe(false);
    expect(Things.fortify.mock.calls).toEqual([[1]]);
    expect(Things.pay).toHaveBeenCalledTimes(1);

    jest.clearAllMocks();
    Things.walling.mockResolvedValue([2, 147]);
    expect(await Wall.raise(saga, progress(1.9))).toBe(false);
    expect(Things.fortify).not.toHaveBeenCalled();

    Things.walling.mockResolvedValue([2, 147]);
    expect(await Wall.raise(saga, progress(3))).toBe(true);
    expect(Things.fortify.mock.calls).toEqual([[2], [147]]);
  });

  test("waits for the stores to hold a land's wood", async () => {
    const saga = { power: 3 * LAND };
    Things.walling.mockResolvedValue([1, 2, 147]);
    stock(299);
    expect(await Wall.raise(saga, progress(2))).toBe(false);
    expect(Things.fortify).not.toHaveBeenCalled();
    expect(Things.pay).not.toHaveBeenCalled();

    stock(300);
    Things.pay.mockImplementationOnce(async () => stock(0));
    expect(await Wall.raise(saga, progress(2))).toBe(false);
    expect(Things.fortify.mock.calls).toEqual([[1]]);
  });

  test("succeeds once a single land is walled", async () => {
    Things.walling.mockResolvedValue([1, 2, 147]);
    expect(await Wall.success({ power: 3 * LAND })).toBe(false);
    Things.walling.mockResolvedValue([147]);
    expect(await Wall.success({ power: 3 * LAND })).toBe(true);
  });
});
