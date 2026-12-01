// Season calendar and seeded daily weather for Emberleaf Seasons.
export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
export const DAYS_PER_SEASON = 14;

export const SEASON_ICONS = { Spring: "❀", Summer: "☀", Autumn: "🍂", Winter: "❄" };
export const WEATHER_ICONS = { Sunny: "☀", Cloudy: "☁", Rainy: "🌧" };

// Small deterministic PRNG so weather and shot states are reproducible.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Weather for an absolute day number (1-based across years).
export function weatherForAbsoluteDay(absoluteDay) {
  const rand = seededRandom(absoluteDay * 2654435761 + 97);
  const roll = rand();
  if (roll < 0.42) return "Sunny";
  if (roll < 0.74) return "Cloudy";
  return "Rainy";
}

export function seasonNameForIndex(seasonIndex) {
  return SEASONS[((seasonIndex % 4) + 4) % 4];
}

// Daily soil-moisture decay depends on the season.
export function moistureDecayForSeason(seasonName) {
  if (seasonName === "Summer") return 35;
  if (seasonName === "Winter") return 15;
  return 25;
}

// Per-season palette used by the garden renderer and HUD accents.
export function paletteForSeason(seasonName) {
  switch (seasonName) {
    case "Spring":
      return { skyTop: "#aee3f5", skyBottom: "#eaf7d8", hill: "#9ed08a", hillFar: "#c4e6a8", grass: "#7cc46a", fence: "#a9743f", sun: "#ffd94d", accent: "#e86fa0", bedEdge: "#8a5a33" };
    case "Summer":
      return { skyTop: "#5fc3f2", skyBottom: "#d8f4c8", hill: "#6fbf5e", hillFar: "#a4dc8a", grass: "#54b84a", fence: "#96622f", sun: "#ffcf2e", accent: "#ff8c42", bedEdge: "#7c4f28" };
    case "Autumn":
      return { skyTop: "#f7c98b", skyBottom: "#fdeeda", hill: "#d99a4e", hillFar: "#ecc084", grass: "#c98f45", fence: "#8a5a33", sun: "#ffb84d", accent: "#d95f2e", bedEdge: "#6f4525" };
    default:
      return { skyTop: "#c9d8e8", skyBottom: "#f2f6fa", hill: "#dfe9f2", hillFar: "#eef3f8", grass: "#cfdde8", fence: "#7d6248", sun: "#ffe9a8", accent: "#7fb3d9", bedEdge: "#5f4630" };
  }
}
