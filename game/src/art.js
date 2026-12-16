// Twinlight — all artwork is drawn in canvas code: no images, no fonts to
// load, nothing from the network. Each scene is a painted backdrop plus the
// slot props from scenes.js; a prop is drawn from its parameter bag, so the
// same painter renders picture A (base params) and picture B (mutated).
//
// Style: warm storybook flat shapes with soft gradients, a darker outline
// pass on hero props, grain + vignette over everything. Colour mutations
// always jump to a palette entry with different lightness, never hue alone.

import { W, H } from './scenes.js';

const TAU = Math.PI * 2;
function circ(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); }
function ell(g, x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fillStyle = fill; g.fill(); }
function rr(g, x, y, w, h, r, fill) {
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill();
}
function poly(g, pts, fill) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); g.fillStyle = fill; g.fill();
}
function line(g, x1, y1, x2, y2, w, stroke) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.lineWidth = w; g.strokeStyle = stroke; g.lineCap = 'round'; g.stroke();
}
function grad(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
}
function shadow(g, x, y, rx) { ell(g, x, y, rx, rx * 0.22, 'rgba(40,25,15,0.18)'); }
function leaf(g, x, y, len, ang, fill) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.moveTo(0, 0);
  g.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  g.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  g.fillStyle = fill; g.fill();
  line(g, 2, 0, len - 3, 0, 2, 'rgba(0,0,0,0.16)');
  g.restore();
}
function flower(g, x, y, r, petal, centre) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    ell(g, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.62, r * 0.42, petal, a);
  }
  circ(g, x, y, r * 0.45, centre);
}

// Palettes: index = params.c. Entries differ in lightness as well as hue.
const PAL = {
  butterfly: [['#e86a92', '#7a2e4d'], ['#f4b942', '#8a5a12'], ['#5aa9e6', '#1d4e79'], ['#9b7ede', '#46306e']],
  hangingPlant: [['#3e7d4e', '#e86a92'], ['#2f6e63', '#f4b942'], ['#7a4e9e', '#ffd166'], ['#b5522f', '#ffe8d6']],
  cactus: ['#3e8e5a', '#7fb069', '#2f6e4f', '#a3b18a'],
  flowerpot: [['#c96f4a', '#e86a92'], ['#4a7dc9', '#f4b942'], ['#7a4e9e', '#ffd166'], ['#2f8e6e', '#ff8fa3']],
  wateringCan: ['#4a90c9', '#c94a4a', '#e0a526', '#5a7d4a'],
  cableCar: ['#d64545', '#2e7fb8', '#e0a526', '#3e8e5a'],
  cabin: ['#8a5a3b', '#5a6e8a', '#7a3b3b', '#4a6e5a'],
  snowman: ['#d64545', '#2e7fb8', '#e0a526', '#7a4e9e'],
  sled: ['#c94a4a', '#2e7fb8', '#3e8e5a', '#e0a526'],
  lampPost: ['#ffd166', '#a8e6ff', '#ffb3c9', '#c9ffb3'],
  wreath: [['#2f6e4f', '#d64545'], ['#3e8e5a', '#ffd166'], ['#1d4e3a', '#ff8fa3'], ['#5a7d4a', '#a8e6ff']],
  flag: ['#d64545', '#2e7fb8', '#e0a526', '#7a4e9e'],
  submersible: ['#e0a526', '#d64545', '#2e9e8e', '#e8e3d9'],
  jellyfish: [['#ff8fa3', '#ffd6e0'], ['#7ec8e3', '#d6f0ff'], ['#c39bdb', '#ecd9ff'], ['#ffd166', '#fff3c9']],
  fishSchool: ['#f4b942', '#ff7f51', '#7ec8e3', '#c39bdb'],
  dome: ['#b5522f', '#2e7fb8', '#3e8e5a', '#7a4e9e'],
  porthole: ['#ffd166', '#7ec8e3', '#ff8fa3', '#2b2b3a'],
  coral: ['#ff7f51', '#e86a92', '#f4b942', '#c39bdb'],
  anemone: ['#e86a92', '#7ec8e3', '#ffd166', '#9b7ede'],
  starfish: ['#f49c42', '#e86a92', '#7ec8e3', '#a3b18a'],
  seahorse: ['#f4b942', '#e86a92', '#2e9e8e', '#c39bdb'],
  shell: [['#ffd6e0', '#e86a92'], ['#fff3c9', '#e0a526'], ['#d6f0ff', '#2e7fb8'], ['#ecd9ff', '#7a4e9e']],
  balloon: [['#d64545', '#ffd166'], ['#2e7fb8', '#a8e6ff'], ['#3e8e5a', '#fff3c9'], ['#7a4e9e', '#ffb3c9']],
  tent: [['#e8e3d9', '#d64545'], ['#f7d9a8', '#2e7fb8'], ['#d9e8d0', '#3e8e5a'], ['#f3d9e8', '#7a4e9e']],
  camel: ['#c98d4b', '#a8743a', '#e0aa6e', '#8a5a3b'],
  bunting: [['#d64545', '#ffd166', '#2e7fb8'], ['#3e8e5a', '#ff8fa3', '#ffd166'], ['#7a4e9e', '#7ec8e3', '#ffd166'], ['#e86a92', '#fff3c9', '#2e9e8e']],
  lanternString: ['#ffd166', '#ff8fa3', '#a8e6ff', '#c9ffb3'],
  kite: [['#d64545', '#ffd166'], ['#2e7fb8', '#a8e6ff'], ['#3e8e5a', '#fff3c9'], ['#e86a92', '#7a2e4d']],
  giftBox: [['#d64545', '#ffd166'], ['#2e7fb8', '#fff3c9'], ['#3e8e5a', '#ffd166'], ['#7a4e9e', '#ffb3c9']],
  skis: ['#d64545', '#2e7fb8', '#e0a526', '#3e8e5a'],
  teacup: ['#e86a92', '#2e7fb8', '#e0a526', '#3e8e5a'],
  sun: [['#ffd166', '#f49c42'], ['#fff3c9', '#f4b942'], ['#ffb3c9', '#e86a92'], ['#ffe8a3', '#e07a2f']],
};

// ---------- backdrops ----------
function backdrop(g, scene) {
  g.fillStyle = grad(g, 0, 0, 0, H, [[0, scene.sky[0]], [0.55, scene.sky[1]], [1, scene.sky[2]]]);
  g.fillRect(0, 0, W, H);
  if (scene.id === 'glasshouse') glasshouseBack(g);
  else if (scene.id === 'alpine') alpineBack(g);
  else if (scene.id === 'reef') reefBack(g);
  else balloonsBack(g);
}

function glasshouseBack(g) {
  // distant hills + trees seen through glass
  ell(g, 140, 430, 300, 120, 'rgba(90,140,90,0.55)');
  ell(g, 680, 440, 320, 130, 'rgba(70,125,85,0.55)');
  for (const [x, y, r] of [[90, 360, 46], [210, 385, 36], [600, 375, 42], [720, 355, 50], [430, 395, 30]]) {
    circ(g, x, y, r, 'rgba(60,115,75,0.6)'); circ(g, x - r * 0.5, y + 8, r * 0.7, 'rgba(75,130,85,0.6)');
  }
  // arched glass roof + panes
  g.strokeStyle = 'rgba(255,250,235,0.75)'; g.lineWidth = 7;
  g.beginPath(); g.arc(400, 470, 395, Math.PI, TAU); g.stroke();
  g.lineWidth = 4; g.strokeStyle = 'rgba(255,250,235,0.5)';
  for (const r of [300, 205]) { g.beginPath(); g.arc(400, 470, r, Math.PI, TAU); g.stroke(); }
  for (let i = 1; i < 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    line(g, 400 + Math.cos(a) * 110, 470 + Math.sin(a) * 110, 400 + Math.cos(a) * 395, 470 + Math.sin(a) * 395, 4, 'rgba(255,250,235,0.45)');
  }
  // sun rays
  g.fillStyle = 'rgba(255,240,200,0.20)';
  poly(g, [[620, 60], [700, 60], [430, 600], [300, 600]], 'rgba(255,240,200,0.16)');
  poly(g, [[560, 40], [600, 40], [200, 600], [120, 600]], 'rgba(255,240,200,0.12)');
  // floor + rug + bench
  g.fillStyle = grad(g, 0, 470, 0, H, [[0, '#a9714b'], [1, '#7d4f30']]); g.fillRect(0, 470, W, 130);
  for (let x = 0; x < W; x += 80) line(g, x, 470, x - 30, H, 3, 'rgba(0,0,0,0.15)');
  ell(g, 400, 552, 250, 40, '#9e4a4a'); ell(g, 400, 552, 218, 32, '#b55a52'); ell(g, 400, 552, 170, 24, '#9e4a4a');
  rr(g, 300, 452, 210, 16, 6, '#6e4526'); rr(g, 316, 468, 14, 42, 4, '#5a3a20'); rr(g, 482, 468, 14, 42, 4, '#5a3a20');
  // background plant silhouettes along the glass
  for (const x of [40, 180, 330, 520, 650, 770]) {
    for (let i = 0; i < 5; i++) leaf(g, x, 478, 62, -Math.PI / 2 + (i - 2) * 0.42, 'rgba(45,95,60,0.75)');
  }
}

