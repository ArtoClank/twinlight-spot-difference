// Twinlight — scene definitions and seeded difference generation.
//
// Every scene is a list of "slots": one drawable thing at a fixed place with
// a small parameter bag (present?, palette index, offset, scale, facing,
// count, label). Picture A renders the base parameters; picture B renders
// the same slots with a declared list of mutations applied. Because B is
// built from A plus that list — never drawn separately — the answer key is
// exact by construction: the differences ARE the mutations, no more, no less.
//
// This module is pure data + math (no DOM, no canvas) so the test script can
// import it in Node and prove the invariants over thousands of seeds.

export const W = 800; // picture coordinate space, both pictures
export const H = 600;

// Deterministic PRNG (mulberry32): same seed, same level, on every machine.
export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// A slot: id, kind (art.js knows how to draw it), centre x/y, hit radius r,
// and base params. `can` lists the mutation types that make sense for it.
//   vanish  present in A, gone in B        appear  absent in A, present in B
//   colour  palette index changes          move    offset by a clear step
//   size    scale up/down                  flip    mirrored facing
//   count   one more / one fewer of a group
//   label   a number or word changes
function slot(id, kind, x, y, r, can, params = {}) {
  return { id, kind, x, y, r, can, params: { on: true, c: 0, dx: 0, dy: 0, s: 1, flip: 1, n: 3, label: '', ...params } };
}

