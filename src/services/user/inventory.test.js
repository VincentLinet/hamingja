import { jest } from "@jest/globals";

const Models = { one: jest.fn(), pack: jest.fn(), unwrap: jest.fn(), list: jest.fn() };
const Sagas = { majors: jest.fn(), opened: jest.fn() };
const User = { create: jest.fn() };
const Locale = { of: () => "english" };

jest.unstable_mockModule("@/models/user/inventory", () => Models);
jest.unstable_mockModule("@/models/adventure/saga", () => Sagas);
jest.unstable_mockModule("@/models/adventure/stock", () => ({}));
jest.unstable_mockModule("@/services/user", () => User);
jest.unstable_mockModule("@/services/locale", () => Locale);

const { default: config } = await import("config");
const Inventory = await import("@/services/user/inventory");
const { default: Frame } = await import("@/messages/adventure/english/frame");

const { feast } = config.adventure;

const command = (values, receiver = { id: "8", bot: false }) => ({
  user: { id: "7" },
  channelId: "1",
  options: { getUser: () => receiver, getInteger: (name) => values[name] },
  reply: jest.fn()
});

const answer = (interaction) => interaction.reply.mock.calls[0][0];

beforeEach(() => {
  jest.clearAllMocks();
  Sagas.majors.mockResolvedValue([{ event: String(feast.events[0]) }]);
  Sagas.opened.mockResolvedValue(null);
  Models.one.mockResolvedValue({ id: "30", title: "Smoked Salmon", packed: "0" });
  Models.pack.mockResolvedValue(true);
  Models.unwrap.mockResolvedValue(true);
});

describe("gift", () => {
  test("packs the piece into the receiver's bag without naming it", async () => {
    const interaction = command({ item: 30 });
    await Inventory.gift(interaction);
    expect(Models.pack).toHaveBeenCalledWith("30", "7", "8");
    expect(answer(interaction).content).not.toContain("Smoked Salmon");
    expect(answer(interaction).allowedMentions).toEqual({ users: ["8"] });
  });

  test("packs nothing outside the feast and Yule Day", async () => {
    Sagas.majors.mockResolvedValue([]);
    const interaction = command({ item: 30 });
    await Inventory.gift(interaction);
    expect(answer(interaction).content).toBe(Frame.gift.closed);
    expect(Models.pack).not.toHaveBeenCalled();
  });

  test("still packs after Yule Day until the end of the gifting", async () => {
    Sagas.majors.mockResolvedValue([]);
    Sagas.opened.mockResolvedValue(new Date());
    jest.spyOn(Date, "now").mockReturnValue(Date.parse(feast.until) - 1);
    const interaction = command({ item: 30 });
    await Inventory.gift(interaction);
    expect(Models.pack).toHaveBeenCalledWith("30", "7", "8");
    Date.now.mockRestore();
  });

  test("packs nothing once the gifting is over", async () => {
    Sagas.majors.mockResolvedValue([]);
    Sagas.opened.mockResolvedValue(new Date());
    jest.spyOn(Date, "now").mockReturnValue(Date.parse(feast.until));
    const interaction = command({ item: 30 });
    await Inventory.gift(interaction);
    expect(answer(interaction).content).toBe(Frame.gift.closed);
    Date.now.mockRestore();
  });
});

describe("open", () => {
  test("keeps presents wrapped before Yule Day", async () => {
    const interaction = command({ present: 30 });
    await Inventory.open(interaction);
    expect(answer(interaction).content).toBe(Frame.gift.early);
    expect(Models.unwrap).not.toHaveBeenCalled();
  });

  test("reveals the present and its giver from Yule Day on", async () => {
    Sagas.opened.mockResolvedValue(new Date());
    Models.one.mockResolvedValue({ id: "30", title: "Smoked Salmon", packed: "9" });
    const interaction = command({ present: 30 });
    await Inventory.open(interaction);
    expect(Models.unwrap).toHaveBeenCalledWith("30", "7");
    expect(answer(interaction).content).toContain("Smoked Salmon");
    expect(answer(interaction).content).toContain("<@9>");
  });

  test("opens only a wrapped piece", async () => {
    Sagas.opened.mockResolvedValue(new Date());
    const interaction = command({ present: 30 });
    await Inventory.open(interaction);
    expect(answer(interaction).content).toBe(Frame.gift.unknown);
  });
});
