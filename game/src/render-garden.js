// Canvas scene rendering: sky, terraced beds, gardener, particles, floaters.
import { cropById, stageForProgress } from "./crops.js";
import { currentSeason, currentWeather, isPlotLocked, PLOTS_PER_BED } from "./garden-state.js";
import { paletteForSeason, seededRandom } from "./calendar.js";
import { drawPlant } from "./render-plants.js";

export const CANVAS_WIDTH = 860;
export const CANVAS_HEIGHT = 560;

// Terrace geometry: three beds, each wider and lower than the one above.
const BEDS = [
  { x: 92, y: 168, w: 560, h: 92, scale: 0.78 },
  { x: 66, y: 286, w: 612, h: 102, scale: 0.92 },
  { x: 40, y: 416, w: 664, h: 110, scale: 1.06 },
];
export const WELL = { x: 748, y: 300, w: 84, h: 120 };

export function plotRect(plotIndex) {
  const bed = Math.floor(plotIndex / PLOTS_PER_BED);
  const col = plotIndex % PLOTS_PER_BED;
  const b = BEDS[bed];
  const cellW = b.w / PLOTS_PER_BED;
  return { x: b.x + col * cellW + 6, y: b.y + 14, w: cellW - 12, h: b.h - 24, bed, col, scale: b.scale };
}

export function plotCenter(plotIndex) {
  const r = plotRect(plotIndex);
  return { x: r.x + r.w / 2, y: r.y + r.h * 0.72 };
}

export function gardenerStandPoint(plotIndex) {
  const c = plotCenter(plotIndex);
  return { x: c.x + 26, y: c.y + 26 };
}

function soilColor(moisture) {
  const dry = [168, 116, 72];
  const wet = [84, 54, 32];
  const t = Math.max(0, Math.min(1, moisture / 100));
  const mix = dry.map((v, i) => Math.round(v + (wet[i] - v) * t));
  return "rgb(" + mix[0] + "," + mix[1] + "," + mix[2] + ")";
}