function alpineBack(g) {
  // far peaks
  poly(g, [[-20, 420], [150, 190], [320, 420]], '#7d99c4');
  poly(g, [[240, 420], [450, 150], [660, 420]], '#6b8ab5');
  poly(g, [[540, 420], [700, 220], [830, 420]], '#7d99c4');
  for (const [x, y, s] of [[150, 190, 52], [450, 150, 64], [700, 220, 46]]) {
    poly(g, [[x - s, y + s * 1.15], [x, y], [x + s, y + s * 1.15], [x + s * 0.35, y + s * 0.8], [x, y + s * 1.05], [x - s * 0.4, y + s * 0.78]], '#f2f6fc');
  }
  // cable lines
  line(g, -10, 130, 810, 300, 3, 'rgba(20,30,50,0.65)');
  line(g, -10, 152, 810, 322, 3, 'rgba(20,30,50,0.45)');
  line(g, 742, 288, 742, 430, 9, '#4a3a2c'); line(g, 700, 300, 784, 300, 8, '#4a3a2c');
  // snow field
  g.fillStyle = grad(g, 0, 410, 0, H, [[0, '#e8f0fa'], [1, '#c3d4ec']]); g.fillRect(0, 410, W, 190);
  ell(g, 180, 470, 260, 46, 'rgba(255,255,255,0.65)');
  ell(g, 640, 540, 300, 52, 'rgba(255,255,255,0.5)');
  for (const [x, y] of [[120, 540], [300, 575], [520, 560], [700, 500], [430, 585]]) ell(g, x, y, 26, 6, 'rgba(140,165,205,0.35)');
  // distant pines
  for (const [x, s] of [[40, 0.7], [330, 0.55], [600, 0.6], [770, 0.75]]) pineShape(g, x, 440, s, '#33506e');
}

function reefBack(g) {
  // light rays from the surface
  for (const [x, w] of [[140, 90], [360, 130], [600, 80]]) {
    poly(g, [[x, 0], [x + w, 0], [x + w + 130, H], [x + 60, H]], 'rgba(190,240,255,0.10)');
  }
  // rock silhouettes
  ell(g, 60, 560, 190, 120, '#0a2e42'); ell(g, 750, 570, 210, 130, '#0a2e42');
  ell(g, 400, 640, 420, 110, '#0d3a52');
  // sandy floor
  g.fillStyle = grad(g, 0, 520, 0, H, [[0, '#c9b489'], [1, '#a8915f']]);
  g.beginPath(); g.moveTo(0, 545);
  g.quadraticCurveTo(200, 520, 400, 540); g.quadraticCurveTo(620, 558, 800, 535);
  g.lineTo(800, 600); g.lineTo(0, 600); g.fill();
  for (const [x, y] of [[90, 575], [260, 585], [480, 578], [660, 588]]) ell(g, x, y, 30, 5, 'rgba(120,95,55,0.35)');
  // background kelp silhouettes
  for (const x of [30, 770, 520]) kelpShape(g, x, 560, 1.3, 'rgba(16,80,70,0.55)');
  // plankton sparkle (fixed pattern, identical in both pictures)
  g.fillStyle = 'rgba(220,250,255,0.5)';
  for (let i = 0; i < 46; i++) {
    const x = ((i * 173) % 780) + 10, y = ((i * 97) % 480) + 14;
    circ(g, x, y, i % 3 === 0 ? 2.2 : 1.3, 'rgba(220,250,255,0.45)');
  }
}

function balloonsBack(g) {
  // distant dunes + tiny far balloons (fixed)
  ell(g, 120, 470, 340, 110, 'rgba(222,160,90,0.7)');
  ell(g, 700, 480, 360, 120, 'rgba(210,145,80,0.7)');
  for (const [x, y, c] of [[330, 210, '#b5522f'], [575, 90, '#2e7fb8'], [60, 140, '#3e8e5a']]) {
    ell(g, x, y, 17, 21, c); rr(g, x - 6, y + 26, 12, 9, 2, '#6e4526');
    line(g, x - 12, y + 16, x - 5, y + 27, 1.6, 'rgba(80,50,25,0.7)');
    line(g, x + 12, y + 16, x + 5, y + 27, 1.6, 'rgba(80,50,25,0.7)');
  }
  // oasis pond + sand
  g.fillStyle = grad(g, 0, 450, 0, H, [[0, '#eec27f'], [1, '#d9a75e']]); g.fillRect(0, 450, W, 150);
  ell(g, 400, 578, 190, 30, '#3e9e9e'); ell(g, 400, 574, 168, 24, '#57b8b8');
  ell(g, 350, 572, 60, 7, 'rgba(255,255,255,0.35)');
  for (const [x, y] of [[120, 520], [250, 560], [600, 530], [720, 565]]) ell(g, x, y, 34, 6, 'rgba(160,110,55,0.35)');
  // fairground fence
  for (let x = 24; x < W; x += 56) rr(g, x, 438, 8, 34, 3, '#8a5a3b');
  line(g, 0, 452, W, 452, 5, '#a9714b');
}

// ---------- shared shapes ----------
function pineShape(g, x, baseY, s, fill) {
  rr(g, x - 5 * s, baseY - 26 * s, 10 * s, 26 * s, 3, '#5a3a20');
  for (let i = 0; i < 3; i++) {
    const w = (64 - i * 15) * s, y = baseY - 20 * s - i * 44 * s;
    poly(g, [[x - w / 2, y], [x + w / 2, y], [x, y - 58 * s]], fill);
    poly(g, [[x - w * 0.28, y - 30 * s], [x + w * 0.28, y - 30 * s], [x, y - 58 * s]], 'rgba(255,255,255,0.75)');
  }
}
function kelpShape(g, x, baseY, s, fill) {
  g.strokeStyle = fill; g.lineWidth = 13 * s; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, baseY);
  g.bezierCurveTo(x - 26 * s, baseY - 70 * s, x + 26 * s, baseY - 130 * s, x - 6 * s, baseY - 200 * s);
  g.stroke();
  for (let i = 0; i < 4; i++) leaf(g, x + (i % 2 ? 8 : -8) * s, baseY - (40 + i * 42) * s, 34 * s, i % 2 ? -0.5 : Math.PI + 0.5, fill);
}

