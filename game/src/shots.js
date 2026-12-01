// Deterministic screenshot states and the scripted autotest sequence.
import { buildSeasonOrders, currentSeason, currentWeather, showToast } from "./garden-state.js";
import { gardenerStandPoint, plotCenter, spawnParticles } from "./render-garden.js";

function setPlot(state, index, cropId, progress, moisture) {
  const plot = state.plots[index];
  plot.cropId = cropId;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.compostBoosted = false;
}

function setCalendar(state, seasonIndex, dayOfSeason) {
  state.seasonIndex = seasonIndex;
  state.dayOfSeason = dayOfSeason;
  state.absoluteDay = seasonIndex * 14 + dayOfSeason;
  state.orders = buildSeasonOrders(currentSeason(state), state.year);
}

function placeGardener(state, plotIndex, action) {
  const point = gardenerStandPoint(plotIndex);
  state.gardener.plot = plotIndex;
  state.gardener.x = point.x;
  state.gardener.y = point.y;
  state.gardener.action = action;
  state.gardener.actionAt = state.time - 0.25;
  state.cursorPlot = plotIndex;
}

// Cover: Summer Day 9, every bed full of mixed stages, gardener mid-watering.
function setupCoverShot(state) {
  setCalendar(state, 1, 9);
  state.bedThreeUnlocked = true;
  state.coins = 128;
  state.tank = 4;
  state.compost = 3;
  state.selectedTool = "water";
  const layout = [
    ["sunradish", 0, 70], ["berryvine", 1.4, 65], ["ambermaize", 2.2, 55],
    ["emberpepper", 4, 60], ["sunradish", 1, 45], ["berryvine", 3, 75],
    ["ambermaize", 4, 80], ["moonmelon", 3.2, 50], ["emberpepper", 2, 38],
    ["berryvine", 0, 85], ["sunradish", 2, 62], ["moonmelon", 6, 70],
    ["frostpea", 1.2, 55], ["ambermaize", 1, 48], ["emberpepper", 4, 66],
    ["sunradish", 0.6, 72], ["berryvine", 2.4, 58], ["moonmelon", 4.4, 44],
  ];
  layout.forEach((entry, i) => setPlot(state, i, entry[0], entry[1], entry[2]));
  state.plots[5].compostBoosted = true;
  state.seedStock = { sunradish: 4, berryvine: 2, ambermaize: 3, moonmelon: 1, emberpepper: 2, frostpea: 2 };
  state.harvestStock = { sunradish: 3, berryvine: 4, ambermaize: 2, moonmelon: 2, emberpepper: 1, frostpea: 0 };
  state.harvestedCropIds = { sunradish: true, berryvine: true, ambermaize: true };
  // Order progress 2/3: first order asks for 3 of its crop, we hold 2.
  state.orders[0] = { id: "cover-order", cropId: "moonmelon", count: 3, reward: 40, done: false };
  placeGardener(state, 7, "water");
  spawnParticles(state, 7, "water");
  showToast(state, "Day 9 · " + currentWeather(state) + " · 5 crops grew");
  state.toastAt = state.time - 0.3;
}

// Planting: Spring Day 3, seed tool active, tilled empties and sprouts.
function setupPlantingShot(state) {
  setCalendar(state, 0, 3);
  state.coins = 52;
  state.tank = 6;
  state.selectedTool = "seed";
  state.selectedSeed = "sunradish";
  setPlot(state, 0, "sunradish", 0, 60);
  setPlot(state, 1, "sunradish", 0.7, 55);
  setPlot(state, 2, "berryvine", 1, 48);
  setPlot(state, 6, "sunradish", 1.3, 66);
  setPlot(state, 7, "frostpea", 0.5, 40);
  for (const i of [3, 4, 5, 8, 9, 10, 11]) state.plots[i].moisture = 52;
  state.seedStock.sunradish = 4;
  state.seedStock.berryvine = 2;
  state.harvestStock.sunradish = 1;
  placeGardener(state, 3, "plant");
  spawnParticles(state, 3, "soil");
  showToast(state, "Day 3 · " + currentWeather(state) + " · 2 crops grew");
  state.toastAt = state.time - 0.3;
}

// Harvest: Autumn Day 11, ripe crops, full basket, order just completed.
function setupHarvestShot(state) {
  setCalendar(state, 2, 11);
  state.bedThreeUnlocked = true;
  state.coins = 214;
  state.tank = 5;
  state.compost = 5;
  state.selectedTool = "harvest";
  const layout = [
    ["moonmelon", 6, 64], ["emberpepper", 4, 58], ["ambermaize", 4, 52],
    ["moonmelon", 4.6, 47], ["berryvine", 3, 69], ["sunradish", 2, 44],
    ["emberpepper", 3.1, 61], ["moonmelon", 6, 73], ["frostpea", 2.2, 50],
    ["ambermaize", 2.8, 57], ["emberpepper", 4, 66], ["moonmelon", 5.2, 59],
    ["sunradish", 1.1, 42], ["berryvine", 3, 71], ["moonmelon", 6, 68],
    ["emberpepper", 2.4, 54], ["ambermaize", 4, 63], ["frostpea", 1.6, 46],
  ];
  layout.forEach((entry, i) => setPlot(state, i, entry[0], entry[1], entry[2]));
  state.seedStock = { sunradish: 2, berryvine: 1, ambermaize: 2, moonmelon: 2, emberpepper: 3, frostpea: 4 };
  state.harvestStock = { sunradish: 2, berryvine: 3, ambermaize: 4, moonmelon: 5, emberpepper: 3, frostpea: 1 };
  state.harvestedCropIds = { sunradish: true, berryvine: true, ambermaize: true, moonmelon: true, emberpepper: true };
  state.orders[0].done = true;
  state.ordersCompleted = 2;
  placeGardener(state, 7, "harvest");
  state.floaters.push({ plot: 7, text: "+34", color: "#2e7d32", bornAt: state.time - 0.35 });
  spawnParticles(state, 7, "sparkle");
  showToast(state, "Order complete! +40 coins");
  state.toastAt = state.time - 0.3;
}

