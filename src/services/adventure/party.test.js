import * as Party from "@/services/adventure/party";

const NOW = Date.now() / 1e3;

const minor = (participants, requirements = []) => ({
  event: { automatic: 1 },
  saga: { power: 1000 },
  requirements,
  participants
});

const major = (progress, participants = [{ user: "a", present: 1, presence: 3600 }]) => ({
  event: { automatic: 0 },
  saga: { power: 1000, progress, started: NOW - 7200 },
  requirements: [],
  participants
});

describe("minor quests", () => {
  it("succeed on the company's power", () => {
    expect(
      Party.success(
        minor([
          { power: 600, present: 1 },
          { power: 400, present: 1 }
        ])
      )
    ).toBe(true);
    expect(Party.success(minor([{ power: 900, present: 1 }]))).toBe(false);
  });

  it("stop short while a required class is missing", () => {
    expect(Party.ratio(minor([{ power: 5000, present: 1, job: "a" }], ["b"]))).toBe(0.99);
  });

  it("give everyone the whole reward", () => {
    expect(Party.shares(minor([{ user: "a" }, { user: "b" }]))).toEqual([
      ["a", 1],
      ["b", 1]
    ]);
  });
});

describe("major quests", () => {
  it("succeed once the progress reaches 240 times their power", () => {
    expect(Party.success(major(240_000))).toBe(true);
    expect(Party.success(major(239_999))).toBe(false);
    expect(Party.strength(major(120_000))).toBe(500);
  });

  it("share the reward by the time given", () => {
    const [[, half]] = Party.shares(major(0));
    expect(half).toBeCloseTo(0.5, 2);
  });

  it("count only the companions still present", () => {
    expect(
      Party.present([
        { job: "a", present: 1 },
        { job: "b", present: 0 }
      ])
    ).toEqual(["a"]);
  });
});

describe("major payouts", () => {
  const company = [
    { user: "a", present: 1, stayed: 0, presence: 3600 },
    { user: "b", present: 0, stayed: 1, presence: 1800 },
    { user: "c", present: 0, stayed: 0, presence: 900 }
  ];

  const paying = (payout) => ({ ...major(0, company), event: { automatic: 0, payout } });

  it("share by time by default", () => {
    const shares = Party.shares({ ...major(0, company), event: { automatic: 0 } });
    expect(shares.map(([user]) => user)).toEqual(["a", "b", "c"]);
    expect(shares[2][1]).toBeCloseTo(0.125, 2);
  });

  it("give everyone who took part the whole reward", () => {
    expect(Party.shares(paying("all"))).toEqual([
      ["a", 1],
      ["b", 1],
      ["c", 1]
    ]);
  });

  it("give the whole reward only to those there at the end", () => {
    expect(Party.shares(paying("end"))).toEqual([
      ["a", 1],
      ["b", 1]
    ]);
    expect(Party.rewarded(paying("end")).map(({ user }) => user)).toEqual(["a", "b"]);
    expect(Party.rewarded(paying("time"))).toHaveLength(3);
  });
});
