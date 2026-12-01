// Crop catalogue for Emberleaf Seasons: six original terrace crops.
export const CROPS = {
  sunradish: {
    id: "sunradish", name: "Sunradish", growDays: 2, seedPrice: 3, sellPrice: 8,
    favourites: ["Spring"], regrowDays: 0, blurb: "Fast red bulb, spring sweetheart.",
    leaf: "#3f9e4d", accent: "#d83a34",
  },
  berryvine: {
    id: "berryvine", name: "Berryvine", growDays: 3, seedPrice: 5, sellPrice: 14,
    favourites: ["Summer"], regrowDays: 2, blurb: "Purple berries, keeps giving.",
    leaf: "#2e7d46", accent: "#7b3fa0",
  },
  ambermaize: {
    id: "ambermaize", name: "Amber Maize", growDays: 4, seedPrice: 6, sellPrice: 18,
    favourites: ["Summer"], regrowDays: 0, blurb: "Tall stalk, golden cob.",
    leaf: "#5da83c", accent: "#f2b63c",
  },
  moonmelon: {
    id: "moonmelon", name: "Moonmelon", growDays: 6, seedPrice: 10, sellPrice: 34,
    favourites: ["Autumn"], regrowDays: 0, blurb: "Slow vine, one pale giant.",
    leaf: "#4c8a52", accent: "#e8e4c8",
  },
  emberpepper: {
    id: "emberpepper", name: "Ember Pepper", growDays: 4, seedPrice: 7, sellPrice: 22,
    favourites: ["Summer", "Autumn"], regrowDays: 0, blurb: "Bush of ember-red pods.",
    leaf: "#357a3e", accent: "#e2483d",
  },
  frostpea: {
    id: "frostpea", name: "Frost Pea", growDays: 3, seedPrice: 5, sellPrice: 16,
    favourites: ["Winter"], regrowDays: 0, blurb: "White pods that love the cold.",
    leaf: "#6fae8a", accent: "#f4f6ee",
  },
};

export const CROP_IDS = Object.keys(CROPS);

export function cropById(id) {
  return CROPS[id];
}

// Growth stage from accumulated progress: 0 seed, 1 sprout, 2 leafy, 3 mature.
export function stageForProgress(crop, progress) {
  if (progress >= crop.growDays) return 3;
  if (progress >= crop.growDays * 0.45) return 2;
  if (progress > 0) return 1;
  return 0;
}

export function isFavouriteSeason(crop, seasonName) {
  return crop.favourites.includes(seasonName);
}

const OPPOSITE = { Spring: "Autumn", Autumn: "Spring", Summer: "Winter", Winter: "Summer" };

export function isOppositeSeason(crop, seasonName) {
  return crop.favourites.some((fav) => OPPOSITE[fav] === seasonName);
}

// Daily growth speed for a crop in a given season.
export function growthRateForSeason(crop, seasonName) {
  if (isFavouriteSeason(crop, seasonName)) return 1.5;
  if (isOppositeSeason(crop, seasonName)) return 0.6;
  return 1;
}

// Harvest yield: one base unit, +1 in a favourite season, +1 with compost boost.
export function harvestYieldFor(crop, seasonName, compostBoosted) {
  let units = 1;
  if (isFavouriteSeason(crop, seasonName)) units += 1;
  if (compostBoosted) units += 1;
  return units;
}