function drawSkyAndHills(ctx, palette, season, weather, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, palette.skyTop);
  grad.addColorStop(0.55, palette.skyBottom);
  grad.addColorStop(1, palette.grass);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Sun with soft rays (hidden behind cloud when cloudy or rainy).
  ctx.fillStyle = palette.sun;
  ctx.beginPath();
  ctx.arc(96, 74, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 210, 80, 0.55)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + time * 0.05;
    ctx.beginPath();
    ctx.moveTo(96 + Math.cos(a) * 38, 74 + Math.sin(a) * 38);
    ctx.lineTo(96 + Math.cos(a) * 48, 74 + Math.sin(a) * 48);
    ctx.stroke();
  }
  if (weather !== "Sunny") {
    ctx.fillStyle = weather === "Rainy" ? "#8fa3b5" : "#e8eef2";
    for (const [cx, cy, r] of [[150, 62, 34], [190, 56, 26], [520, 48, 30], [556, 42, 22]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (weather === "Rainy") {
    ctx.strokeStyle = "rgba(90, 140, 200, 0.6)";
    ctx.lineWidth = 2;
    const rand = seededRandom(42);
    for (let i = 0; i < 46; i++) {
      const rx = rand() * CANVAS_WIDTH;
      const ry = (rand() * CANVAS_HEIGHT + time * 160) % CANVAS_HEIGHT;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }
  }
  // Rolling hills.
  ctx.fillStyle = palette.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.bezierCurveTo(180, 96, 360, 150, 540, 116);
  ctx.bezierCurveTo(680, 92, 790, 130, CANVAS_WIDTH, 112);
  ctx.lineTo(CANVAS_WIDTH, 200);
  ctx.lineTo(0, 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.hill;
  ctx.beginPath();
  ctx.moveTo(0, 178);
  ctx.bezierCurveTo(220, 128, 430, 182, 640, 146);
  ctx.bezierCurveTo(750, 128, 810, 156, CANVAS_WIDTH, 148);
  ctx.lineTo(CANVAS_WIDTH, 220);
  ctx.lineTo(0, 220);
  ctx.closePath();
  ctx.fill();
}

function drawFence(ctx, palette, season) {
  ctx.fillStyle = palette.fence;
  for (let x = 8; x < CANVAS_WIDTH - 10; x += 46) {
    ctx.fillRect(x, 138, 10, 44);
    ctx.beginPath();
    ctx.moveTo(x, 138);
    ctx.lineTo(x + 5, 130);
    ctx.lineTo(x + 10, 138);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, 150, CANVAS_WIDTH, 7);
  ctx.fillRect(0, 166, CANVAS_WIDTH, 7);
  if (season === "Winter") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 146, CANVAS_WIDTH, 5);
    for (let x = 8; x < CANVAS_WIDTH - 10; x += 46) ctx.fillRect(x - 1, 129, 12, 4);
  }
}

function drawSeasonDecor(ctx, season, time) {
  const rand = seededRandom(season === "Spring" ? 7 : season === "Autumn" ? 11 : 13);
  if (season === "Spring") {
    const colors = ["#f28bb4", "#ffd94d", "#ffffff", "#c39bd3"];
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const fx = 16 + rand() * (CANVAS_WIDTH - 32);
      const fy = 190 + rand() * 24;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (season === "Autumn") {
    ctx.fillStyle = "rgba(217, 95, 46, 0.75)";
    for (let i = 0; i < 16; i++) {
      const fx = (rand() * CANVAS_WIDTH + time * 14 * (0.5 + rand())) % CANVAS_WIDTH;
      const fy = 60 + ((rand() * 420 + time * 26) % 440);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(time + i);
      ctx.fillRect(-4, -2.5, 8, 5);
      ctx.restore();
    }
  } else if (season === "Winter") {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 40; i++) {
      const fx = (rand() * CANVAS_WIDTH + Math.sin(time + i) * 8 + CANVAS_WIDTH) % CANVAS_WIDTH;
      const fy = (rand() * CANVAS_HEIGHT + time * 20) % CANVAS_HEIGHT;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWell(ctx, palette, season) {
  const { x, y, w, h } = WELL;
  ctx.fillStyle = "#9a8f85";
  ctx.fillRect(x, y + 46, w, h - 46);
  ctx.fillStyle = "#7d7268";
  ctx.fillRect(x, y + 46, w, 10);
  ctx.fillStyle = "#4a86c4";
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 54, w / 2 - 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.fence;
  ctx.fillRect(x + 4, y + 6, 8, 44);
  ctx.fillRect(x + w - 12, y + 6, 8, 44);
  ctx.fillStyle = "#b5542e";
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 10);
  ctx.lineTo(x + w / 2, y - 16);
  ctx.lineTo(x + w + 6, y + 10);
  ctx.closePath();
  ctx.fill();
  if (season === "Winter") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 8);
    ctx.lineTo(x + w / 2, y - 15);
    ctx.lineTo(x + w + 4, y + 8);
    ctx.lineTo(x + w - 4, y + 10);
    ctx.lineTo(x + w / 2, y - 8);
    ctx.lineTo(x + 4, y + 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#3d2b1a";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Well · refill", x + w / 2, y + h + 16);
}

function drawBedBase(ctx, bedIndex, palette, season, locked) {
  const b = BEDS[bedIndex];
  ctx.fillStyle = palette.bedEdge;
  ctx.beginPath();
  ctx.roundRect(b.x - 10, b.y - 6, b.w + 20, b.h + 16, 12);
  ctx.fill();
  ctx.fillStyle = "#7a5230";
  ctx.beginPath();
  ctx.roundRect(b.x - 4, b.y, b.w + 8, b.h + 6, 9);
  ctx.fill();
  if (season === "Winter") {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.roundRect(b.x - 10, b.y - 8, b.w + 20, 12, 6);
    ctx.fill();
  }
}

// Locked-bed overlay, drawn after the plots so the sign stays readable.
function drawLockedBedSign(ctx, bedIndex) {
  const b = BEDS[bedIndex];
  ctx.fillStyle = "rgba(46, 32, 20, 0.5)";
  ctx.beginPath();
  ctx.roundRect(b.x - 10, b.y - 6, b.w + 20, b.h + 16, 12);
  ctx.fill();
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  ctx.fillStyle = "#f3e3c2";
  ctx.beginPath();
  ctx.roundRect(cx - 160, cy - 27, 320, 54, 10);
  ctx.fill();
  ctx.strokeStyle = "#8a5a33";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#4a2f18";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🔒 Unlock bed · 60 coins", cx, cy + 9);
}

function drawPlot(ctx, state, plotIndex, palette, season) {
  const r = plotRect(plotIndex);
  const plot = state.plots[plotIndex];
  ctx.fillStyle = soilColor(plot.moisture);
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(60, 38, 20, 0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Furrow lines.
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 3) * i);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * i);
    ctx.stroke();
  }
  if (season === "Winter") {
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, 8, 4);
    ctx.fill();
  }
  if (plot.cropId) {
    const crop = cropById(plot.cropId);
    const stage = stageForProgress(crop, plot.progress);
    const popAge = state.time - plot.popAt;
    const popScale = popAge < 0.45 ? 1 + 0.35 * Math.sin((popAge / 0.45) * Math.PI) : 1;
    drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h * 0.82, r.scale * 1.3, plotIndex, popScale);
    if (plot.compostBoosted) {
      ctx.fillStyle = "#ffd94d";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✦", r.x + r.w - 14, r.y + 20);
    }
  }
  // Thirst badge: small blue droplet when a planted plot is too dry to grow.
  if (plot.cropId && plot.moisture < 20) {
    ctx.fillStyle = "#3d8fd1";
    ctx.beginPath();
    ctx.moveTo(r.x + 14, r.y + 8);
    ctx.quadraticCurveTo(r.x + 22, r.y + 20, r.x + 14, r.y + 24);
    ctx.quadraticCurveTo(r.x + 6, r.y + 20, r.x + 14, r.y + 8);
    ctx.fill();
  }
  if (state.cursorPlot === plotIndex) {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawWateringCan(ctx, x, y, tilt, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#3d8fd1";
  ctx.beginPath();
  ctx.roundRect(-9, -8, 20, 16, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-9, -4);
  ctx.lineTo(-22, 4);
  ctx.lineTo(-20, 9);
  ctx.lineTo(-9, 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#2b6ea8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(2, -10, 8, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

function drawGardener(ctx, state) {
  const g = state.gardener;
  const x = g.x;
  const y = g.y;
  const actionAge = state.time - g.actionAt;
  const acting = actionAge < 0.9;
  const bob = Math.sin(state.time * 3) * 1.6;
  const crouch = acting && (g.action === "plant" || g.action === "harvest") ? 5 : 0;
  const s = 1.05;
  ctx.save();
  ctx.translate(x, y + bob + crouch);
  ctx.scale(s, s);
  // Shadow.
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 26 - crouch, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and boots.
  ctx.fillStyle = "#5b6e8c";
  ctx.fillRect(-9, 8, 7, 14);
  ctx.fillRect(2, 8, 7, 14);
  ctx.fillStyle = "#4a2f18";
  ctx.fillRect(-11, 21, 10, 5);
  ctx.fillRect(1, 21, 10, 5);
  // Overalls body.
  ctx.fillStyle = "#3f7d5a";
  ctx.beginPath();
  ctx.roundRect(-11, -14, 22, 24, 5);
  ctx.fill();
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(-11, -16, 22, 5);
  // Head.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath();
  ctx.arc(0, -26, 10, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = "#e8c96a";
  ctx.beginPath();
  ctx.ellipse(0, -33, 17, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -34, 9, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.fillRect(-9, -35, 18, 3);
  // Arm toward the plot (left side).
  const armReach = acting ? -16 : -12;
  ctx.strokeStyle = "#f2c49b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(armReach, acting ? 2 : -2);
  ctx.stroke();
  ctx.restore();
  // Tool in hand.
  const toolX = x - 22 * s;
  const toolY = y + 2 + bob + crouch;
  if (state.selectedTool === "water" || g.action === "water") {
    const tilt = acting && g.action === "water" ? -0.65 : -0.15;
    drawWateringCan(ctx, toolX, toolY, tilt, s);
  } else if (state.selectedTool === "harvest") {
    ctx.fillStyle = "#a9743f";
    ctx.beginPath();
    ctx.moveTo(toolX - 11, toolY - 4);
    ctx.lineTo(toolX + 11, toolY - 4);
    ctx.lineTo(toolX + 8, toolY + 9);
    ctx.lineTo(toolX - 8, toolY + 9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#7c4f28";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(toolX, toolY - 4, 9, Math.PI, 0);
    ctx.stroke();
  } else if (state.selectedTool === "seed") {
    ctx.fillStyle = "#c98f45";
    ctx.beginPath();
    ctx.ellipse(toolX, toolY + 2, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5da83c";
    ctx.beginPath();
    ctx.arc(toolX, toolY - 6, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#ffd94d";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦", toolX, toolY + 6);
  }
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const age = state.time - p.bornAt;
    const alpha = Math.max(0, 1 - age / p.life);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 60 * age * age, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, state) {
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  for (const f of state.floaters) {
    const age = state.time - f.bornAt;
    if (age > 1.6) continue;
    const c = plotCenter(f.plot);
    const rise = age * 42;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.6);
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.strokeText(f.text, c.x, c.y - 70 - rise);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, c.x, c.y - 70 - rise);
  }
  ctx.globalAlpha = 1;
}

function drawSunsetOverlay(ctx, state) {
  const age = state.time - state.sunsetAt;
  if (age < 0 || age > 1.1) return;
  const alpha = 0.38 * Math.sin((age / 1.1) * Math.PI);
  ctx.fillStyle = "rgba(240, 120, 40, " + alpha.toFixed(3) + ")";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

// Spawn a burst of particles at a plot (soil puff, droplets, sparkles).
export function spawnParticles(state, plotIndex, kind) {
  const c = plotCenter(plotIndex);
  const rand = seededRandom(Math.floor(state.time * 1000) + plotIndex * 31);
  const configs = {
    soil: { count: 12, color: "#8a5f36", size: 3.4, spread: 26, vy: -26 },
    water: { count: 24, color: "#7cc0f0", size: 2.0, spread: 12, vy: 34 },
    sparkle: { count: 14, color: "#ffd94d", size: 2.8, spread: 24, vy: -30 },
    star: { count: 10, color: "#ffe27a", size: 3, spread: 18, vy: -22 },
  };
  const cfg = configs[kind] || configs.soil;
  for (let i = 0; i < cfg.count; i++) {
    state.particles.push({
      x: c.x - 18 + rand() * 36 + (kind === "water" ? -14 : 0),
      y: c.y - (kind === "water" ? 34 : 6) + rand() * (kind === "water" ? 22 : 8),
      vx: (rand() - 0.5) * cfg.spread,
      vy: cfg.vy + rand() * 14,
      size: cfg.size * (0.7 + rand() * 0.7),
      color: cfg.color,
      bornAt: state.time - rand() * 0.25,
      life: 0.9,
    });
  }
}

// Full scene draw for one frame.
export function drawGardenScene(ctx, state) {
  const season = currentSeason(state);
  const weather = currentWeather(state);
  const palette = paletteForSeason(season);
  drawSkyAndHills(ctx, palette, season, weather, state.time);
  drawFence(ctx, palette, season);
  drawSeasonDecor(ctx, season, state.time);
  drawWell(ctx, palette, season);
  for (let bed = 0; bed < 3; bed++) {
    drawBedBase(ctx, bed, palette, season, bed === 2 && !state.bedThreeUnlocked);
    for (let col = 0; col < PLOTS_PER_BED; col++) {
      drawPlot(ctx, state, bed * PLOTS_PER_BED + col, palette, season);
    }
  }
  if (!state.bedThreeUnlocked) drawLockedBedSign(ctx, 2);
  drawGardener(ctx, state);
  drawParticles(ctx, state);
  drawFloaters(ctx, state);
  drawSunsetOverlay(ctx, state);
  // Prune finished particles and floaters.
  state.particles = state.particles.filter((p) => state.time - p.bornAt < p.life + 0.3);
  state.floaters = state.floaters.filter((f) => state.time - f.bornAt < 1.8);
}

export function pointInWell(x, y) {
  return x >= WELL.x - 8 && x <= WELL.x + WELL.w + 8 && y >= WELL.y - 20 && y <= WELL.y + WELL.h + 24;
}

export function plotIndexAtPoint(x, y) {
  for (let i = 0; i < 18; i++) {
    const r = plotRect(i);
    if (x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 6 && y <= r.y + r.h + 6) return i;
  }
  return -1;
}

export { isPlotLocked };
