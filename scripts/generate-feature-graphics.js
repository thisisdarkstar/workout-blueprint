const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const W = 1024;
const H = 500;

const C = {
  bg: '#090a0f',
  panel: '#13141a',
  card: '#1b1c24',
  border: '#262833',
  borderLight: 'rgba(255,255,255,0.10)',
  neon: '#00ff88',
  accent: '#ff3366',
  orange: '#ffaa00',
  cyan: '#00ccff',
  purple: '#a855f7',
  blue: '#3b82f6',
  text: '#ffffff',
  sec: '#94a3b8',
  mut: '#64748b',
};

const FAMILY = "'Segoe UI', Arial, sans-serif";

// Layout zones (no text may cross into the card, which starts at CARD_X)
const LEFTX = 56;
const LEFTW = 404; // content zone x: 56 .. 460
const CARDX = 492; // card starts here — hard boundary for left text

function rgba(hex, a) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function rr(ctx, x, y, w, h, r) {
  const m = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + m, y);
  ctx.arcTo(x + w, y, x + w, y + h, m);
  ctx.arcTo(x + w, y + h, x, y + h, m);
  ctx.arcTo(x, y + h, x, y, m);
  ctx.arcTo(x, y, x + w, y, m);
  ctx.closePath();
}

function fitFont(ctx, text, maxW, base, weight = 700) {
  let s = base;
  let font = `${weight} ${s}px ${FAMILY}`;
  ctx.font = font;
  while (s > 10 && ctx.measureText(text).width > maxW) {
    s -= 1;
    font = `${weight} ${s}px ${FAMILY}`;
    ctx.font = font;
  }
  return font;
}

function glyphBrand(ctx, cx, cy) {
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.strokeStyle = C.neon;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 27, cy + 20);
  ctx.lineTo(cx - 13, cy - 12);
  ctx.lineTo(cx + 6, cy + 20);
  ctx.lineTo(cx + 24, cy - 6);
  ctx.strokeStyle = C.neon;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy + 31, 7, 0, Math.PI * 2);
  ctx.fillStyle = C.neon;
  ctx.fill();
}

function glyphBarbell(ctx, cx, cy) {
  ctx.strokeStyle = C.neon;
  ctx.fillStyle = C.neon;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy);
  ctx.lineTo(cx + 58, cy);
  ctx.lineWidth = 10;
  ctx.stroke();
  const plate = (x, y, w, h, a) => {
    rr(ctx, x, y, w, h, 4);
    ctx.fillStyle = rgba(C.neon, a);
    ctx.fill();
  };
  plate(cx - 66, cy - 20, 12, 40, 0.95);
  plate(cx + 54, cy - 20, 12, 40, 0.95);
  plate(cx - 44, cy - 13, 8, 26, 0.55);
  plate(cx + 36, cy - 13, 8, 26, 0.55);
}

function glyphGlass(ctx, cx, cy) {
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy - 38);
  ctx.lineTo(cx + 28, cy - 38);
  ctx.lineTo(cx + 20, cy + 36);
  ctx.lineTo(cx - 20, cy + 36);
  ctx.closePath();
  ctx.strokeStyle = C.cyan;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fillStyle = rgba(C.cyan, 0.22);
  rr(ctx, cx - 21, cy + 6, 42, 28, 6);
  ctx.fill();
  ctx.strokeStyle = C.cyan;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy - 38);
  ctx.lineTo(cx + 28, cy - 38);
  ctx.stroke();
}

function glyphStats(ctx, cx, cy) {
  const baseY = cy + 36;
  const bars = [12, 24, 38, 52, 66];
  const cols = ['#00ccff', '#00ccff', '#00ff88', '#00ff88', '#00ff88'];
  ctx.strokeStyle = rgba(C.text, 0.2);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 48, baseY);
  ctx.lineTo(cx + 48, baseY);
  ctx.stroke();
  bars.forEach((h, i) => {
    const bw = 15;
    const x = cx - 48 + i * 19;
    rr(ctx, x, baseY - h, bw, h, 4);
    ctx.fillStyle = i === bars.length - 1 ? cols[i] : rgba(cols[i], 0.45);
    ctx.fill();
  });
  ctx.strokeStyle = C.neon;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 22, baseY - 58);
  ctx.lineTo(cx + 40, baseY - 78);
  ctx.lineTo(cx + 48, baseY - 60);
  ctx.stroke();
}

function drawIconTile(ctx, x, y, size, accent, glyph) {
  ctx.save();
  ctx.shadowColor = rgba(accent, 0.5);
  ctx.shadowBlur = 34;
  rr(ctx, x, y, size, size, size * 0.22);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.restore();

  ctx.save();
  rr(ctx, x, y, size, size, size * 0.22);
  ctx.strokeStyle = rgba(accent, 0.55);
  ctx.lineWidth = Math.max(2, size * 0.02);
  ctx.stroke();
  ctx.clip();

  const cx = x + size / 2;
  const cy = y + size / 2;
  glyph(ctx, cx, cy);
  ctx.restore();
}

