// Garden state, day tick, economy and seasonal orders for Emberleaf Seasons.
import { CROPS, CROP_IDS, cropById, growthRateForSeason, harvestYieldFor, stageForProgress } from "./crops.js";
import { DAYS_PER_SEASON, moistureDecayForSeason, seasonNameForIndex, weatherForAbsoluteDay } from "./calendar.js";

export const BED_COUNT = 3;
export const PLOTS_PER_BED = 6;
export const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;
export const BED_UNLOCK_COST = 60;
export const BIG_TANK_COST = 50;
export const MAX_COMPOST = 9;
export const WATER_PER_POUR = 50;
export const GROWTH_MOISTURE_MINIMUM = 20;

export const TOOLS = [
  { id: "seed", name: "Seed Pouch", icon: "🌱" },
  { id: "water", name: "Watering Can", icon: "💧" },
  { id: "harvest", name: "Harvest Basket", icon: "🧺" },
  { id: "compost", name: "Compost", icon: "✦" },
];

export function toolName(toolId) {
  const tool = TOOLS.find((t) => t.id === toolId);
  return tool ? tool.name : toolId;
}

function emptyCounts() {
  const counts = {};
  for (const id of CROP_IDS) counts[id] = 0;
  return counts;
}

function freshPlot() {
  return { cropId: null, progress: 0, moisture: 40, compostBoosted: false, popAt: -10 };
}

// Seasonal orders favour crops that love the season, plus one wildcard.
export function buildSeasonOrders(seasonName, year) {
  const favourites = CROP_IDS.filter((id) => CROPS[id].favourites.includes(seasonName));
  const others = CROP_IDS.filter((id) => !CROPS[id].favourites.includes(seasonName));
  const candidates = favourites.concat(others);
  const counts = [3, 2, 3];
  const picks = candidates.slice(0, 3).map((cropId, i) => ({ cropId, count: counts[i] }));
  if (seasonName === "Autumn") picks[0] = { cropId: "moonmelon", count: 3 };
  return picks.map((pick, index) => {
    const crop = cropById(pick.cropId);
    return {
      id: seasonName + "-" + year + "-" + index,
      cropId: pick.cropId,
      count: pick.count,
      reward: crop.sellPrice * pick.count + 10,
      done: false,
    };
  });
}

export function createGardenState() {
  const state = {
    coins: 40,
    totalEarned: 0,
    year: 1,
    seasonIndex: 0,
    dayOfSeason: 1,
    absoluteDay: 1,
    bedThreeUnlocked: false,
    bigTankOwned: false,
    tank: 6,
    compost: 0,
    seedStock: emptyCounts(),
    harvestStock: emptyCounts(),
    selectedTool: "seed",
    selectedSeed: "sunradish",
    cursorPlot: 0,
    plots: Array.from({ length: PLOT_COUNT }, freshPlot),
    orders: [],
    ordersCompleted: 0,
    harvestedCropIds: {},
    gardener: { plot: 0, x: 0, y: 0, action: "idle", actionAt: -10 },
    particles: [],
    floaters: [],
    toast: "",
    toastAt: -10,
    sunsetAt: -10,
    lastDaySummary: "",
    time: 0,
    shotMode: null,
  };
  state.seedStock.sunradish = 6;
  state.seedStock.berryvine = 3;
  state.seedStock.frostpea = 2;
  state.orders = buildSeasonOrders(seasonNameForIndex(0), 1);
  return state;
}

export function currentSeason(state) {
  return seasonNameForIndex(state.seasonIndex);
}

export function currentWeather(state) {
  return weatherForAbsoluteDay(state.absoluteDay);
}

export function tomorrowWeather(state) {
  return weatherForAbsoluteDay(state.absoluteDay + 1);
}

export function tankCapacity(state) {
  return state.bigTankOwned ? 10 : 6;
}

export function isPlotLocked(state, plotIndex) {
  return plotIndex >= PLOTS_PER_BED * 2 && !state.bedThreeUnlocked;
}

export function plotStage(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.cropId) return -1;
  return stageForProgress(cropById(plot.cropId), plot.progress);
}

export function showToast(state, message) {
  state.toast = message;
  state.toastAt = state.time;
}

function spawnFloater(state, plotIndex, text, color) {
  state.floaters.push({ plot: plotIndex, text, color, bornAt: state.time });
}

// Plant the selected seed into an empty plot. Returns a result string.
export function plantSelectedSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (plot.cropId) return "occupied";
  if (state.seedStock[state.selectedSeed] <= 0) return "no-seed";
  state.seedStock[state.selectedSeed] -= 1;
  plot.cropId = state.selectedSeed;
  plot.progress = 0;
  plot.compostBoosted = false;
  plot.popAt = state.time;
  return "planted";
}

// Pour one tank unit of water onto a plot.
export function waterPlot(state, plotIndex) {
  if (state.tank <= 0) return "tank-empty";
  state.tank -= 1;
  const plot = state.plots[plotIndex];
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_POUR);
  return "watered";
}

