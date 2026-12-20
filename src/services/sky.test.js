import * as Sky from "@/services/sky";

const at = (moment) => Sky.of(new Date(moment));

describe("solstice", () => {
  test("begins on its eve at the set hour", () => {
    expect(at("2026-12-20T19:59:00+01:00").seasons).not.toContain("solstice");
    expect(at("2026-12-20T20:00:00+01:00").seasons).toContain("solstice");
    expect(at("2026-12-20T20:00:00+01:00").night).toBe(true);
  });

  test("lasts its hours, night all along", () => {
    expect(at("2026-12-21T12:00:00+01:00").seasons).toContain("solstice");
    expect(at("2026-12-21T12:00:00+01:00").night).toBe(true);
    expect(at("2026-12-22T12:00:00+01:00").night).toBe(true);
    expect(at("2026-12-22T19:59:00+01:00").seasons).toContain("solstice");
    expect(at("2026-12-22T20:00:00+01:00").seasons).not.toContain("solstice");
  });
});