export const SCENES = [
  {
    id: 'glasshouse',
    name: 'The Glasshouse at Dawn',
    tag: 'First light through the panes, and something has already changed.',
    sky: ['#f7d9a8', '#f3b98a', '#e8907c'],
    slots: [
      slot('sun', 'sun', 648, 118, 58, ['size', 'colour']),
      slot('birds', 'birds', 238, 96, 52, ['count', 'move']),
      slot('cloud-l', 'cloud', 120, 150, 54, ['vanish', 'move']),
      slot('cloud-r', 'cloud', 470, 78, 46, ['appear'], { on: false }),
      slot('butterfly-a', 'butterfly', 330, 250, 40, ['colour', 'flip', 'move']),
      slot('butterfly-b', 'butterfly', 560, 300, 36, ['vanish', 'colour'], { c: 1 }),
      slot('hanging-fern', 'hangingPlant', 150, 210, 48, ['size', 'vanish']),
      slot('hanging-orchid', 'hangingPlant', 660, 230, 46, ['colour'], { c: 2 }),
      slot('monstera', 'monstera', 118, 440, 66, ['size', 'flip']),
      slot('palm', 'palmIndoor', 688, 430, 64, ['flip', 'size']),
      slot('cactus', 'cactus', 262, 478, 44, ['colour', 'vanish']),
      slot('flowerpot', 'flowerpot', 420, 486, 46, ['colour', 'count'], { n: 5 }),
      slot('watering-can', 'wateringCan', 540, 500, 44, ['colour', 'flip']),
      slot('cat', 'catSleeping', 352, 540, 52, ['flip', 'vanish']),
      slot('teacup', 'teacup', 618, 528, 36, ['appear', 'colour'], { on: false }),
      slot('sign', 'woodSign', 452, 356, 50, ['label'], { label: 'FERNS' }),
      slot('mushrooms', 'mushrooms', 196, 548, 42, ['count'], { n: 4 }),
      slot('bee', 'bee', 486, 196, 34, ['move', 'vanish']),
    ],
  },
  {
    id: 'alpine',
    name: 'Last Cable Car Up',
    tag: 'Snow, lamplight, and the final car climbing into the blue hour.',
    sky: ['#2e4a7a', '#5b7fb8', '#c8d8ee'],
    slots: [
      slot('moon', 'moon', 118, 96, 46, ['size', 'vanish']),
      slot('stars', 'stars', 420, 84, 60, ['count'], { n: 7 }),
      slot('cablecar', 'cableCar', 520, 210, 62, ['colour', 'move', 'label'], { label: '7' }),
      slot('cablecar-far', 'cableCar', 250, 300, 44, ['vanish', 'colour'], { c: 1, s: 0.62, label: '3' }),
      slot('cabin', 'cabin', 196, 452, 78, ['colour']),
      slot('chimney-smoke', 'smoke', 268, 352, 40, ['count', 'vanish'], { n: 4 }),
      slot('pine-l', 'pine', 76, 470, 54, ['size', 'vanish']),
      slot('pine-r', 'pine', 716, 462, 58, ['size', 'flip']),
      slot('snowman', 'snowman', 392, 492, 50, ['colour', 'flip']),
      slot('sled', 'sled', 548, 528, 48, ['colour', 'flip']),
      slot('skis', 'skis', 322, 540, 40, ['vanish', 'colour']),
      slot('lamp', 'lampPost', 648, 430, 46, ['colour', 'vanish']),
      slot('fox', 'fox', 470, 452, 46, ['flip', 'move']),
      slot('signpost', 'signpost', 142, 548, 42, ['label'], { label: 'SUMMIT' }),
      slot('gift', 'giftBox', 706, 548, 36, ['appear', 'colour'], { on: false }),
      slot('wreath', 'wreath', 196, 430, 34, ['vanish', 'colour']),
      slot('birds-alp', 'birds', 640, 110, 44, ['count'], { n: 4 }),
      slot('flag', 'flag', 760, 300, 38, ['colour', 'flip']),
    ],
  },
  {
    id: 'reef',
    name: 'The Sunken Observatory',
    tag: 'A brass dome on the reef floor. The fish have rearranged things.',
    sky: ['#0d3b57', '#14607f', '#2a93a8'],
    slots: [
      slot('sub', 'submersible', 590, 150, 72, ['colour', 'label', 'move'], { label: 'N-9' }),
      slot('turtle', 'turtle', 210, 170, 60, ['flip', 'move']),
      slot('jelly-a', 'jellyfish', 392, 130, 44, ['colour', 'size']),
      slot('jelly-b', 'jellyfish', 118, 300, 40, ['vanish', 'colour'], { c: 1 }),
      slot('fish-school', 'fishSchool', 300, 300, 64, ['count', 'colour'], { n: 6 }),
      slot('clownfish', 'clownfish', 520, 330, 42, ['flip', 'vanish']),
      slot('dome', 'dome', 400, 470, 86, ['colour']),
      slot('porthole-light', 'porthole', 326, 492, 34, ['colour', 'vanish']),
      slot('coral-l', 'coral', 110, 500, 56, ['colour', 'size']),
      slot('coral-r', 'coral', 690, 506, 54, ['colour', 'vanish'], { c: 1 }),
      slot('anemone', 'anemone', 238, 540, 42, ['colour', 'count'], { n: 5 }),
      slot('starfish', 'starfish', 560, 548, 38, ['colour', 'appear'], { on: false }),
      slot('treasure', 'treasureChest', 648, 420, 48, ['vanish', 'flip']),
      slot('anchor', 'anchor', 150, 410, 46, ['flip', 'vanish']),
      slot('bubbles', 'bubbles', 470, 220, 44, ['count'], { n: 5 }),
      slot('seahorse', 'seahorse', 716, 300, 38, ['flip', 'colour']),
      slot('shell', 'shell', 330, 556, 36, ['appear', 'colour'], { on: false }),
      slot('kelp', 'kelp', 62, 380, 44, ['size', 'vanish']),
    ],
  },
  {
    id: 'balloons',
    name: 'Balloon Fair over the Oasis',
    tag: 'Dawn launch at the fair. Count the balloons twice.',
    sky: ['#f2a65a', '#f7c873', '#fbe3ae'],
    slots: [
      slot('balloon-big', 'balloon', 210, 190, 76, ['colour', 'label'], { label: '★' }),
      slot('balloon-mid', 'balloon', 470, 140, 60, ['colour', 'size'], { c: 1, label: '◆' }),
      slot('balloon-far', 'balloon', 650, 230, 50, ['vanish', 'colour'], { c: 2, s: 0.8, label: '●' }),
      slot('balloon-tiny', 'balloon', 96, 330, 40, ['appear', 'colour'], { on: false, c: 3, s: 0.55, label: '▲' }),
      slot('sun-fair', 'sun', 726, 92, 50, ['size', 'colour']),
      slot('birds-fair', 'birds', 350, 84, 48, ['count'], { n: 5 }),
      slot('tent-a', 'tent', 150, 480, 68, ['colour', 'label'], { label: 'TEA' }),
      slot('tent-b', 'tent', 640, 486, 64, ['colour'], { c: 1 }),
      slot('camel', 'camel', 400, 500, 64, ['flip', 'colour']),
      slot('palm-l', 'palmOasis', 66, 430, 56, ['flip', 'size']),
      slot('palm-r', 'palmOasis', 748, 420, 54, ['vanish', 'flip']),
      slot('bunting', 'bunting', 400, 356, 66, ['colour', 'count'], { n: 7 }),
      slot('lanterns', 'lanternString', 252, 392, 52, ['count', 'colour'], { n: 4 }),
      slot('crates', 'crates', 540, 548, 44, ['count', 'vanish'], { n: 3 }),
      slot('kite', 'kite', 560, 300, 42, ['colour', 'flip']),
      slot('dog', 'dog', 258, 540, 42, ['flip', 'vanish']),
      slot('well', 'well', 706, 556, 40, ['appear', 'colour'], { on: false }),
      slot('flag-fair', 'flag', 452, 440, 36, ['colour', 'flip']),
    ],
  },
];