function drawFeat(ctx, x, y, w, title, detail, color) {
  ctx.beginPath();
  ctx.arc(x + 6, y + 7, 5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  ctx.save();
  ctx.font = fitFont(ctx, title, w - 120, 19, 700);
  ctx.fillStyle = C.text;
  ctx.fillText(title, x + 22, y + 6);
  ctx.restore();

  ctx.save();
  ctx.font = fitFont(ctx, detail, w - 100, 13, 500);
  ctx.fillStyle = C.sec;
  ctx.fillText(detail, x + 22, y + 23);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 32);
  ctx.lineTo(x + w, y + 32);
  ctx.stroke();
}

function render(cfg) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const accent = cfg.accent;

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0c0e15');
  g.addColorStop(1, '#08090d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const gl = ctx.createRadialGradient(W - 80, -40, 10, W - 80, -40, 420);
  gl.addColorStop(0, rgba(accent, 0.18));
  gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(0, 0, W, H);

  const gl2 = ctx.createRadialGradient(120, H + 40, 10, 120, H + 40, 380);
  gl2.addColorStop(0, rgba(C.blue, 0.10));
  gl2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl2;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 26; y < H; y += 26) {
    for (let x = 14 + ((y / 26) % 2) * 13; x < W; x += 26) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, 0, W, 1);
  ctx.fillRect(0, H - 1, W, 1);

  // Left column — icon on top, brand text below with hard width cap
  drawIconTile(ctx, LEFTX, 44, 132, accent, cfg.glyph);

  ctx.save();
  ctx.font = fitFont(ctx, cfg.name, LEFTW, 38, 800);
  ctx.fillStyle = C.text;
  ctx.fillText(cfg.name, LEFTX, 208);
  ctx.restore();

  ctx.save();
  let ts = 15;
  ctx.font = `700 ${ts}px ${FAMILY}`;
  while (ts > 10 && ctx.measureText(cfg.tagline).width > LEFTW) {
    ts -= 1;
    ctx.font = `700 ${ts}px ${FAMILY}`;
  }
  ctx.fillStyle = accent;
  ctx.fillText(cfg.tagline, LEFTX, 236);
  ctx.restore();

  ctx.save();
  ctx.font = fitFont(ctx, cfg.sub, LEFTW, 15, 500);
  ctx.fillStyle = C.sec;
  ctx.fillText(cfg.sub, LEFTX, 276, LEFTW);
  ctx.restore();

  ctx.save();
  ctx.font = fitFont(ctx, cfg.sub2, LEFTW, 15, 500);
  ctx.fillStyle = C.sec;
  ctx.fillText(cfg.sub2, LEFTX, 298, LEFTW);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(LEFTX, 338);
  ctx.lineTo(LEFTX + LEFTW - 22, 338);
  ctx.stroke();

  const phaseColors = [C.neon, C.orange, C.accent, C.cyan];
  for (let i = 0; i < phaseColors.length; i++) {
    const c = phaseColors[i];
    ctx.beginPath();
    ctx.arc(72 + i * 34, 382, 11, 0, Math.PI * 2);
    ctx.fillStyle = rgba(c, 0.2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(72 + i * 34, 382, 5, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  }
  ctx.save();
  const bandLabel = '16 WEEKS · 4 PHASES · ON-DEVICE';
  ctx.font = fitFont(ctx, bandLabel, 230, 11, 700);
  ctx.fillStyle = C.mut;
  ctx.fillText(bandLabel, 232, 386);
  ctx.restore();

  // Right: feature card
  const cxx = CARDX;
  const cyy = 52;
  const cw = 476;
  const chh = 396;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 10;
  rr(ctx, cxx, cyy, cw, chh, 26);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.restore();
  rr(ctx, cxx, cyy, cw, chh, 26);
  ctx.strokeStyle = C.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = rgba(accent, 0.12);
  rr(ctx, cxx + 30, cyy + 26, 8, 8, 2);
  ctx.fill();
  ctx.save();
  ctx.font = fitFont(ctx, "WHAT'S INSIDE", 200, 15, 800);
  ctx.fillStyle = C.sec;
  ctx.fillText("WHAT'S INSIDE", cxx + 48, cyy + 34);
  ctx.restore();

  ctx.save();
  ctx.font = fitFont(ctx, '16-WEEK PROGRAM', 220, 12, 700);
  ctx.fillStyle = C.mut;
  rr(ctx, cxx + cw - 128 - 30, cyy + 20, 128, 26, 13);
  ctx.fillStyle = rgba(C.text, 0.05);
  ctx.fill();
  ctx.fillStyle = C.mut;
  ctx.fillText('16-WEEK PROGRAM', cxx + cw - 128 - 30 + 13, cyy + 37);
  ctx.restore();

  ctx.strokeStyle = rgba(accent, 0.6);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cxx + 30, cyy + 62);
  ctx.lineTo(cxx + 66, cyy + 62);
  ctx.stroke();

  const ryStart = cyy + 88;
  cfg.features.forEach((f, i) => {
    drawFeat(ctx, cxx + 30, ryStart + i * 54, cw - 60, f[0], f[1], f[2] || accent);
  });

  // Footer badge inside card
  const bw = 220;
  const bh = 36;
  const bx = cxx + (cw - bw) / 2;
  const by = cyy + chh - 46;
  rr(ctx, bx, by, bw, bh, bh / 2);
  ctx.fillStyle = rgba(C.text, 0.04);
  ctx.fill();
  rr(ctx, bx, by, bw, bh, bh / 2);
  ctx.strokeStyle = rgba(accent, 0.35);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(bx + 26, by + 13.5);
  ctx.lineTo(bx + 26, by + 22.5);
  ctx.lineTo(bx + 34, by + 18);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.font = fitFont(ctx, 'GOOGLE PLAY', 160, 13, 700);
  ctx.fillStyle = C.sec;
  ctx.fillText('GOOGLE PLAY', bx + 44, by + 23);
  ctx.restore();

  const buffer = canvas.toBuffer('image/png');
  const out = path.join(__dirname, '..', 'store-assets', 'feature-graphic', cfg.file);
  fs.writeFileSync(out, buffer);
  console.log('wrote', cfg.file, buffer.length, 'bytes');
}

