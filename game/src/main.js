// Boot, HUD rendering and the frame loop for Emberleaf Seasons.
import { CROPS, CROP_IDS } from "./crops.js";
import {
  almanacGoals, buyBigTank, buySeed, createGardenState, currentSeason, currentWeather,
  deliverOrder, harvestStockValue, sellAllHarvest, showToast, tankCapacity,
  tomorrowWeather, toolName, unlockThirdBed, BED_UNLOCK_COST, BIG_TANK_COST, TOOLS,
} from "./garden-state.js";
import { SEASON_ICONS, WEATHER_ICONS, paletteForSeason } from "./calendar.js";
import { drawGardenScene, gardenerStandPoint } from "./render-garden.js";
import { attachGardenInput, endCurrentDay, refillAtWell, updateGardenerGlide } from "./input-tools.js";
import { applyShotSetup, runAutotest } from "./shots.js";
import { isMuted, playCoinSound, playErrorSound, setMuted } from "./audio.js";

const canvas = document.getElementById("garden-canvas");
const ctx = canvas.getContext("2d");
const state = createGardenState();
const startPoint = gardenerStandPoint(0);
state.gardener.x = startPoint.x;
state.gardener.y = startPoint.y;

const params = new URLSearchParams(window.location.search);
const shotName = params.get("shot");
if (shotName) applyShotSetup(state, shotName);

function el(id) {
  return document.getElementById(id);
}

function renderToolButtons() {
  const wrap = el("tool-buttons");
  wrap.innerHTML = "";
  TOOLS.forEach((tool, index) => {
    const button = document.createElement("button");
    button.className = "tool-btn" + (state.selectedTool === tool.id ? " active" : "");
    button.innerHTML = "<span class='tool-icon'>" + tool.icon + "</span><span>" + tool.name + "</span><span class='tool-key'>" + (index + 1) + "</span>";
    button.addEventListener("click", () => {
      state.selectedTool = tool.id;
      refreshHud();
    });
    wrap.appendChild(button);
  });
  el("in-hand").textContent = "In hand: " + toolName(state.selectedTool);
  el("tank-label").textContent = "Can: " + state.tank + "/" + tankCapacity(state) + " pours";
  el("compost-label").textContent = "Compost: " + state.compost + " ✦";
}

function renderSeedCards() {
  const wrap = el("seed-cards");
  wrap.innerHTML = "";
  for (const id of CROP_IDS) {
    const crop = CROPS[id];
    const card = document.createElement("div");
    card.className = "seed-card" + (state.selectedSeed === id ? " selected" : "");
    const favText = crop.favourites.map((s) => SEASON_ICONS[s] + s).join(" ");
    card.innerHTML =
      "<div class='seed-name'><span class='seed-dot' style='background:" + crop.accent + "'></span>" + crop.name +
      "<button class='buy-btn'>Buy " + crop.seedPrice + "c</button></div>" +
      "<div class='seed-meta'>" + crop.growDays + "d · $" + crop.sellPrice + (crop.regrowDays ? " · regrow" : "") + " · " + favText + " · stock " + state.seedStock[id] + "</div>";
    card.addEventListener("click", () => {
      state.selectedSeed = id;
      state.selectedTool = "seed";
      refreshHud();
    });
    card.querySelector(".buy-btn").addEventListener("click", (event) => {
      event.stopPropagation();
      if (buySeed(state, id) === "bought") playCoinSound();
      else { showToast(state, "Not enough coins"); playErrorSound(); }
      refreshHud();
    });
    wrap.appendChild(card);
  }
}

function renderCalendar() {
  const season = currentSeason(state);
  el("season-name").textContent = SEASON_ICONS[season] + " " + season;
  el("season-name").style.color = paletteForSeason(season).accent;
  el("day-label").textContent = "Day " + state.dayOfSeason + " of 14 · Year " + state.year;
  const strip = el("day-strip");
  strip.innerHTML = "";
  for (let d = 1; d <= 14; d++) {
    const dot = document.createElement("span");
    dot.className = "day-dot" + (d === state.dayOfSeason ? " today" : d < state.dayOfSeason ? " past" : "");
    dot.textContent = d;
    strip.appendChild(dot);
  }
  el("weather-label").textContent = "Today " + WEATHER_ICONS[currentWeather(state)] + " " + currentWeather(state) +
    " · Tomorrow " + WEATHER_ICONS[tomorrowWeather(state)] + " " + tomorrowWeather(state);
}

