export default {
  app: {
    port: 9000
  },
  databases: {
    default: {
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_BASE,
      port: process.env.DB_PORT
    }
  },
  experience: {
    cooldown: 2,
    choice: "1492993796286447686",
    change: 12096e5
  },
  work: {
    hour: 8,
    tick: 6e5,
    growth: 0.1,
    levels: [0, 20, 60, 150, 300]
  },
  land: {
    rank: "Thane",
    hall: 101
  },
  sky: {
    latitude: 63.43,
    longitude: 10.4,
    timezone: "Europe/Paris",
    solstice: { eve: 20, hours: 48 },
    seasons: {
      yule: { from: "12-06", to: "12-25" }
    }
  },
  thing: {
    duration: 864e5,
    wall: 112,
    bridge: 115
  },
  adventure: {
    wild: 0.2,
    shares: { night: 0.35, solstice: 0.6, yule: 0.5 },
    wall: {
      tag: "defense",
      power: 30,
      full: 10,
      duration: 1728e5,
      strength: 200,
      gathering: { tag: "woodcutting", weight: 50 },
      order: [1, 2, 147, 152, 3, 148, 149, 7, 11, 153]
    },
    wear: { kinds: ["battle", "hunt", "voyage"], success: 0.05, failure: 0.1 },
    feast: { events: [1620, 1621], gift: 1621, until: "2026-12-31T20:00:00+01:00" },
    fire: {
      event: 1601,
      wood: 1,
      decay: 1,
      every: 6e5,
      gain: 5,
      strike: 5,
      tag: "defense",
      most: 20,
      picture:
        "https://images.unsplash.com/photo-1517594422361-5eeb8ae275a9?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
    },
    major: { hour: 20, duration: 864e5, tick: 6e5, share: 240, crowd: 2, build: 6048e5, personal: 288e5 },
    workshop: 13,
    threshold: 400,
    spread: 0.25,
    duration: 6e5,
    consolation: 0.25,
    variance: 0.2,
    levels: [
      { power: 300, adventure: 10 },
      { power: 1_000, adventure: 25 },
      { power: 3_000, adventure: 50 },
      { power: 10_000, adventure: 100 },
      { power: 30_000, adventure: 200 },
      { power: 100_000, adventure: 250 },
      { power: 300_000, adventure: 300 }
    ]
  }
};