// Winter: Winter Day 6, snow palette, Frost Pea ripe under the cold.
function setupWinterShot(state) {
  setCalendar(state, 3, 6);
  state.bedThreeUnlocked = true;
  state.coins = 96;
  state.tank = 6;
  state.compost = 2;
  state.selectedTool = "water";
  const layout = [
    ["frostpea", 3, 58], ["frostpea", 1.8, 52], ["sunradish", 0.8, 44],
    ["frostpea", 3, 63], ["berryvine", 1.2, 39], ["frostpea", 0, 66],
    ["ambermaize", 1.4, 41], ["frostpea", 2.4, 57], ["emberpepper", 1, 36],
    ["frostpea", 3, 61], ["moonmelon", 2.2, 48], ["frostpea", 1.5, 54],
    ["sunradish", 0, 60], ["frostpea", 3, 59], ["berryvine", 2, 43],
    ["frostpea", 2.7, 56], ["ambermaize", 0.6, 38], ["frostpea", 3, 64],
  ];
  layout.forEach((entry, i) => setPlot(state, i, entry[0], entry[1], entry[2]));
  state.seedStock = { sunradish: 3, berryvine: 1, ambermaize: 1, moonmelon: 0, emberpepper: 1, frostpea: 5 };
  state.harvestStock = { sunradish: 1, berryvine: 0, ambermaize: 1, moonmelon: 1, emberpepper: 0, frostpea: 4 };
  state.harvestedCropIds = { sunradish: true, frostpea: true, moonmelon: true };
  placeGardener(state, 9, "water");
  spawnParticles(state, 9, "water");
  showToast(state, "Day 6 · " + currentWeather(state) + " · 3 crops grew");
  state.toastAt = state.time - 0.3;
}

export function applyShotSetup(state, shotName) {
  state.shotMode = shotName;
  state.time = 12;
  if (shotName === "cover") setupCoverShot(state);
  else if (shotName === "planting") setupPlantingShot(state);
  else if (shotName === "harvest") setupHarvestShot(state);
  else if (shotName === "winter") setupWinterShot(state);
}

function dispatchPlotClick(canvas, plotIndex) {
  const rect = canvas.getBoundingClientRect();
  const center = plotCenter(plotIndex);
  const clientX = rect.left + (center.x / canvas.width) * rect.width;
  const clientY = rect.top + (center.y / canvas.height) * rect.height;
  canvas.dispatchEvent(new PointerEvent("pointerdown", { clientX, clientY, bubbles: true }));
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// Scripted end-to-end check through the real input handlers.
export async function runAutotest(state, canvas, hooks) {
  const startCoins = state.coins;
  const log = [];
  try {
    state.selectedTool = "seed";
    state.selectedSeed = "sunradish";
    hooks.onChange();
    dispatchPlotClick(canvas, 0);
    log.push("planted=" + (state.plots[0].cropId === "sunradish"));
    state.selectedTool = "water";
    hooks.onChange();
    dispatchPlotClick(canvas, 0);
    log.push("moisture=" + state.plots[0].moisture);
    document.getElementById("end-day-btn").click();
    await wait(60);
    dispatchPlotClick(canvas, 0);
    document.getElementById("end-day-btn").click();
    await wait(60);
    log.push("progress=" + state.plots[0].progress);
    state.selectedTool = "harvest";
    hooks.onChange();
    dispatchPlotClick(canvas, 0);
    await wait(60);
    const harvested = state.harvestStock.sunradish;
    log.push("harvested=" + harvested);
    document.getElementById("sell-all-btn").click();
    await wait(60);
    log.push("coins " + startCoins + "->" + state.coins);
    const passed = harvested > 0 && state.coins > startCoins && state.plots[0].cropId === null;
    const verdict = passed ? "AUTOTEST PASS" : "AUTOTEST FAIL";
    document.title = verdict + " — Emberleaf Seasons";
    document.getElementById("autotest-result").textContent = verdict + " " + log.join(" ");
  } catch (error) {
    document.title = "AUTOTEST FAIL — Emberleaf Seasons";
    document.getElementById("autotest-result").textContent = "AUTOTEST FAIL error=" + error.message + " " + log.join(" ");
  }
}