export function refillTank(state) {
  state.tank = tankCapacity(state);
  return "refilled";
}

// Harvest a mature crop into the harvest inventory.
export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.cropId) return "empty";
  const crop = cropById(plot.cropId);
  if (plot.progress < crop.growDays) return "not-mature";
  const units = harvestYieldFor(crop, currentSeason(state), plot.compostBoosted);
  state.harvestStock[crop.id] += units;
  state.harvestedCropIds[crop.id] = true;
  state.compost = Math.min(MAX_COMPOST, state.compost + 1);
  const coinsValue = units * crop.sellPrice;
  spawnFloater(state, plotIndex, "+" + coinsValue, "#2e7d32");
  plot.compostBoosted = false;
  plot.popAt = state.time;
  if (crop.regrowDays > 0) {
    plot.progress = crop.growDays - crop.regrowDays;
  } else {
    plot.cropId = null;
    plot.progress = 0;
  }
  return "harvested";
}

// Apply one compost star: +1 yield and +1 day of progress right away.
export function applyCompost(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.cropId) return "empty";
  if (state.compost <= 0) return "no-compost";
  if (plot.compostBoosted) return "already-boosted";
  state.compost -= 1;
  plot.compostBoosted = true;
  const crop = cropById(plot.cropId);
  plot.progress = Math.min(crop.growDays, plot.progress + 1);
  plot.popAt = state.time;
  return "boosted";
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedPrice) return "no-coins";
  state.coins -= crop.seedPrice;
  state.seedStock[cropId] += 1;
  return "bought";
}

export function harvestStockValue(state) {
  let total = 0;
  for (const id of CROP_IDS) total += state.harvestStock[id] * CROPS[id].sellPrice;
  return total;
}

export function sellAllHarvest(state) {
  const value = harvestStockValue(state);
  if (value <= 0) return 0;
  for (const id of CROP_IDS) state.harvestStock[id] = 0;
  state.coins += value;
  state.totalEarned += value;
  return value;
}

export function deliverOrder(state, orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order || order.done) return "unavailable";
  if (state.harvestStock[order.cropId] < order.count) return "not-enough";
  state.harvestStock[order.cropId] -= order.count;
  order.done = true;
  state.ordersCompleted += 1;
  state.coins += order.reward;
  state.totalEarned += order.reward;
  return "delivered";
}

export function unlockThirdBed(state) {
  if (state.bedThreeUnlocked) return "already";
  if (state.coins < BED_UNLOCK_COST) return "no-coins";
  state.coins -= BED_UNLOCK_COST;
  state.bedThreeUnlocked = true;
  return "unlocked";
}

export function buyBigTank(state) {
  if (state.bigTankOwned) return "already";
  if (state.coins < BIG_TANK_COST) return "no-coins";
  state.coins -= BIG_TANK_COST;
  state.bigTankOwned = true;
  state.tank = tankCapacity(state);
  return "bought";
}

// End the day: grow watered crops, dry the soil, roll the calendar forward.
export function advanceDay(state) {
  const season = currentSeason(state);
  let grewCount = 0;
  for (const plot of state.plots) {
    if (plot.cropId && plot.moisture >= GROWTH_MOISTURE_MINIMUM) {
      const crop = cropById(plot.cropId);
      const before = plot.progress;
      plot.progress = Math.min(crop.growDays, plot.progress + growthRateForSeason(crop, season));
      if (plot.progress > before) {
        grewCount += 1;
        plot.popAt = state.time;
      }
    }
    plot.moisture = Math.max(0, plot.moisture - moistureDecayForSeason(season));
  }
  state.absoluteDay += 1;
  state.dayOfSeason += 1;
  if (state.dayOfSeason > DAYS_PER_SEASON) {
    state.dayOfSeason = 1;
    state.seasonIndex += 1;
    if (state.seasonIndex > 3) {
      state.seasonIndex = 0;
      state.year += 1;
    }
    state.orders = buildSeasonOrders(currentSeason(state), state.year);
  }
  const weather = currentWeather(state);
  if (weather === "Rainy") {
    for (const plot of state.plots) plot.moisture = Math.min(100, plot.moisture + 35);
  }
  state.sunsetAt = state.time;
  state.lastDaySummary = "Day " + state.dayOfSeason + " · " + weather + " · " + grewCount + (grewCount === 1 ? " crop" : " crops") + " grew";
  showToast(state, state.lastDaySummary);
  return grewCount;
}

// Almanac checklist progress.
export function almanacGoals(state) {
  return [
    { label: "Harvest every crop", done: CROP_IDS.every((id) => state.harvestedCropIds[id]) },
    { label: "Earn 300 coins total", done: state.totalEarned >= 300 },
    { label: "Complete 5 orders", done: state.ordersCompleted >= 5 },
    { label: "Reach Year 2", done: state.year >= 2 },
  ];
}
