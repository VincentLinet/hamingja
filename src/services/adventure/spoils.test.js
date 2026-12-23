import { jest } from "@jest/globals";

const Sagas = { one: jest.fn() };
const Events = { loot: jest.fn(), one: jest.fn() };
const Participants = { list: jest.fn() };
const Searches = { mark: jest.fn() };
const Pieces = { claim: jest.fn(), give: jest.fn(), one: jest.fn(), wrap: jest.fn() };
const Inventory = { feasting: jest.fn(), wear: jest.fn() };

jest.unstable_mockModule("@/models/adventure/saga", () => Sagas);
jest.unstable_mockModule("@/models/adventure/event", () => Events);
jest.unstable_mockModule("@/models/adventure/participant", () => Participants);
jest.unstable_mockModule("@/models/adventure/search", () => Searches);
jest.unstable_mockModule("@/models/user/inventory", () => Pieces);
jest.unstable_mockModule("@/services/user/inventory", () => Inventory);

const Spoils = await import("@/services/adventure/spoils");
const { default: Frame } = await import("@/messages/adventure/english/frame");

const click = (action, id) => ({ customId: `adventure:${action}:${id}:english`, user: { id: "7" }, reply: jest.fn() });

const labels = (reply) =>
  reply.mock.calls[0][0].components.map((row) => row.components.map(({ data }) => data.custom_id.split(":")[1]));

beforeEach(() => {
  jest.clearAllMocks();
  Sagas.one.mockResolvedValue({ id: 5, event: 1620, status: "success" });
  Events.one.mockResolvedValue({ id: 1620, automatic: 0, payout: "time" });
  Participants.list.mockResolvedValue([{ user: "7", present: 0, stayed: 0 }]);
  Searches.mark.mockResolvedValue(true);
  Events.loot.mockResolvedValue([{ id: 74, title: "Bark Mask", rarity: "common", chance: "1" }]);
  Pieces.give.mockResolvedValue(30);
  Pieces.claim.mockResolvedValue(true);
  Inventory.feasting.mockResolvedValue(false);
});

describe("search", () => {
  test("turns away who was not in the company, and searches nothing", async () => {
    Participants.list.mockResolvedValue([{ user: "8" }]);
    const interaction = click("search", 5);
    await Spoils.search(interaction);
    expect(interaction.reply.mock.calls[0][0].content).toBe(Frame.spoils.outsider);
    expect(Searches.mark).not.toHaveBeenCalled();
  });

  test("turns away who left before the end when only those there at the end are rewarded", async () => {
    Events.one.mockResolvedValue({ id: 1620, automatic: 0, payout: "end" });
    const interaction = click("search", 5);
    await Spoils.search(interaction);
    expect(interaction.reply.mock.calls[0][0].content).toBe(Frame.spoils.outsider);

    Participants.list.mockResolvedValue([{ user: "7", present: 0, stayed: 1 }]);
    const stayed = click("search", 5);
    expect(await Spoils.search(stayed)).toBe(true);
  });

  test("lets each companion search once", async () => {
    Searches.mark.mockResolvedValue(false);
    const interaction = click("search", 5);
    await Spoils.search(interaction);
    expect(Frame.spoils.searched).toContain(interaction.reply.mock.calls[0][0].content);
    expect(Pieces.give).not.toHaveBeenCalled();
  });

  test("puts what is found in the searcher's pack, with Equip, and Pack only during the feast", async () => {
    const interaction = click("search", 5);
    expect(await Spoils.search(interaction)).toBe(true);
    expect(Pieces.give).toHaveBeenCalledWith("7", 74, "5");
    expect(labels(interaction.reply)).toEqual([["wear"]]);

    Inventory.feasting.mockResolvedValue(true);
    const feasting = click("search", 5);
    await Spoils.search(feasting);
    expect(labels(feasting.reply)).toEqual([["wear", "wrap"]]);
  });

  test("gives a legendary piece only while nobody holds it", async () => {
    Events.loot.mockResolvedValue([{ id: 88, title: "The Coat of Stolen Embers", rarity: "legendary", chance: "1" }]);
    Pieces.claim.mockResolvedValue(false);
    const interaction = click("search", 5);
    await Spoils.search(interaction);
    expect(Pieces.give).not.toHaveBeenCalled();
    expect(Frame.spoils.nothing).toContain(interaction.reply.mock.calls[0][0].content);
  });

  test("finds nothing on an open or failed saga", async () => {
    Sagas.one.mockResolvedValue({ id: 5, event: 1620, status: "failure" });
    const interaction = click("search", 5);
    await Spoils.search(interaction);
    expect(interaction.reply.mock.calls[0][0].content).toBe(Frame.spoils.unsettled);
  });
});

describe("wrap", () => {
  test("only packs during the feast and Yule Day", async () => {
    const interaction = click("wrap", 30);
    await Spoils.wrap(interaction);
    expect(interaction.reply.mock.calls[0][0].content).toBe(Frame.spoils.unpackable);
    expect(Pieces.wrap).not.toHaveBeenCalled();
  });
});
