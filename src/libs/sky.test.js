import * as Sky from "@/libs/sky";

const daylight = (date) =>
  Array.from({ length: 288 }, (_, step) => new Date(date.getTime() + step * 3e5)).filter(
    (moment) => !Sky.down(moment, 63.43, 10.4)
  ).length / 12;

describe("sky", () => {
  test("finds the winter solstice of each year", () => {
    expect(Sky.day(Sky.solstice(2026), "Europe/Paris")).toBe("2026-12-21");
    expect(Sky.day(Sky.solstice(2027), "Europe/Paris")).toBe("2027-12-22");
  });

  test("gives Trøndelag its short winter days and long summer days", () => {
    expect(daylight(new Date("2026-12-21T00:00:00+01:00"))).toBeLessThan(5);
    expect(daylight(new Date("2026-06-21T00:00:00+02:00"))).toBeGreaterThan(20);
  });

  test("reads the day in a timezone", () => {
    expect(Sky.day(new Date("2026-12-31T23:30:00Z"), "Europe/Paris")).toBe("2027-01-01");
  });
});
