// Procedural plant drawings: each crop has four distinct silhouettes.
import { seededRandom } from "./calendar.js";

function leafShape(ctx, x, y, length, angle, color, width) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(width, -length * 0.55, 0, -length);
  ctx.quadraticCurveTo(-width, -length * 0.55, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawSeedMound(ctx, x, y, scale, rand) {
  ctx.fillStyle = "#a9743f";
  ctx.beginPath();
  ctx.ellipse(x, y, 20 * scale, 9 * scale, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = "#c98f45";
  ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.ellipse(x, y, 20 * scale, 9 * scale, 0, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = "#f3e3c2";
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(x - 12 * scale + rand() * 24 * scale, y - 3 * scale - rand() * 5 * scale, 2.8 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#7cc46a";
  ctx.beginPath();
  ctx.arc(x, y - 9 * scale, 3 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawSprout(ctx, x, y, scale, leafColor, rand) {
  ctx.strokeStyle = "#3c7a3f";
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3 * scale, y - 11 * scale, x, y - 19 * scale);
  ctx.stroke();
  leafShape(ctx, x, y - 16 * scale, 18 * scale, -0.7 + rand() * 0.2, leafColor, 7 * scale);
  leafShape(ctx, x, y - 18 * scale, 19 * scale, 0.7 - rand() * 0.2, leafColor, 7 * scale);
  leafShape(ctx, x, y - 10 * scale, 13 * scale, -1.2, leafColor, 5.5 * scale);
}

function drawLeafyBase(ctx, x, y, scale, leafColor, rand, height) {
  ctx.strokeStyle = "#356b38";
  ctx.lineWidth = 3.6 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - height * scale);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const angle = -1.25 + i * 0.5 + (rand() - 0.5) * 0.25;
    const baseY = y - (height * 0.3 + i * 3) * scale;
    leafShape(ctx, x, baseY, (22 + rand() * 8) * scale, angle, leafColor, 8.5 * scale);
  }
}

function drawSunradishMature(ctx, x, y, scale, crop, rand) {
  drawLeafyBase(ctx, x, y - 4 * scale, scale, crop.leaf, rand, 20);
  ctx.fillStyle = crop.accent;
  ctx.beginPath();
  ctx.ellipse(x, y - 6 * scale, 11 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f6e8e0";
  ctx.beginPath();
  ctx.ellipse(x, y - 1 * scale, 6 * scale, 3.4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e8d8c8";
  ctx.lineWidth = 1.6 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y + 2 * scale);
  ctx.lineTo(x + 2 * scale, y + 8 * scale);
  ctx.stroke();
}

function drawBerryvineMature(ctx, x, y, scale, crop, rand) {
  ctx.fillStyle = crop.leaf;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(x - 16 * scale + i * 6.5 * scale, y - (12 + (i % 3) * 6) * scale, 9.5 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = crop.accent;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(x - 17 * scale + rand() * 34 * scale, y - (6 + rand() * 22) * scale, 3.4 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#a87cc4";
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x - 12 * scale + rand() * 24 * scale, y - (10 + rand() * 16) * scale, 1.8 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAmberMaizeMature(ctx, x, y, scale, crop, rand) {
  ctx.strokeStyle = "#4c8a3a";
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 1 * scale, y - 52 * scale);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    leafShape(ctx, x, y - (10 + i * 9) * scale, (26 - i * 2) * scale, i % 2 ? 1.05 : -1.05, crop.leaf, 6 * scale);
  }
  ctx.fillStyle = crop.accent;
  ctx.beginPath();
  ctx.ellipse(x + 7 * scale, y - 30 * scale, 5.5 * scale, 12 * scale, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffd977";
  ctx.beginPath();
  ctx.ellipse(x - 7 * scale, y - 38 * scale, 4.5 * scale, 10 * scale, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e8c96a";
  ctx.lineWidth = 1.4 * scale;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y - 52 * scale);
    ctx.lineTo(x - 4 * scale + i * 4 * scale, y - 60 * scale);
    ctx.stroke();
  }
}

function drawMoonmelonMature(ctx, x, y, scale, crop, rand) {
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 24 * scale, y - 2 * scale);
  ctx.bezierCurveTo(x - 8 * scale, y - 14 * scale, x + 10 * scale, y - 4 * scale, x + 24 * scale, y - 12 * scale);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    leafShape(ctx, x - 18 * scale + i * 11 * scale, y - 8 * scale, 13 * scale, -0.9 + i * 0.5, crop.leaf, 6 * scale);
  }
  ctx.fillStyle = crop.accent;
  ctx.beginPath();
  ctx.ellipse(x + 8 * scale, y - 10 * scale, 16 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b9c49a";
  ctx.lineWidth = 1.6 * scale;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(x + 8 * scale + i * 6 * scale, y - 10 * scale, 4 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawEmberPepperMature(ctx, x, y, scale, crop, rand) {
  drawLeafyBase(ctx, x, y, scale, crop.leaf, rand, 24);
  ctx.fillStyle = crop.accent;
  for (let i = 0; i < 5; i++) {
    const px = x - 15 * scale + i * 7.5 * scale;
    const py = y - (14 + (i % 2) * 8) * scale;
    ctx.beginPath();
    ctx.moveTo(px - 3.5 * scale, py);
    ctx.quadraticCurveTo(px + 4 * scale, py + 4 * scale, px, py + 13 * scale);
    ctx.quadraticCurveTo(px - 4.5 * scale, py + 5 * scale, px - 3.5 * scale, py);
    ctx.fill();
  }
  ctx.fillStyle = "#f0784a";
  ctx.beginPath();
  ctx.arc(x + 3 * scale, y - 26 * scale, 3 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawFrostPeaMature(ctx, x, y, scale, crop, rand) {
  ctx.strokeStyle = "#7a9a72";
  ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 3 * scale, y);
  ctx.lineTo(x - 3 * scale, y - 38 * scale);
  ctx.moveTo(x + 5 * scale, y);
  ctx.lineTo(x + 5 * scale, y - 34 * scale);
  ctx.stroke();
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 2.4 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 3 * scale, y - 4 * scale);
  ctx.bezierCurveTo(x + 14 * scale, y - 16 * scale, x - 12 * scale, y - 24 * scale, x + 4 * scale, y - 36 * scale);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    leafShape(ctx, x - 2 * scale + (i % 2) * 6 * scale, y - (10 + i * 7) * scale, 11 * scale, i % 2 ? 0.8 : -0.8, crop.leaf, 4.5 * scale);
  }
  ctx.fillStyle = crop.accent;
  for (let i = 0; i < 5; i++) {
    const px = x - 9 * scale + i * 5 * scale;
    const py = y - (16 + (i % 3) * 6) * scale;
    ctx.beginPath();
    ctx.ellipse(px, py, 3.2 * scale, 6.5 * scale, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
}

const MATURE_DRAWERS = {
  sunradish: drawSunradishMature,
  berryvine: drawBerryvineMature,
  ambermaize: drawAmberMaizeMature,
  moonmelon: drawMoonmelonMature,
  emberpepper: drawEmberPepperMature,
  frostpea: drawFrostPeaMature,
};

// Draw one crop at a plot base point. scale ~1 for the front bed.
export function drawPlant(ctx, crop, stage, x, y, scale, plotIndex, popScale) {
  const rand = seededRandom(1234 + plotIndex * 77);
  const s = scale * (popScale || 1);
  if (stage === 0) drawSeedMound(ctx, x, y, s, rand);
  else if (stage === 1) drawSprout(ctx, x, y, s, crop.leaf, rand);
  else if (stage === 2) drawLeafyBase(ctx, x, y, s, crop.leaf, rand, crop.id === "ambermaize" ? 30 : 20);
  else MATURE_DRAWERS[crop.id](ctx, x, y, s, crop, rand);
  if (stage === 3) drawMatureSparkle(ctx, x, y, s);
}

function drawMatureSparkle(ctx, x, y, scale) {
  ctx.fillStyle = "rgba(255, 220, 90, 0.9)";
  const sx = x + 16 * scale;
  const sy = y - 30 * scale;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 5 * scale);
  ctx.lineTo(sx + 1.6 * scale, sy - 1.6 * scale);
  ctx.lineTo(sx + 5 * scale, sy);
  ctx.lineTo(sx + 1.6 * scale, sy + 1.6 * scale);
  ctx.lineTo(sx, sy + 5 * scale);
  ctx.lineTo(sx - 1.6 * scale, sy + 1.6 * scale);
  ctx.lineTo(sx - 5 * scale, sy);
  ctx.lineTo(sx - 1.6 * scale, sy - 1.6 * scale);
  ctx.closePath();
  ctx.fill();
}
