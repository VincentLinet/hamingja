const { FRENCH, FRANCOPHONE } = process.env;

// FRENCH is the single channel notices are posted to, FRANCOPHONE lists other channels read in French
const CHANNELS = [FRENCH, ...(FRANCOPHONE ?? "").split(",")].map((id) => id.trim()).filter(Boolean);

export const of = (channel) => (CHANNELS.includes(channel) ? "french" : "english");