// Campaign: 16 levels, scenes rotate, differences climb 5 -> 11 and the
// mutations get subtler (early levels favour vanish/colour, late levels
// allow move/flip/count at smaller steps — see subtlety below).
export const LEVELS = [];
for (let i = 0; i < 16; i++) {
  LEVELS.push({
    n: i + 1,
    scene: i % SCENES.length,
    diffs: Math.min(5 + Math.floor(i / 2), 11),
    subtle: i / 15, // 0 = obvious changes, 1 = sly ones
    time: 150 - i * 3, // timed-mode seconds
  });
}

const LABEL_SWAPS = {
  FERNS: 'MOSS', SUMMIT: 'VALLEY', TEA: 'PIE', '7': '9', '3': '8', 'N-9': 'N-6',
  '★': '☾', '◆': '✚', '●': '■', '▲': '▼',
};

// Apply one mutation to a params bag, returning a NEW bag (inputs untouched).
// `subtle` in [0,1] shrinks move/size steps; steps stay clearly visible.
export function mutate(params, type, rand, subtle = 0) {
  const p = { ...params };
  const dir = rand() < 0.5 ? -1 : 1;
  switch (type) {
    case 'vanish': p.on = false; break;
    case 'appear': p.on = true; break;
    case 'colour': p.c = (p.c + 1 + Math.floor(rand() * 2)) % 4; break;
    case 'move': {
      const step = Math.round(56 - subtle * 22); // 56 -> 34 px, still unmissable once seen
      if (rand() < 0.6) p.dx += dir * step; else p.dy += dir * Math.round(step * 0.7);
      break;
    }
    case 'size': p.s = +(p.s * (dir > 0 ? 1.32 - subtle * 0.1 : 0.74 + subtle * 0.06)).toFixed(3); break;
    case 'flip': p.flip = -p.flip; break;
    case 'count': p.n = Math.max(1, p.n + (rand() < 0.5 ? -1 : 1) * (p.n <= 2 ? 1 : (rand() < 0.4 ? 2 : 1))); if (p.n === params.n) p.n += 1; break;
    case 'label': p.label = LABEL_SWAPS[p.label] ?? (p.label + '!'); break;
    default: throw new Error('unknown mutation ' + type);
  }
  return p;
}

const TYPE_WEIGHT = { vanish: 3, appear: 3, colour: 3, label: 2, count: 2, size: 2, flip: 1.4, move: 1.4 };

// Build one level: choose `diffs` slots (hit zones kept apart so a click can
// never be ambiguous), mutate each once. Returns everything the game and the
// tests need: base params per slot, B params per slot, and the answer key.
export function buildLevel(sceneIdx, diffs, seed, subtle = 0) {
  const scene = SCENES[sceneIdx];
  const rand = rng(seed);
  const order = scene.slots.map((s, i) => [rand(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => scene.slots[i]);
  const chosen = [];
  for (const s of order) {
    if (chosen.length >= diffs) break;
    // keep hit circles from overlapping: centres at least (r1+r2)*0.72 apart
    if (chosen.every((c) => Math.hypot(c.x - s.x, c.y - s.y) > (c.r + s.r) * 0.72)) chosen.push(s);
  }
  // Extremely defensive: if spacing starved us (it should not), top up.
  for (const s of order) { if (chosen.length >= diffs) break; if (!chosen.includes(s)) chosen.push(s); }

  const base = {}, alt = {}, answers = [];
  for (const s of scene.slots) { base[s.id] = { ...s.params }; alt[s.id] = { ...s.params }; }
  for (const s of chosen) {
    const types = s.can;
    let total = 0; const weights = types.map((t) => { const w = TYPE_WEIGHT[t] * (subtle > 0.6 && (t === 'flip' || t === 'move') ? 1.8 : 1); total += w; return w; });
    let pick = rand() * total, type = types[types.length - 1];
    for (let i = 0; i < types.length; i++) { pick -= weights[i]; if (pick <= 0) { type = types[i]; break; } }
    alt[s.id] = mutate(base[s.id], type, rand, subtle);
    // Hit centre follows a moved prop halfway so clicking either picture's
    // version of the thing counts.
    const hx = s.x + (alt[s.id].dx - base[s.id].dx) / 2;
    const hy = s.y + (alt[s.id].dy - base[s.id].dy) / 2;
    answers.push({ id: s.id, kind: s.kind, type, x: hx, y: hy, r: s.r, found: false });
  }
  return { scene, base, alt, answers, seed, diffs };
}

// Daily hunt: same level for everyone on a given date, scene rotates by day.
export function dailyLevel(dateStr) {
  const seed = hashSeed('twinlight-daily-' + dateStr);
  const dayNum = Math.floor(Date.parse(dateStr + 'T00:00:00Z') / 86400000);
  return buildLevel(((dayNum % 4) + 4) % 4, 8, seed, 0.45);
}