// ---------- prop painters (x,y = slot centre, p = params) ----------
const PAINT = {
  sun(g, x, y, p) {
    const [core, ray] = PAL.sun[p.c];
    g.save(); g.translate(x, y);
    for (let i = 0; i < 12; i++) {
      g.rotate(TAU / 12);
      poly(g, [[34, -7], [58, 0], [34, 7]], ray);
    }
    g.restore();
    circ(g, x, y, 36, core); circ(g, x, y, 36, 'rgba(255,255,255,0)');
    g.beginPath(); g.arc(x, y, 36, 0, TAU); g.lineWidth = 4; g.strokeStyle = ray; g.stroke();
    circ(g, x - 11, y - 6, 4, '#8a5a12'); circ(g, x + 11, y - 6, 4, '#8a5a12');
    g.beginPath(); g.arc(x, y + 4, 15, 0.25, Math.PI - 0.25); g.lineWidth = 4; g.strokeStyle = '#8a5a12'; g.stroke();
    circ(g, x - 20, y + 6, 6, 'rgba(232,106,146,0.55)'); circ(g, x + 20, y + 6, 6, 'rgba(232,106,146,0.55)');
  },
  moon(g, x, y) {
    circ(g, x, y, 34, '#f7efce');
    circ(g, x + 15, y - 9, 29, '#3a5a8c');
    circ(g, x - 14, y + 10, 5, 'rgba(190,175,130,0.7)'); circ(g, x - 4, y - 16, 4, 'rgba(190,175,130,0.7)');
  },
  stars(g, x, y, p) {
    for (let i = 0; i < p.n; i++) {
      const sx = x + ((i * 67) % 130) - 65, sy = y + ((i * 41) % 64) - 32, r = 5 + (i % 3) * 2;
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU, rad = k % 2 ? r * 0.38 : r;
        const px = sx + Math.cos(a) * rad, py = sy + Math.sin(a) * rad;
        k ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath(); g.fillStyle = '#ffeeb8'; g.fill();
    }
  },
  birds(g, x, y, p) {
    g.strokeStyle = 'rgba(60,45,40,0.85)'; g.lineWidth = 3.4; g.lineCap = 'round';
    for (let i = 0; i < p.n; i++) {
      const bx = x + (i - (p.n - 1) / 2) * 34, by = y + (i % 2 ? 12 : -6), s = 11 - (i % 3);
      g.beginPath(); g.arc(bx - s * 0.7, by, s * 0.75, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      g.beginPath(); g.arc(bx + s * 0.7, by, s * 0.75, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    }
  },
  cloud(g, x, y) {
    for (const [dx, dy, r] of [[-34, 8, 26], [0, -6, 34], [36, 8, 27], [4, 14, 30]])
      circ(g, x + dx, y + dy, r, 'rgba(255,252,246,0.95)');
    ell(g, x, y + 18, 52, 14, 'rgba(255,252,246,0.95)');
  },
  butterfly(g, x, y, p) {
    const [wing, dark] = PAL.butterfly[p.c];
    g.save(); g.translate(x, y); g.scale(p.flip, 1); g.rotate(-0.18);
    ell(g, -17, -13, 19, 13, wing, -0.6); ell(g, 17, -13, 19, 13, wing, 0.6);
    ell(g, -14, 11, 15, 11, wing, 0.5); ell(g, 14, 11, 15, 11, wing, -0.5);
    circ(g, -19, -14, 5, '#fff8ec'); circ(g, 19, -14, 5, '#fff8ec');
    circ(g, -14, 11, 4, dark); circ(g, 14, 11, 4, dark);
    ell(g, 0, 0, 5.5, 19, dark); circ(g, 0, -21, 7, dark);
    line(g, -2, -26, -13, -38, 2.6, dark); line(g, 2, -26, 13, -38, 2.6, dark);
    circ(g, -14, -39, 3.4, dark); circ(g, 14, -39, 3.4, dark);
    g.restore();
  },
  bee(g, x, y) {
    ell(g, x - 6, y - 15, 13, 8, 'rgba(255,255,255,0.75)', -0.5);
    ell(g, x + 9, y - 16, 12, 7, 'rgba(255,255,255,0.65)', 0.5);
    ell(g, x, y, 19, 14, '#f4b942');
    g.save(); g.beginPath(); g.ellipse(x, y, 19, 14, 0, 0, TAU); g.clip();
    rr(g, x - 9, y - 15, 7, 30, 2, '#3a2c1c'); rr(g, x + 4, y - 15, 7, 30, 2, '#3a2c1c');
    g.restore();
    circ(g, x + 17, y - 2, 3, '#3a2c1c');
    poly(g, [[x - 18, y - 4], [x - 27, y], [x - 18, y + 4]], '#3a2c1c');
  },
  hangingPlant(g, x, y, p) {
    const [leafC, bloom] = PAL.hangingPlant[p.c];
    line(g, x, y - 88, x - 26, y - 18, 3, '#6e4526'); line(g, x, y - 88, x + 26, y - 18, 3, '#6e4526'); line(g, x, y - 88, x, y - 20, 3, '#6e4526');
    poly(g, [[x - 32, y - 20], [x + 32, y - 20], [x + 20, y + 22], [x - 20, y + 22]], '#b5522f');
    rr(g, x - 35, y - 28, 70, 13, 5, '#c96f4a');
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.34;
      leaf(g, x, y - 26, 46 + (i % 3) * 10, a, i % 2 ? leafC : '#4c8a5a');
    }
    for (const [dx, dy] of [[-24, -44], [8, -58], [28, -38]]) flower(g, x + dx, y + dy, 9, bloom, '#fff3c9');
    for (const s of [-1, 1]) { // trailing vines
      g.strokeStyle = leafC; g.lineWidth = 3.4;
      g.beginPath(); g.moveTo(x + s * 26, y + 6);
      g.quadraticCurveTo(x + s * 40, y + 34, x + s * 30, y + 58); g.stroke();
      leaf(g, x + s * 36, y + 32, 17, s > 0 ? 0.7 : Math.PI - 0.7, leafC);
      leaf(g, x + s * 30, y + 56, 15, s > 0 ? 1.1 : Math.PI - 1.1, leafC);
    }
  },
  monstera(g, x, y, p) {
    shadow(g, x, y + 62, 52);
    poly(g, [[x - 34, y + 18], [x + 34, y + 18], [x + 26, y + 64], [x - 26, y + 64]], '#4a7d8a');
    rr(g, x - 38, y + 8, 76, 15, 6, '#5a93a3');
    g.save(); g.translate(x, y + 12); g.scale(p.flip, 1);
    for (const [ang, len] of [[-2.25, 74], [-1.75, 92], [-1.25, 96], [-0.8, 80], [-0.35, 62]]) {
      const tx = Math.cos(ang) * len, ty = Math.sin(ang) * len;
      line(g, 0, 0, tx, ty, 5, '#2f6e4f');
      g.save(); g.translate(tx, ty); g.rotate(ang + Math.PI / 2);
      ell(g, 0, 0, 27, 36, '#3e8e5a');
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
        line(g, s * 24, -18 + i * 16, s * 8, -10 + i * 16, 5, 'rgba(0,0,0,0.20)');
      line(g, 0, -34, 0, 34, 3, 'rgba(255,255,255,0.35)');
      g.restore();
    }
    g.restore();
  },
  palmIndoor(g, x, y, p) {
    shadow(g, x, y + 66, 50);
    poly(g, [[x - 30, y + 22], [x + 30, y + 22], [x + 23, y + 66], [x - 23, y + 66]], '#c96f4a');
    rr(g, x - 34, y + 12, 68, 14, 6, '#d98a5f');
    g.save(); g.translate(x, y + 14); g.scale(p.flip, 1);
    g.strokeStyle = '#8a5a3b'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -52, 26, -88); g.stroke();
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.92 + i * 0.31;
      g.strokeStyle = i % 2 ? '#3e8e5a' : '#2f7d4c'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(26, -88);
      g.quadraticCurveTo(26 + Math.cos(a) * 52, -88 + Math.sin(a) * 52 - 14, 26 + Math.cos(a) * 86, -88 + Math.sin(a) * 86 + 26);
      g.stroke();
    }
    circ(g, 18, -80, 8, '#a9714b'); circ(g, 34, -78, 8, '#8a5a3b');
    g.restore();
  },
  cactus(g, x, y, p) {
    const c = PAL.cactus[p.c];
    shadow(g, x, y + 46, 38);
    poly(g, [[x - 27, y + 12], [x + 27, y + 12], [x + 20, y + 48], [x - 20, y + 48]], '#b5522f');
    rr(g, x - 30, y + 3, 60, 13, 5, '#c96f4a');
    rr(g, x - 15, y - 58, 30, 66, 15, c);
    rr(g, x - 38, y - 34, 15, 34, 7, c); rr(g, x - 38, y - 12, 26, 13, 6, c);
    rr(g, x + 24, y - 44, 15, 40, 7, c); rr(g, x + 12, y - 18, 26, 13, 6, c);
    for (const dx of [-7, 0, 7]) line(g, x + dx, y - 52, x + dx, y + 2, 2.4, 'rgba(255,255,255,0.35)');
    flower(g, x, y - 62, 10, '#e86a92', '#ffd166');
  },
  flowerpot(g, x, y, p) {
    const [pot, bloom] = PAL.flowerpot[p.c];
    shadow(g, x, y + 48, 42);
    poly(g, [[x - 32, y + 10], [x + 32, y + 10], [x + 24, y + 50], [x - 24, y + 50]], pot);
    rr(g, x - 36, y, 72, 14, 6, pot);
    for (let i = 0; i < p.n; i++) {
      const a = -Math.PI / 2 + (i - (p.n - 1) / 2) * 0.42;
      const tx = x + Math.cos(a) * 52, ty = y - 6 + Math.sin(a) * 52;
      line(g, x, y + 2, tx, ty, 4, '#2f7d4c');
      leaf(g, x + Math.cos(a) * 26, y - 2 + Math.sin(a) * 26, 20, a + 0.8, '#3e8e5a');
      flower(g, tx, ty, 13, bloom, '#fff3c9');
    }
  },
  wateringCan(g, x, y, p) {
    const c = PAL.wateringCan[p.c];
    shadow(g, x, y + 36, 44);
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    rr(g, -26, -16, 54, 50, 9, c);
    poly(g, [[24, -8], [58, -30], [64, -18], [28, 8]], c);
    ell(g, 62, -24, 10, 7, c, -0.6);
    g.beginPath(); g.arc(-2, -18, 24, Math.PI, TAU); g.lineWidth = 8; g.strokeStyle = c; g.stroke();
    circ(g, 1, 8, 11, 'rgba(255,255,255,0.85)');
    flower(g, 1, 8, 8, '#e86a92', '#ffd166');
    g.restore();
  },
  catSleeping(g, x, y, p) {
    shadow(g, x, y + 30, 56);
    ell(g, x, y + 22, 62, 20, '#7a4e9e'); ell(g, x, y + 18, 54, 17, '#8f63b8');
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    ell(g, 0, 8, 46, 24, '#e8934c');
    for (const dx of [-26, -8, 12]) { g.beginPath(); g.arc(dx, 2, 15, 0.4, 2.2); g.lineWidth = 6; g.strokeStyle = '#c96f2f'; g.stroke(); }
    circ(g, 38, 2, 21, '#f0a35e');
    poly(g, [[24, -12], [28, -30], [38, -15]], '#f0a35e'); poly(g, [[42, -16], [52, -30], [54, -11]], '#f0a35e');
    poly(g, [[27, -15], [29, -25], [35, -16]], '#ffb3c9'); poly(g, [[45, -17], [50, -25], [51, -14]], '#ffb3c9');
    g.beginPath(); g.arc(32, 0, 6, 0.3, Math.PI - 0.6); g.lineWidth = 3; g.strokeStyle = '#7a4a1c'; g.stroke();
    g.beginPath(); g.arc(47, 0, 6, 0.3, Math.PI - 0.6); g.lineWidth = 3; g.stroke();
    circ(g, 40, 8, 3.4, '#e86a92');
    g.strokeStyle = '#e8934c'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-42, 16); g.quadraticCurveTo(-66, 6, -58, -14); g.stroke();
    g.strokeStyle = '#c96f2f'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-62, -2); g.lineTo(-54, -6); g.stroke();
    g.restore();
    g.fillStyle = 'rgba(90,70,120,0.8)'; g.font = 'bold 17px Georgia, serif';
    g.fillText('z', x + 52 * p.flip, y - 30); g.font = 'bold 23px Georgia, serif';
    g.fillText('z', x + 66 * p.flip, y - 50);
  },
  teacup(g, x, y, p) {
    const c = PAL.teacup[p.c];
    shadow(g, x, y + 24, 36);
    ell(g, x, y + 22, 38, 9, '#fff8ec');
    poly(g, [[x - 26, y - 12], [x + 26, y - 12], [x + 19, y + 18], [x - 19, y + 18]], c);
    ell(g, x, y - 12, 26, 7, '#6e4526');
    g.beginPath(); g.arc(x + 30, y + 2, 11, -1.2, 1.2); g.lineWidth = 6; g.strokeStyle = c; g.stroke();
    g.strokeStyle = 'rgba(120,120,140,0.65)'; g.lineWidth = 3.4; g.lineCap = 'round';
    for (const dx of [-10, 6]) {
      g.beginPath(); g.moveTo(x + dx, y - 24);
      g.bezierCurveTo(x + dx - 7, y - 36, x + dx + 7, y - 44, x + dx, y - 56); g.stroke();
    }
  },
  woodSign(g, x, y, p) {
    rr(g, x - 6, y + 6, 12, 52, 4, '#6e4526');
    rr(g, x - 56, y - 30, 112, 42, 9, '#a9714b');
    rr(g, x - 56, y - 30, 112, 42, 9, 'rgba(0,0,0,0)');
    g.beginPath(); g.roundRect(x - 56, y - 30, 112, 42, 9); g.lineWidth = 4; g.strokeStyle = '#7d4f30'; g.stroke();
    circ(g, x - 46, y - 9, 3.4, '#5a3a20'); circ(g, x + 46, y - 9, 3.4, '#5a3a20');
    g.fillStyle = '#fff3d9'; g.font = 'bold 21px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.label, x, y - 8);
    leaf(g, x - 52, y - 32, 26, -2.5, '#3e8e5a'); leaf(g, x + 52, y - 32, 26, -0.65, '#3e8e5a');
  },
  mushrooms(g, x, y, p) {
    for (let i = 0; i < p.n; i++) {
      const mx = x + (i - (p.n - 1) / 2) * 30, s = 1 - (i % 2) * 0.3;
      rr(g, mx - 7 * s, y - 4, 14 * s, 30 * s, 6, '#f3e5cf');
      g.beginPath(); g.arc(mx, y - 2, 24 * s, Math.PI, TAU); g.fillStyle = i % 2 ? '#c96f4a' : '#d64545'; g.fill();
      circ(g, mx - 10 * s, y - 14 * s, 4.4 * s, '#fff8ec'); circ(g, mx + 8 * s, y - 18 * s, 3.6 * s, '#fff8ec');
      circ(g, mx + 1, y - 8 * s, 3 * s, '#fff8ec');
    }
    for (let i = 0; i < 6; i++) leaf(g, x - 52 + i * 20, y + 28, 18, -1.2 + (i % 3) * 0.4, '#3e8e5a');
  },
  cableCar(g, x, y, p) {
    const c = PAL.cableCar[p.c];
    line(g, x, y - 86, x, y - 34, 6, '#33415c');
    line(g, x - 26, y - 86, x + 26, y - 86, 7, '#33415c');
    circ(g, x - 18, y - 88, 7, '#33415c'); circ(g, x + 18, y - 88, 7, '#33415c');
    rr(g, x - 46, y - 38, 92, 76, 14, c);
    rr(g, x - 46, y - 38, 92, 20, 10, 'rgba(255,255,255,0.28)');
    rr(g, x - 36, y - 28, 72, 34, 8, '#d9ecf7');
    line(g, x, y - 28, x, y + 6, 5, c);
    circ(g, x - 18, y - 8, 8, '#f0c8a0'); circ(g, x + 18, y - 8, 8, '#c98d64');
    poly(g, [[x - 27, y - 14], [x - 9, y - 14], [x - 18, y - 26]], '#7a4e9e');
    poly(g, [[x + 9, y - 14], [x + 27, y - 14], [x + 18, y - 26]], '#d64545');
    g.fillStyle = '#fff8ec'; g.font = 'bold 24px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.label, x, y + 24);
  },
  cabin(g, x, y, p) {
    const c = PAL.cabin[p.c];
    shadow(g, x, y + 66, 84);
    rr(g, x - 72, y - 6, 144, 74, 6, c);
    for (let i = 0; i < 4; i++) line(g, x - 72, y + 12 + i * 17, x + 72, y + 12 + i * 17, 3, 'rgba(0,0,0,0.18)');
    poly(g, [[x - 88, y - 2], [x + 88, y - 2], [x, y - 72]], '#5a3a20');
    poly(g, [[x - 88, y - 2], [x + 88, y - 2], [x + 70, y - 16], [x - 70, y - 16]], '#f2f6fc');
    poly(g, [[x - 34, y - 44], [x + 34, y - 44], [x, y - 72]], '#f2f6fc');
    rr(g, x + 44, y - 66, 22, 40, 4, '#7a4a3a'); rr(g, x + 41, y - 72, 28, 10, 4, '#f2f6fc');
    rr(g, x - 18, y + 14, 38, 54, 5, '#4a2f1a');
    circ(g, x + 12, y + 42, 4, '#ffd166');
    rr(g, x - 58, y + 12, 30, 30, 5, '#ffd166'); rr(g, x + 34, y + 12, 30, 30, 5, '#ffd166');
    line(g, x - 43, y + 12, x - 43, y + 42, 4, '#5a3a20'); line(g, x + 49, y + 12, x + 49, y + 42, 4, '#5a3a20');
    line(g, x - 58, y + 27, x - 28, y + 27, 4, '#5a3a20'); line(g, x + 34, y + 27, x + 64, y + 27, 4, '#5a3a20');
  },
  smoke(g, x, y, p) {
    for (let i = 0; i < p.n; i++) {
      const sx = x + i * 15, sy = y - i * 24, r = 11 + i * 5;
      circ(g, sx, sy, r, `rgba(240,244,250,${0.92 - i * 0.13})`);
      circ(g, sx - r * 0.5, sy + 4, r * 0.66, `rgba(225,233,245,${0.85 - i * 0.13})`);
    }
  },
  pine(g, x, y, p) { pineShape(g, x, y + 58, 1.25, '#2c5a44'); },
  snowman(g, x, y, p) {
    const c = PAL.snowman[p.c];
    shadow(g, x, y + 56, 46);
    circ(g, x, y + 32, 34, '#f7fafd'); circ(g, x, y - 12, 25, '#ffffff');
    g.beginPath(); g.arc(x, y + 32, 34, 0, TAU); g.lineWidth = 3; g.strokeStyle = 'rgba(140,165,205,0.5)'; g.stroke();
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    poly(g, [[6, -14], [34, -8], [6, -4]], '#e07a2f');
    circ(g, x * 0 - 8, -20, 3.6, '#2b2b3a'); circ(g, 6, -20, 3.6, '#2b2b3a');
    for (let i = 0; i < 4; i++) circ(g, -9 + i * 6, -2 + (i % 2) * 2, 2.2, '#2b2b3a');
    line(g, -22, 6, -52, -18, 6, '#6e4526'); line(g, -46, -12, -56, -24, 4, '#6e4526');
    line(g, 22, 6, 50, -8, 6, '#6e4526'); line(g, 44, -5, 54, -16, 4, '#6e4526');
    g.restore();
    rr(g, x - 17, y - 52, 34, 22, 5, '#2b2b3a'); rr(g, x - 26, y - 34, 52, 8, 4, '#2b2b3a');
    rr(g, x - 17, y - 38, 34, 7, 3, c);
    rr(g, x - 20, y + 6, 40, 13, 6, c);
    rr(g, x + 8, y + 14, 13, 30, 5, c);
    circ(g, x, y + 30, 4, '#2b2b3a'); circ(g, x, y + 44, 4, '#2b2b3a');
  },
  sled(g, x, y, p) {
    const c = PAL.sled[p.c];
    shadow(g, x, y + 34, 52);
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    for (let i = 0; i < 4; i++) rr(g, -46, -14 + i * 11, 92, 8, 4, i % 2 ? '#a9714b' : '#8a5a3b');
    rr(g, -46, -30, 12, 22, 5, '#8a5a3b');
    g.strokeStyle = c; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-50, 30); g.lineTo(38, 30); g.quadraticCurveTo(60, 30, 58, 8); g.stroke();
    line(g, -36, 16, -36, 30, 6, c); line(g, 24, 16, 24, 30, 6, c);
    g.strokeStyle = '#7a4a1c'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(52, 10); g.quadraticCurveTo(78, 2, 86, 16); g.stroke();
    g.restore();
  },
  skis(g, x, y, p) {
    const c = PAL.skis[p.c];
    for (const dx of [-13, 13]) {
      g.save(); g.translate(x + dx, y); g.rotate(dx < 0 ? 0.16 : -0.1);
      rr(g, -6, -52, 12, 104, 6, c);
      poly(g, [[-6, -52], [6, -52], [0, -68]], c);
      rr(g, -8, -6, 16, 12, 3, '#2b2b3a');
      line(g, 0, -46, 0, 46, 3, 'rgba(255,255,255,0.6)');
      g.restore();
    }
    line(g, x - 34, y - 40, x - 26, y + 48, 4, '#8a5a3b'); circ(g, x - 35, y - 44, 6, '#d64545');
    line(g, x + 36, y - 40, x + 28, y + 48, 4, '#8a5a3b'); circ(g, x + 37, y - 44, 6, '#d64545');
  },
  lampPost(g, x, y, p) {
    const c = PAL.lampPost[p.c];
    const glow = g.createRadialGradient(x, y - 52, 4, x, y - 52, 66);
    glow.addColorStop(0, 'rgba(255,230,160,0.75)'); glow.addColorStop(1, 'rgba(255,230,160,0)');
    g.fillStyle = glow; g.fillRect(x - 70, y - 122, 140, 140);
    rr(g, x - 5, y - 34, 10, 96, 4, '#2b3448');
    rr(g, x - 16, y + 58, 32, 10, 4, '#2b3448');
    poly(g, [[x - 20, y - 66], [x + 20, y - 66], [x, y - 88]], '#2b3448');
    rr(g, x - 15, y - 66, 30, 36, 6, c);
    line(g, x, y - 66, x, y - 30, 4, '#2b3448');
    circ(g, x, y - 92, 5, '#ffd166');
  },
  fox(g, x, y, p) {
    shadow(g, x, y + 34, 46);
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    ell(g, -4, 8, 40, 22, '#e07a2f');
    ell(g, 8, 16, 26, 14, '#f7e8d9');
    circ(g, 36, -12, 20, '#e8934c');
    poly(g, [[22, -24], [24, -44], [34, -28]], '#e8934c');
    poly(g, [[40, -28], [50, -44], [52, -22]], '#e8934c');
    poly(g, [[25, -27], [26, -38], [32, -28]], '#5a3a20');
    poly(g, [[43, -28], [48, -38], [49, -25]], '#5a3a20');
    ell(g, 50, -4, 13, 9, '#f7e8d9'); circ(g, 61, -7, 4, '#2b2b3a');
    circ(g, 38, -16, 3.6, '#2b2b3a');
    for (const dx of [-26, -8, 16, 30]) { rr(g, dx - 5, 20, 10, 18, 4, '#d96f26'); rr(g, dx - 5, 32, 10, 7, 3, '#5a3a20'); }
    g.strokeStyle = '#e07a2f'; g.lineWidth = 17; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-40, 4); g.quadraticCurveTo(-68, -6, -62, -28); g.stroke();
    g.strokeStyle = '#f7e8d9'; g.lineWidth = 13;
    g.beginPath(); g.moveTo(-63, -20); g.quadraticCurveTo(-63, -27, -60, -31); g.stroke();
    g.restore();
  },
  signpost(g, x, y, p) {
    rr(g, x - 6, y - 30, 12, 84, 4, '#6e4526');
    poly(g, [[x - 58, y - 52], [x + 44, y - 52], [x + 62, y - 38], [x + 44, y - 24], [x - 58, y - 24]], '#a9714b');
    g.fillStyle = '#fff3d9'; g.font = 'bold 17px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.label, x - 4, y - 37);
    poly(g, [[x + 44, y - 12], [x - 34, y - 12], [x - 50, y + 1], [x - 34, y + 14], [x + 44, y + 14]], '#8a5a3b');
    g.font = 'bold 15px Georgia, serif'; g.fillText('VILLAGE', x + 2, y + 2);
    circ(g, x, y - 58, 7, '#f2f6fc');
  },
  giftBox(g, x, y, p) {
    const [box, ribbon] = PAL.giftBox[p.c];
    shadow(g, x, y + 30, 36);
    rr(g, x - 30, y - 16, 60, 46, 5, box);
    rr(g, x - 34, y - 28, 68, 15, 5, box);
    rr(g, x - 6, y - 28, 12, 58, 3, ribbon);
    ell(g, x - 13, y - 36, 14, 8, ribbon, -0.5); ell(g, x + 13, y - 36, 14, 8, ribbon, 0.5);
    circ(g, x, y - 33, 6, ribbon);
  },
  wreath(g, x, y, p) {
    const [leafC, berry] = PAL.wreath[p.c];
    g.beginPath(); g.arc(x, y, 24, 0, TAU); g.lineWidth = 15; g.strokeStyle = leafC; g.stroke();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      circ(g, x + Math.cos(a) * 24, y + Math.sin(a) * 24, 4.4, berry);
      leaf(g, x + Math.cos(a) * 30, y + Math.sin(a) * 30, 15, a + 0.7, leafC);
    }
    poly(g, [[x, y + 30], [x - 15, y + 20], [x - 13, y + 38]], '#d64545');
    poly(g, [[x, y + 30], [x + 15, y + 20], [x + 13, y + 38]], '#d64545');
    circ(g, x, y + 29, 5.5, '#b52f2f');
  },
  flag(g, x, y, p) {
    const c = PAL.flag[p.c];
    rr(g, x - 3, y - 52, 7, 104, 3, '#6e4526');
    circ(g, x, y - 56, 6, '#ffd166');
    g.save(); g.translate(x + 4, y - 50); g.scale(p.flip, 1);
    g.beginPath(); g.moveTo(0, 0);
    g.quadraticCurveTo(26, -8, 52, 2); g.quadraticCurveTo(26, 12, 0, 22);
    g.closePath(); g.fillStyle = c; g.fill();
    circ(g, 20, 6, 7, '#fff8ec');
    g.restore();
  },
  submersible(g, x, y, p) {
    const c = PAL.submersible[p.c];
    g.save(); g.translate(x, y);
    ell(g, 0, 0, 78, 40, c);
    ell(g, -8, -12, 60, 24, 'rgba(255,255,255,0.22)');
    poly(g, [[-70, -6], [-104, -34], [-100, 4], [-104, 34], [-70, 10]], c);
    rr(g, -18, -62, 44, 30, 10, c);
    line(g, 8, -62, 8, -84, 6, '#33415c'); line(g, 8, -84, 30, -84, 6, '#33415c');
    circ(g, 34, -84, 6, '#ffd166');
    for (const dx of [-38, 2, 42]) {
      circ(g, dx, -2, 15, '#33415c'); circ(g, dx, -2, 11, '#bfe8f7');
      circ(g, dx - 3, -6, 4, 'rgba(255,255,255,0.8)');
    }
    circ(g, 30, -2, 7, '#f0c8a0');
    rr(g, -52, 26, 104, 10, 5, 'rgba(0,0,0,0.22)');
    g.fillStyle = '#33415c'; g.font = 'bold 19px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.label, -2, 22);
    // headlight beam
    poly(g, [[74, -6], [150, -34], [150, 30], [74, 10]], 'rgba(255,240,180,0.20)');
    g.restore();
    for (let i = 0; i < 5; i++) {
      g.beginPath(); g.arc(x - 108 - i * 13, y + 16 - i * 9, 4 + i * 1.6, 0, TAU);
      g.lineWidth = 2.4; g.strokeStyle = 'rgba(220,250,255,0.75)'; g.stroke();
    }
  },
  turtle(g, x, y, p) {
    g.save(); g.translate(x, y); g.scale(p.flip, 1); g.rotate(-0.08);
    ell(g, -34, 26, 24, 11, '#5a9e6e', 0.6); ell(g, 34, 28, 24, 11, '#5a9e6e', -0.6);
    ell(g, -40, -20, 20, 10, '#6cb381', -0.7); ell(g, 38, -22, 20, 10, '#6cb381', 0.7);
    ell(g, 0, 0, 56, 40, '#3e7d4e');
    ell(g, 0, -4, 44, 30, '#4c9464');
    for (const [dx, dy, r] of [[0, -6, 15], [-26, 6, 12], [26, 6, 12], [-14, -20, 10], [15, -20, 10], [0, 16, 11]]) {
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + 0.5;
        const px = dx + Math.cos(a) * r, py = dy + Math.sin(a) * r * 0.8;
        k ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath(); g.fillStyle = '#2f6e4f'; g.fill();
      g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,255,240,0.4)'; g.stroke();
    }
    circ(g, 62, -8, 15, '#6cb381');
    circ(g, 68, -12, 3.4, '#1d3325');
    g.beginPath(); g.arc(66, -2, 7, 0.3, 2.2); g.lineWidth = 2.6; g.strokeStyle = '#1d3325'; g.stroke();
    poly(g, [[-54, 0], [-72, 6], [-54, 12]], '#5a9e6e');
    g.restore();
  },
  jellyfish(g, x, y, p) {
    const [bell, glow] = PAL.jellyfish[p.c];
    const halo = g.createRadialGradient(x, y, 4, x, y, 58);
    halo.addColorStop(0, 'rgba(255,220,240,0.35)'); halo.addColorStop(1, 'rgba(255,220,240,0)');
    g.fillStyle = halo; g.fillRect(x - 60, y - 60, 120, 140);
    g.strokeStyle = bell; g.lineWidth = 4.4; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const tx = x - 26 + i * 13;
      g.beginPath(); g.moveTo(tx, y + 8);
      g.bezierCurveTo(tx - 10, y + 30, tx + 10, y + 44, tx - 4, y + 66 + (i % 2) * 10);
      g.stroke();
    }
    g.beginPath(); g.arc(x, y + 8, 34, Math.PI, TAU);
    g.quadraticCurveTo(x + 20, y + 20, x, y + 12);
    g.quadraticCurveTo(x - 20, y + 20, x - 34, y + 8);
    g.fillStyle = bell; g.fill();
    ell(g, x - 12, y - 12, 13, 8, glow, -0.5);
    circ(g, x - 10, y - 2, 3.2, 'rgba(60,30,60,0.75)'); circ(g, x + 10, y - 2, 3.2, 'rgba(60,30,60,0.75)');
    g.beginPath(); g.arc(x, y + 3, 7, 0.3, Math.PI - 0.3); g.lineWidth = 2.6; g.strokeStyle = 'rgba(60,30,60,0.75)'; g.stroke();
  },
  fishSchool(g, x, y, p) {
    const c = PAL.fishSchool[p.c];
    for (let i = 0; i < p.n; i++) {
      const fx = x + ((i * 47) % 120) - 60, fy = y + ((i * 31) % 64) - 32;
      const s = 0.8 + (i % 3) * 0.18;
      g.save(); g.translate(fx, fy); g.scale(s, s);
      ell(g, 0, 0, 17, 9, c);
      poly(g, [[-15, 0], [-27, -9], [-27, 9]], c);
      circ(g, 9, -2, 2.6, '#12303f');
      line(g, 3, -8, 3, 8, 3, 'rgba(255,255,255,0.55)');
      g.restore();
    }
  },
  clownfish(g, x, y, p) {
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    ell(g, 0, 0, 30, 19, '#f47c2f');
    poly(g, [[-27, 0], [-46, -15], [-46, 15]], '#f47c2f');
    g.save(); g.beginPath(); g.ellipse(0, 0, 30, 19, 0, 0, TAU); g.clip();
    rr(g, 8, -20, 11, 40, 4, '#fff8ec'); rr(g, -14, -20, 9, 40, 4, '#fff8ec');
    g.restore();
    ell(g, -2, -19, 13, 7, '#e06a1f', -0.3);
    circ(g, 20, -5, 3.6, '#2b1c10');
    g.beginPath(); g.arc(24, 4, 6, 0.4, 2.4); g.lineWidth = 2.6; g.strokeStyle = '#2b1c10'; g.stroke();
    g.restore();
  },
  dome(g, x, y, p) {
    const c = PAL.dome[p.c];
    shadow(g, x, y + 62, 96);
    g.beginPath(); g.arc(x, y + 58, 92, Math.PI, TAU); g.fillStyle = 'rgba(190,232,248,0.42)'; g.fill();
    ell(g, x, y + 56, 88, 13, 'rgba(240,230,205,0.85)'); // dry floor inside the dome
    ell(g, x - 34, y - 6, 30, 15, 'rgba(255,255,255,0.35)', -0.6); // glass sheen
    g.beginPath(); g.arc(x, y + 58, 92, Math.PI, TAU); g.lineWidth = 7; g.strokeStyle = c; g.stroke();
    for (const a of [Math.PI * 1.18, Math.PI * 1.38, Math.PI * 1.62, Math.PI * 1.82]) {
      line(g, x + Math.cos(a) * 30, y + 58 + Math.sin(a) * 30, x + Math.cos(a) * 92, y + 58 + Math.sin(a) * 92, 5, c);
    }
    g.beginPath(); g.arc(x, y + 58, 56, Math.PI, TAU); g.lineWidth = 4; g.strokeStyle = c; g.stroke();
    rr(g, x - 98, y + 52, 196, 18, 7, c);
    // inside: telescope, desk, plant
    line(g, x + 8, y + 44, x + 52, y - 12, 13, '#33415c');
    line(g, x + 44, y - 4, x + 58, y - 20, 17, '#e0a526');
    line(g, x + 14, y + 44, x - 2, y + 56, 6, '#33415c'); line(g, x + 14, y + 44, x + 30, y + 56, 6, '#33415c');
    rr(g, x - 62, y + 30, 44, 8, 3, '#6e4526'); rr(g, x - 58, y + 38, 8, 18, 3, '#5a3a20'); rr(g, x - 30, y + 38, 8, 18, 3, '#5a3a20');
    rr(g, x - 56, y + 18, 16, 12, 2, '#d64545'); rr(g, x - 38, y + 21, 14, 9, 2, '#2e7fb8');
    circ(g, x - 6, y - 34, 13, '#ffd166');
    line(g, x - 6, y - 34, x - 6, y - 42, 3, '#8a5a12'); line(g, x - 6, y - 34, x + 1, y - 30, 3, '#8a5a12');
  },
  porthole(g, x, y, p) {
    const c = PAL.porthole[p.c];
    circ(g, x, y, 26, '#8a6a3a'); circ(g, x, y, 20, c);
    if (p.c !== 3) { ell(g, x - 6, y - 7, 8, 5, 'rgba(255,255,255,0.75)', -0.5); circ(g, x + 5, y + 3, 6, '#f0c8a0'); }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      circ(g, x + Math.cos(a) * 23, y + Math.sin(a) * 23, 2.6, '#5a4526');
    }
  },
  coral(g, x, y, p) {
    const c = PAL.coral[p.c];
    shadow(g, x, y + 46, 48);
    g.strokeStyle = c; g.lineCap = 'round';
    const branch = (bx, by, ang, len, w, depth) => {
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      g.lineWidth = w; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke();
      circ(g, ex, ey, w * 0.62, c);
      if (depth > 0) { branch(ex, ey, ang - 0.55, len * 0.72, w * 0.72, depth - 1); branch(ex, ey, ang + 0.5, len * 0.68, w * 0.72, depth - 1); }
    };
    branch(x, y + 48, -Math.PI / 2, 44, 15, 2);
    branch(x - 26, y + 48, -Math.PI / 2 - 0.4, 32, 11, 1);
    branch(x + 27, y + 48, -Math.PI / 2 + 0.42, 30, 11, 1);
    ell(g, x, y + 50, 44, 11, '#8a7a5a');
  },
  anemone(g, x, y, p) {
    const c = PAL.anemone[p.c];
    ell(g, x, y + 26, 36, 15, '#7a5a8a');
    for (let i = 0; i < p.n + 4; i++) {
      const a = Math.PI + (i / (p.n + 3)) * Math.PI;
      const tx = x + Math.cos(a) * 34, ty = y + 22 + Math.sin(a) * 40;
      g.strokeStyle = c; g.lineWidth = 8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + Math.cos(a) * 12, y + 24);
      g.quadraticCurveTo(x + Math.cos(a) * 30, y + 6, tx, ty); g.stroke();
      circ(g, tx, ty, 5.5, '#fff3f8');
    }
  },
  starfish(g, x, y, p) {
    const c = PAL.starfish[p.c];
    g.save(); g.translate(x, y); g.rotate(0.35);
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU - Math.PI / 2, r = k % 2 ? 15 : 34;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      k ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.fillStyle = c; g.fill();
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.18)'; g.stroke();
    circ(g, 0, 0, 5, 'rgba(255,255,255,0.7)');
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - Math.PI / 2;
      circ(g, Math.cos(a) * 20, Math.sin(a) * 20, 3.4, 'rgba(255,255,255,0.65)');
    }
    g.restore();
  },
  treasureChest(g, x, y, p) {
    shadow(g, x, y + 40, 52);
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    rr(g, -46, -2, 92, 42, 7, '#7a4a26');
    g.beginPath(); g.arc(0, -2, 46, Math.PI, TAU); g.fillStyle = '#8a5a30'; g.fill();
    for (const dx of [-32, 0, 32]) rr(g, dx - 6, -44, 12, 84, 4, '#5a3a20');
    rr(g, -48, -8, 96, 12, 5, '#e0a526');
    rr(g, -11, -14, 22, 28, 5, '#ffd166');
    circ(g, 0, -2, 5.5, '#8a5a12'); rr(g, -2.5, 0, 5, 9, 2, '#8a5a12');
    for (const [dx, dy] of [[-56, 34], [52, 36], [-40, 42], [38, 44]]) circ(g, dx, dy, 8, '#ffd166');
    g.restore();
  },
  anchor(g, x, y, p) {
    g.save(); g.translate(x, y); g.rotate(p.flip * 0.22);
    g.strokeStyle = '#4a5568'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.arc(0, -38, 13, 0, TAU); g.stroke();
    line(g, 0, -26, 0, 42, 10, '#4a5568');
    line(g, -26, -12, 26, -12, 9, '#4a5568');
    g.beginPath(); g.arc(0, 2, 40, Math.PI * 0.12, Math.PI * 0.88); g.lineWidth = 10; g.stroke();
    poly(g, [[-46, 18], [-30, 30], [-52, 36]], '#4a5568');
    poly(g, [[46, 18], [30, 30], [52, 36]], '#4a5568');
    g.strokeStyle = 'rgba(200,170,110,0.9)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(6, -44); g.quadraticCurveTo(34, -30, 30, -6); g.stroke();
    g.restore();
  },
  bubbles(g, x, y, p) {
    for (let i = 0; i < p.n; i++) {
      const bx = x + ((i * 29) % 56) - 28, by = y + 34 - i * 19, r = 7 + (i % 3) * 3.4;
      g.beginPath(); g.arc(bx, by, r, 0, TAU);
      g.fillStyle = 'rgba(200,240,255,0.28)'; g.fill();
      g.lineWidth = 2.4; g.strokeStyle = 'rgba(230,250,255,0.85)'; g.stroke();
      circ(g, bx - r * 0.35, by - r * 0.35, r * 0.22, 'rgba(255,255,255,0.9)');
    }
  },
  seahorse(g, x, y, p) {
    const c = PAL.seahorse[p.c];
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    g.strokeStyle = c; g.lineWidth = 17; g.lineCap = 'round';
    g.beginPath(); g.moveTo(6, -34);
    g.bezierCurveTo(-16, -14, 16, 2, 4, 24);
    g.bezierCurveTo(-4, 40, 12, 48, 22, 40);
    g.stroke();
    ell(g, 12, -38, 17, 13, c, 0.4);
    rr(g, 22, -42, 24, 9, 4, c);
    circ(g, 14, -42, 3.6, '#2b1c10');
    for (let i = 0; i < 4; i++) poly(g, [[-6 + i * 2, -30 + i * 17], [-22, -22 + i * 17], [-4, -14 + i * 17]], c);
    ell(g, -14, -2, 15, 8, 'rgba(255,255,255,0.55)', -0.7);
    for (let i = 0; i < 4; i++) line(g, -4, -22 + i * 16, 12, -18 + i * 16, 3, 'rgba(0,0,0,0.18)');
    g.restore();
  },
  shell(g, x, y, p) {
    const [base, stripe] = PAL.shell[p.c];
    g.save(); g.translate(x, y);
    g.beginPath(); g.moveTo(0, 24);
    g.bezierCurveTo(-40, 10, -36, -30, 0, -34);
    g.bezierCurveTo(36, -30, 40, 10, 0, 24);
    g.fillStyle = base; g.fill();
    for (let i = -2; i <= 2; i++) {
      g.beginPath(); g.moveTo(0, 22);
      g.quadraticCurveTo(i * 13, -6, i * 15, -30 + Math.abs(i) * 5);
      g.lineWidth = 5; g.strokeStyle = stripe; g.stroke();
    }
    ell(g, 0, 24, 15, 8, stripe);
    g.restore();
  },
  kelp(g, x, y, p) { kelpShape(g, x, y + 90, 1.05, '#1d7a5f'); },
  balloon(g, x, y, p) {
    const [main, alt] = PAL.balloon[p.c];
    g.save(); g.translate(x, y);
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.ellipse(0, -18, 54, 62, 0, 0, TAU);
      g.save(); g.clip();
      rr(g, i * 22 - 11, -84, 22, 134, 4, i % 2 ? alt : main);
      g.restore();
    }
    g.beginPath(); g.ellipse(0, -18, 54, 62, 0, 0, TAU);
    g.lineWidth = 3.4; g.strokeStyle = 'rgba(80,40,20,0.35)'; g.stroke();
    ell(g, -20, -48, 15, 24, 'rgba(255,255,255,0.35)', -0.4);
    g.fillStyle = '#fff8ec'; g.font = 'bold 30px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.label, 0, -14);
    line(g, -34, 32, -15, 62, 3.4, '#6e4526'); line(g, 34, 32, 15, 62, 3.4, '#6e4526');
    line(g, -12, 42, -13, 62, 3, '#6e4526'); line(g, 12, 42, 13, 62, 3, '#6e4526');
    rr(g, -19, 60, 38, 30, 5, '#a9714b');
    for (let i = 0; i < 3; i++) line(g, -19, 69 + i * 9, 19, 69 + i * 9, 3, 'rgba(0,0,0,0.22)');
    circ(g, 0, 56, 9, '#f0c8a0');
    poly(g, [[-11, 52], [11, 52], [0, 38]], '#d64545');
    g.restore();
  },
  tent(g, x, y, p) {
    const [canvas, trim] = PAL.tent[p.c];
    shadow(g, x, y + 58, 72);
    poly(g, [[x - 78, y + 58], [x + 78, y + 58], [x, y - 62]], canvas);
    poly(g, [[x - 78, y + 58], [x, y - 62], [x, y + 58]], 'rgba(0,0,0,0.07)');
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      line(g, x + (t - 0.5) * 150, y + 58, x, y - 62, 3, 'rgba(120,90,60,0.35)');
    }
    poly(g, [[x - 26, y + 58], [x + 26, y + 58], [x, y - 6]], '#4a3423');
    poly(g, [[x - 26, y + 58], [x, y - 6], [x - 4, y + 58]], trim);
    line(g, x, y - 62, x, y - 88, 5, '#6e4526');
    poly(g, [[x, y - 88], [x + 34, y - 79], [x, y - 69]], trim);
    if (p.label) {
      rr(g, x - 34, y + 16, 68, 26, 6, '#fff8ec');
      g.fillStyle = '#6e4526'; g.font = 'bold 17px Georgia, serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(p.label, x, y + 30);
    }
    for (const s of [-1, 1]) { line(g, x + s * 70, y + 40, x + s * 92, y + 60, 3, '#8a6a4a'); circ(g, x + s * 93, y + 61, 4, '#6e4526'); }
  },
  camel(g, x, y, p) {
    const c = PAL.camel[p.c];
    shadow(g, x, y + 58, 66);
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    for (const dx of [-38, -22, 26, 42]) {
      rr(g, dx - 6, 14, 12, 46, 6, c);
      ell(g, dx, 60, 11, 5, '#8a5a3b');
    }
    ell(g, 0, 2, 56, 30, c);
    ell(g, -16, -26, 24, 20, c); ell(g, 18, -27, 22, 19, c);
    rr(g, -30, -34, 62, 22, 9, '#b5522f');
    for (let i = 0; i < 4; i++) circ(g, -20 + i * 14, -23, 4.4, '#ffd166');
    g.strokeStyle = c; g.lineWidth = 19; g.lineCap = 'round';
    g.beginPath(); g.moveTo(46, -8); g.quadraticCurveTo(66, -34, 70, -58); g.stroke();
    ell(g, 78, -62, 19, 12, c, 0.25);
    ell(g, 93, -56, 10, 7, '#e0c09a');
    circ(g, 74, -68, 3.6, '#2b1c10');
    poly(g, [[62, -70], [66, -84], [72, -70]], c);
    line(g, 70, -50, 66, -28, 4, '#d64545'); circ(g, 66, -24, 5.5, '#ffd166');
    g.strokeStyle = c; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-54, -4); g.quadraticCurveTo(-70, 14, -64, 34); g.stroke();
    circ(g, -63, 38, 6, '#8a5a3b');
    g.restore();
  },
  palmOasis(g, x, y, p) {
    shadow(g, x, y + 78, 44);
    g.save(); g.translate(x, y + 78); g.scale(p.flip, 1);
    g.strokeStyle = '#8a5a3b'; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-8, -70, 14, -128); g.stroke();
    for (const t of [0.25, 0.5, 0.75]) line(g, -10 + t * 16, -t * 128, 8 + t * 16, -t * 128 - 6, 4, 'rgba(0,0,0,0.2)');
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * 0.95 + i * 0.27;
      g.strokeStyle = i % 2 ? '#2f8e5a' : '#3ea868'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(14, -128);
      g.quadraticCurveTo(14 + Math.cos(a) * 58, -128 + Math.sin(a) * 58 - 16, 14 + Math.cos(a) * 94, -128 + Math.sin(a) * 94 + 34);
      g.stroke();
    }
    circ(g, 4, -118, 9, '#a9714b'); circ(g, 24, -116, 9, '#8a5a3b'); circ(g, 14, -108, 8, '#c98d4b');
    g.restore();
  },
  bunting(g, x, y, p) {
    const cols = PAL.bunting[p.c];
    line(g, x - 96, y - 34, x - 96, y + 52, 6, '#6e4526');
    line(g, x + 96, y - 34, x + 96, y + 52, 6, '#6e4526');
    g.strokeStyle = '#6e4526'; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(x - 96, y - 32);
    g.quadraticCurveTo(x, y + 16, x + 96, y - 32); g.stroke();
    for (let i = 0; i < p.n; i++) {
      const t = (i + 0.5) / p.n;
      const fx = x - 96 + t * 192;
      const fy = (1 - t) * (1 - t) * (y - 32) + 2 * (1 - t) * t * (y + 16) + t * t * (y - 32);
      poly(g, [[fx - 13, fy], [fx + 13, fy], [fx, fy + 30]], cols[i % 3]);
    }
  },
  lanternString(g, x, y, p) {
    const c = PAL.lanternString[p.c];
    g.strokeStyle = 'rgba(90,60,35,0.8)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x - 84, y - 30);
    g.quadraticCurveTo(x, y + 12, x + 84, y - 30); g.stroke();
    for (let i = 0; i < p.n; i++) {
      const t = (i + 0.5) / p.n;
      const fx = x - 84 + t * 168;
      const fy = (1 - t) * (1 - t) * (y - 30) + 2 * (1 - t) * t * (y + 12) + t * t * (y - 30);
      const glow = g.createRadialGradient(fx, fy + 20, 2, fx, fy + 20, 34);
      glow.addColorStop(0, 'rgba(255,225,150,0.55)'); glow.addColorStop(1, 'rgba(255,225,150,0)');
      g.fillStyle = glow; g.fillRect(fx - 36, fy - 14, 72, 72);
      line(g, fx, fy, fx, fy + 8, 3, '#6e4526');
      ell(g, fx, fy + 22, 14, 16, c);
      line(g, fx - 13, fy + 14, fx + 13, fy + 14, 2.6, 'rgba(0,0,0,0.2)');
      line(g, fx - 14, fy + 22, fx + 14, fy + 22, 2.6, 'rgba(0,0,0,0.2)');
      line(g, fx - 13, fy + 30, fx + 13, fy + 30, 2.6, 'rgba(0,0,0,0.2)');
      rr(g, fx - 6, fy + 4, 12, 6, 2, '#6e4526'); rr(g, fx - 6, fy + 35, 12, 6, 2, '#6e4526');
    }
  },
  kite(g, x, y, p) {
    const [a, b] = PAL.kite[p.c];
    g.save(); g.translate(x, y); g.scale(p.flip, 1); g.rotate(0.16);
    poly(g, [[0, -44], [32, 0], [0, 52], [-32, 0]], a);
    poly(g, [[0, -44], [32, 0], [0, 0]], b);
    poly(g, [[0, 52], [-32, 0], [0, 0]], b);
    line(g, 0, -44, 0, 52, 3, 'rgba(0,0,0,0.25)'); line(g, -32, 0, 32, 0, 3, 'rgba(0,0,0,0.25)');
    g.strokeStyle = 'rgba(90,60,35,0.8)'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(0, 52); g.quadraticCurveTo(-18, 84, 4, 112); g.stroke();
    for (const [tx, ty] of [[-8, 72], [-4, 92], [3, 108]]) {
      poly(g, [[tx, ty], [tx - 13, ty - 7], [tx - 11, ty + 7]], a);
      poly(g, [[tx, ty], [tx + 13, ty - 7], [tx + 11, ty + 7]], b);
    }
    g.restore();
  },
  dog(g, x, y, p) {
    shadow(g, x, y + 34, 44);
    g.save(); g.translate(x, y); g.scale(p.flip, 1);
    for (const dx of [-24, -10, 16, 28]) rr(g, dx - 5, 12, 10, 24, 5, '#c98d4b');
    ell(g, 0, 2, 38, 21, '#e0aa6e');
    ell(g, -8, -6, 17, 12, '#b5522f');
    circ(g, 38, -14, 18, '#e8b87e');
    ell(g, 30, -26, 8, 15, '#8a5a3b', 0.5);
    ell(g, 52, -8, 11, 8, '#f7e8d9'); circ(g, 61, -11, 4, '#2b1c10');
    circ(g, 42, -18, 3.6, '#2b1c10');
    ell(g, 54, 2, 6, 9, '#e86a92', 0.3);
    rr(g, 24, -2, 22, 8, 4, '#d64545'); circ(g, 36, 8, 5, '#ffd166');
    g.strokeStyle = '#e0aa6e'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-36, -6); g.quadraticCurveTo(-56, -20, -52, -38); g.stroke();
    g.restore();
  },
  crates(g, x, y, p) {
    shadow(g, x, y + 42, 52);
    const crate = (cx, cy, s) => {
      rr(g, cx - 26 * s, cy - 26 * s, 52 * s, 52 * s, 5, '#b5834d');
      g.beginPath(); g.roundRect(cx - 26 * s, cy - 26 * s, 52 * s, 52 * s, 5);
      g.lineWidth = 4; g.strokeStyle = '#8a5f33'; g.stroke();
      line(g, cx - 26 * s, cy - 26 * s, cx + 26 * s, cy + 26 * s, 4, '#8a5f33');
      line(g, cx + 26 * s, cy - 26 * s, cx - 26 * s, cy + 26 * s, 4, '#8a5f33');
    };
    crate(x - 28, y + 14, 1);
    if (p.n >= 2) crate(x + 28, y + 14, 1);
    if (p.n >= 3) crate(x, y - 34, 0.92);
    if (p.n >= 4) crate(x + 58, y - 20, 0.8);
    circ(g, x - 28, y - 16, 9, '#d64545'); circ(g, x - 12, y - 18, 9, '#e86a92'); circ(g, x - 20, y - 26, 9, '#f4b942');
  },
  well(g, x, y) {
    shadow(g, x, y + 40, 44);
    rr(g, x - 36, y, 72, 42, 8, '#9a8a7a');
    for (let i = 0; i < 3; i++) line(g, x - 36, y + 13 + i * 13, x + 36, y + 13 + i * 13, 3, 'rgba(0,0,0,0.22)');
    ell(g, x, y + 2, 36, 11, '#6e5f4f'); ell(g, x, y, 29, 8, '#2e6e8e');
    rr(g, x - 40, y - 52, 9, 56, 4, '#6e4526'); rr(g, x + 31, y - 52, 9, 56, 4, '#6e4526');
    poly(g, [[x - 50, y - 48], [x + 50, y - 48], [x, y - 82]], '#b5522f');
    line(g, x - 31, y - 44, x + 31, y - 44, 6, '#8a5a3b');
    line(g, x, y - 44, x, y - 18, 3, '#5a4526');
    poly(g, [[x - 13, y - 18], [x + 13, y - 18], [x + 9, y + 2], [x - 9, y + 2]], '#7a8a9a');
  },
};

