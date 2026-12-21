import { jest } from "@jest/globals";

const Inventory = { bestow: jest.fn() };

jest.unstable_mockModule("@/models/user/inventory", () => Inventory);

process.env.MASTERS = "100,101";

const Master = await import("@/services/user/master");

const member = (id, roles) => ({ id, roles: { cache: new Map(roles.map((role) => [role, {}])) } });

beforeEach(() => {
  jest.clearAllMocks();
  Inventory.bestow.mockResolvedValue(true);
});

describe("honour", () => {
  test("gives the quill to a member who just received a Master role", async () => {
    await Master.honour(member("7", ["1"]), member("7", ["1", "101"]));
    expect(Inventory.bestow).toHaveBeenCalledWith("7", "Hamingja's Feather Quill");
  });

  test("gives nothing when the member already held the role", async () => {
    await Master.honour(member("7", ["100"]), member("7", ["100", "2"]));
    expect(Inventory.bestow).not.toHaveBeenCalled();
  });

  test("gives nothing for another role", async () => {
    await Master.honour(member("7", []), member("7", ["2"]));
    expect(Inventory.bestow).not.toHaveBeenCalled();
  });
});
