// Mouse and keyboard input: tool application, gardener movement, day end.
import {
  advanceDay, applyCompost, harvestPlot, isPlotLocked, plantSelectedSeed,
  plotStage, refillTank, showToast, unlockThirdBed, waterPlot, PLOTS_PER_BED,
} from "./garden-state.js";
import { gardenerStandPoint, plotIndexAtPoint, pointInWell, spawnParticles } from "./render-garden.js";
import { playDaySound, playErrorSound, playHarvestSound, playPlantSound, playWaterSound } from "./audio.js";

export function moveGardenerToPlot(state, plotIndex, action) {
  state.gardener.plot = plotIndex;
  state.gardener.action = action;
  state.gardener.actionAt = state.time;
}

export function updateGardenerGlide(state, deltaSeconds) {
  const target = gardenerStandPoint(state.gardener.plot);
  const speed = 340;
  const dx = target.x - state.gardener.x;
  const dy = target.y - state.gardener.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 2) {
    const step = Math.min(dist, speed * deltaSeconds);
    state.gardener.x += (dx / dist) * step;
    state.gardener.y += (dy / dist) * step;
  } else {
    state.gardener.x = target.x;
    state.gardener.y = target.y;
  }
}

// Apply the active tool to a plot. Mature crops harvest with any tool.
export function applyToolToPlot(state, plotIndex, hooks) {
  state.cursorPlot = plotIndex;
  if (isPlotLocked(state, plotIndex)) {
    const result = unlockThirdBed(state);
    if (result === "unlocked") {
      showToast(state, "Third bed unlocked!");
      hooks.onCoins();
    } else {
      showToast(state, "Need 60 coins to unlock this bed");
      playErrorSound();
    }
    hooks.onChange();
    return result;
  }
  if (plotStage(state, plotIndex) === 3) {
    moveGardenerToPlot(state, plotIndex, "harvest");
    const result = harvestPlot(state, plotIndex);
    if (result === "harvested") {
      spawnParticles(state, plotIndex, "sparkle");
      playHarvestSound();
    }
    hooks.onChange();
    return result;
  }
  let result = "none";
  if (state.selectedTool === "seed") {
    moveGardenerToPlot(state, plotIndex, "plant");
    result = plantSelectedSeed(state, plotIndex);
    if (result === "planted") { spawnParticles(state, plotIndex, "soil"); playPlantSound(); }
    else if (result === "no-seed") { showToast(state, "No seeds left — buy more"); playErrorSound(); }
  } else if (state.selectedTool === "water") {
    moveGardenerToPlot(state, plotIndex, "water");
    result = waterPlot(state, plotIndex);
    if (result === "watered") { spawnParticles(state, plotIndex, "water"); playWaterSound(); }
    else { showToast(state, "Can is empty — refill at the well"); playErrorSound(); }
  } else if (state.selectedTool === "harvest") {
    moveGardenerToPlot(state, plotIndex, "harvest");
    result = harvestPlot(state, plotIndex);
    if (result === "not-mature") { showToast(state, "Not ripe yet"); playErrorSound(); }
    else if (result === "harvested") { spawnParticles(state, plotIndex, "sparkle"); playHarvestSound(); }
  } else if (state.selectedTool === "compost") {
    moveGardenerToPlot(state, plotIndex, "compost");
    result = applyCompost(state, plotIndex);
    if (result === "boosted") { spawnParticles(state, plotIndex, "star"); playPlantSound(); }
    else if (result === "no-compost") { showToast(state, "No compost yet — harvest to earn it"); playErrorSound(); }
    else if (result === "already-boosted") { showToast(state, "Already boosted"); playErrorSound(); }
  }
  hooks.onChange();
  return result;
}

export function refillAtWell(state, hooks) {
  refillTank(state);
  state.gardener.plot = 5;
  showToast(state, "Watering can refilled");
  playWaterSound();
  hooks.onChange();
}

export function endCurrentDay(state, hooks) {
  advanceDay(state);
  playDaySound();
  hooks.onChange();
}

// Wire canvas pointer and keyboard events to the garden.
export function attachGardenInput(canvas, state, hooks) {
  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    if (pointInWell(x, y)) {
      refillAtWell(state, hooks);
      return;
    }
    const plotIndex = plotIndexAtPoint(x, y);
    if (plotIndex >= 0) applyToolToPlot(state, plotIndex, hooks);
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const toolKeys = { "1": "seed", "2": "water", "3": "harvest", "4": "compost" };
    if (toolKeys[key]) {
      state.selectedTool = toolKeys[key];
      hooks.onChange();
      return;
    }
    let col = state.cursorPlot % PLOTS_PER_BED;
    let row = Math.floor(state.cursorPlot / PLOTS_PER_BED);
    if (key === "arrowleft" || key === "a") col = Math.max(0, col - 1);
    else if (key === "arrowright" || key === "d") col = Math.min(PLOTS_PER_BED - 1, col + 1);
    else if (key === "arrowup" || key === "w") row = Math.max(0, row - 1);
    else if (key === "arrowdown" || key === "s") row = Math.min(2, row + 1);
    else if (key === " " || key === "enter") {
      event.preventDefault();
      applyToolToPlot(state, state.cursorPlot, hooks);
      return;
    } else if (key === "e") {
      endCurrentDay(state, hooks);
      return;
    } else {
      return;
    }
    state.cursorPlot = row * PLOTS_PER_BED + col;
    moveGardenerToPlot(state, state.cursorPlot, "idle");
    hooks.onChange();
  });
}