// Grain + vignette, identical for both pictures (fixed pattern, seeded by
// position only — it must never become an accidental difference).
function finish(g, scene) {
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, scene.id === 'reef' || scene.id === 'alpine' ? 'rgba(8,16,36,0.34)' : 'rgba(74,38,18,0.26)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 260; i++) {
    const x = (i * 271) % W, y = (i * 149) % H;
    g.fillRect(x, y, 2, 2);
  }
  g.fillStyle = 'rgba(30,18,10,0.05)';
  for (let i = 0; i < 200; i++) {
    const x = (i * 337 + 90) % W, y = (i * 197 + 40) % H;
    g.fillRect(x, y, 2, 2);
  }
}

// Render one picture: backdrop, then every slot whose params say present,
// in slot order (painters' order is part of the scene definition).
export function drawPicture(g, scene, paramsById) {
  g.save();
  g.beginPath(); g.rect(0, 0, W, H); g.clip();
  backdrop(g, scene);
  for (const s of scene.slots) {
    const p = paramsById[s.id];
    if (!p || !p.on) continue;
    g.save();
    g.translate(s.x + p.dx, s.y + p.dy);
    g.scale(p.s, p.s);
    g.translate(-(s.x + p.dx), -(s.y + p.dy));
    PAINT[s.kind](g, s.x + p.dx, s.y + p.dy, p);
    g.restore();
  }
  finish(g, scene);
  g.restore();
}