function renderInventory() {
  const seedRows = CROP_IDS.map((id) => "<div class='inv-row'><span>" + CROPS[id].name + "</span><b>" + state.seedStock[id] + "</b></div>").join("");
  const harvestRows = CROP_IDS.map((id) => "<div class='inv-row'><span>" + CROPS[id].name + "</span><b>" + state.harvestStock[id] + "</b></div>").join("");
  el("seed-inventory").innerHTML = seedRows;
  el("harvest-inventory").innerHTML = harvestRows;
  el("sell-all-btn").textContent = "Sell All · +" + harvestStockValue(state) + " coins";
}

function renderOrders() {
  const wrap = el("order-cards");
  wrap.innerHTML = "";
  for (const order of state.orders) {
    const crop = CROPS[order.cropId];
    const have = Math.min(state.harvestStock[order.cropId], order.count);
    const card = document.createElement("div");
    card.className = "order-card" + (order.done ? " done" : "");
    card.innerHTML =
      "<div class='order-text'>Deliver " + order.count + " " + crop.name + " · +" + order.reward + "c</div>" +
      "<div class='order-row'><span class='order-progress'>Progress " + have + "/" + order.count + (order.done ? " ✓" : "") + "</span></div>";
    const button = document.createElement("button");
    button.className = "deliver-btn";
    button.textContent = order.done ? "Delivered" : "Deliver";
    button.disabled = order.done || state.harvestStock[order.cropId] < order.count;
    button.addEventListener("click", () => {
      if (deliverOrder(state, order.id) === "delivered") {
        showToast(state, "Order complete! +" + order.reward + " coins");
        playCoinSound();
      }
      refreshHud();
    });
    card.querySelector(".order-row").appendChild(button);
    wrap.appendChild(card);
  }
}

function renderUpgrades() {
  el("unlock-bed-btn").textContent = state.bedThreeUnlocked ? "Third bed open ✓" : "Unlock bed · " + BED_UNLOCK_COST + " coins";
  el("unlock-bed-btn").disabled = state.bedThreeUnlocked;
  el("big-tank-btn").textContent = state.bigTankOwned ? "Big can owned ✓" : "Big can (10 pours) · " + BIG_TANK_COST + " coins";
  el("big-tank-btn").disabled = state.bigTankOwned;
}

function renderAlmanac() {
  el("almanac-list").innerHTML = almanacGoals(state)
    .map((goal) => "<div class='almanac-row'>" + (goal.done ? "☑" : "☐") + " " + goal.label + "</div>")
    .join("");
}

function refreshHud() {
  el("coins-label").textContent = "🪙 " + state.coins + " coins";
  renderToolButtons();
  renderSeedCards();
  renderCalendar();
  renderInventory();
  renderOrders();
  renderUpgrades();
  renderAlmanac();
}

const hooks = {
  onChange: refreshHud,
  onCoins: () => playCoinSound(),
};

el("end-day-btn").addEventListener("click", () => endCurrentDay(state, hooks));
el("refill-btn").addEventListener("click", () => refillAtWell(state, hooks));
el("sell-all-btn").addEventListener("click", () => {
  const value = sellAllHarvest(state);
  if (value > 0) { showToast(state, "Sold harvest for +" + value + " coins"); playCoinSound(); }
  else { showToast(state, "Basket is empty"); playErrorSound(); }
  refreshHud();
});
el("unlock-bed-btn").addEventListener("click", () => {
  const result = unlockThirdBed(state);
  if (result === "unlocked") { showToast(state, "Third bed unlocked!"); playCoinSound(); }
  else { showToast(state, "Need 60 coins"); playErrorSound(); }
  refreshHud();
});
el("big-tank-btn").addEventListener("click", () => {
  const result = buyBigTank(state);
  if (result === "bought") { showToast(state, "Big watering can!"); playCoinSound(); }
  else { showToast(state, "Need 50 coins"); playErrorSound(); }
  refreshHud();
});
el("mute-btn").addEventListener("click", () => {
  setMuted(!isMuted());
  el("mute-btn").textContent = isMuted() ? "🔇 Muted" : "🔊 Sound";
});

attachGardenInput(canvas, state, hooks);
refreshHud();

let lastTimestamp = performance.now();
function frameLoop(now) {
  const delta = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (!state.shotMode) {
    state.time += delta;
    updateGardenerGlide(state, delta);
  }
  drawGardenScene(ctx, state);
  const toastAge = state.time - state.toastAt;
  const toastEl = el("toast");
  if (state.toast && toastAge < 3.2) {
    toastEl.textContent = state.toast;
    toastEl.style.opacity = String(Math.max(0, 1 - Math.max(0, toastAge - 2.4) / 0.8));
  } else {
    toastEl.style.opacity = "0";
  }
  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);

if (params.get("autotest") === "1") {
  runAutotest(state, canvas, hooks);
}
