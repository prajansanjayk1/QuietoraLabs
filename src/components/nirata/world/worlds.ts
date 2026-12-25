/**
 * The worlds of the app, in the words of the site. `at` is the moment
 * of the round its picture shows, and `side` the part of it to keep on a tall screen. */
export const WORLDS = {
  cosmic: {
    name: "Cosmic Focus",
    line: "A ringed planet turns from night to day.",
    at: 0.6,
    side: "82%",
  },
  ocean: { name: "Deep Ocean", line: "Jellyfish in a slow current.", at: 0.6, side: "18%" },
  mountain: {
    name: "Mountain Retreat",
    line: "Morning turns to evening over the ridges.",
    at: 0.86,
    side: "50%",
    variants: ["Clear", "Rain", "Snow"],
  },
  study: {
    name: "Rainy Study Room",
    line: "Rain on the window, a warm lamp, the city at night.",
    at: 0.5,
    side: "84%",
  },
  zen: {
    name: "Japanese Zen Garden",
    line: "Koi and lily pads in a sunlit pond.",
    at: 0.4,
    side: "25%",
  },
  forest: {
    name: "Nirata Forest",
    line: "A tree that grows while you work.",
    at: 0.7,
    side: "20%",
    variants: ["Spring", "Summer", "Autumn", "Winter"],
  },
  cyber: { name: "Cyber Focus", line: "Neon towers and moving data.", at: 0.6, side: "50%" },
  flow: { name: "Minimal Flow", line: "Soft shapes, almost nothing.", at: 0.5, side: "50%" },
} as const satisfies Record<
  string,
  { name: string; line: string; at: number; side: string; variants?: readonly string[] }
>;

export type WorldId = keyof typeof WORLDS;
export const WORLD_IDS = Object.keys(WORLDS) as WorldId[];

/** The picture a world opens with. Weather and seasons other than the first have their own. */
export const pictureOf = (id: WorldId, variant = 0) =>
  `/assets/world/${id}${variant ? `-v${variant}` : ""}`;