const features = {
  main: [
    ['Workout Tracking', 'Exercise checklists, sets & per-set logging', C.neon],
    ['Diet & Macros', 'Training-day & rest-day meal plans with targets', C.cyan],
    ['16-Week Program', '4 progressive periodization phases', C.orange],
    ['Progress Stats', 'Charts, streaks & weekly volume analytics', C.accent],
    ['Hydration & Notes', 'Water tracker, journals & weekly reviews', C.purple],
  ],
  workout: [
    ['Set-by-Set Logging', 'Weights & reps tracked per exercise', C.neon],
    ['Rest Timers', 'Auto countdown between heavy sets', C.cyan],
    ['Exercise Swaps', 'Substitute moves for the same muscles', C.orange],
    ['Focus Mode', 'Screen-on, DND & elapsed timer', C.accent],
    ['Streak Tracker', 'Build an unbroken training habit', C.purple],
  ],
  diet: [
    ['Smart Meal Plans', 'Calorie & macro targets for your goal', C.cyan],
    ['Training vs Rest Days', 'Different nutrition for different days', C.neon],
    ['Macro Tracking', 'Logged vs target protein, carbs & fats', C.orange],
    ['Water Hydration', 'Daily glass counter with targets', C.blue],
    ['Meal Checklists', 'Quick tap-through daily menus', C.purple],
  ],
  stats: [
    ['Weekly Progress Charts', 'Done %, volume & per-day breakdown', C.neon],
    ['Streak Tracking', 'Consecutive training-day streaks', C.cyan],
    ['Weight & BMI Logs', 'Milestones toward your goal weight', C.accent],
    ['Program Overview', 'Phase & week completion at a glance', C.orange],
    ['Private & Local', 'All data on-device with backup', C.purple],
  ],
};

const NAME = 'Workout Blueprint';

render({
  file: 'feature_graphic_main.png',
  name: NAME,
  tagline: '16-WEEK BOXING + STRENGTH SYSTEM',
  sub: 'Precision training, nutrition &',
  sub2: 'progress analytics — on your phone.',
  accent: C.neon,
  glyph: glyphBrand,
  features: features.main,
});

render({
  file: 'feature_graphic_workout.png',
  name: NAME,
  tagline: 'SET-BY-SET WORKOUT LOGGING',
  sub: 'Check off exercises, dial in weights',
  sub2: 'and let rest timers keep the pace.',
  accent: C.neon,
  glyph: glyphBarbell,
  features: features.workout,
});

render({
  file: 'feature_graphic_diet.png',
  name: NAME,
  tagline: 'SMART TRAINING-DAY NUTRITION',
  sub: 'Meal plans, macros & hydration',
  sub2: 'built around your training split.',
  accent: C.cyan,
  glyph: glyphGlass,
  features: features.diet,
});

render({
  file: 'feature_graphic_stats.png',
  name: NAME,
  tagline: 'CHARTS, STREAKS & BODY METRICS',
  sub: 'Watch volume, weight & milestones',
  sub2: 'climb week after week.',
  accent: C.blue,
  glyph: glyphStats,
  features: features.stats,
});