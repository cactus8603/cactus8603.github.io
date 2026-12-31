/* The street in the header, and a small event-camera model.
   Everything here is drawn in code: no image is downloaded.
   Units: the world is 1000 units from the top of the scene to the bottom edge
   of the picture. Buildings stand on y = 700, the road starts at y = 770. */
(function (root) {
'use strict';

/* Cityscapes label colours, used for the "Labels" view */
const CLASS = {
  road: '#804080', sidewalk: '#f423e8', building: '#464646', pole: '#999999',
  light: '#faaa1e', sign: '#dcdc00', veg: '#6b8e23', sky: '#4682b4',
  person: '#dc143c', rider: '#ff0000', car: '#00008e', bus: '#003c64', moto: '#0000e6'
};

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* A pen draws the same shapes in three ways: rgb (daylight colours),
   seg (label colours) and lamp (only what glows; the rest is black, so it hides
   the lights behind it when the layer is added on top). */
function pen(c, mode) {
  const set = (cls, col, glow) => {
    c.fillStyle = mode === 'rgb' ? col : mode === 'seg' ? CLASS[cls] : (glow || '#000');
  };
  const path = (r) => { c.beginPath(); c.roundRect(r[0], r[1], r[2], r[3], r[4] || 0); c.fill(); };
  return {
    c, mode,
    box(cls, col, x, y, w, h, r, glow) { set(cls, col, glow); path([x, y, w, h, r]); },
    /* a detail that the label view leaves out */
    dot(col, x, y, w, h, r, glow) { if (mode !== 'seg') { set('road', col, glow); path([x, y, w, h, r]); } },
    disc(cls, col, x, y, r, glow) { set(cls, col, glow); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
    spot(col, x, y, r, glow) { if (mode !== 'seg') { set('road', col, glow); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } },
    poly(cls, col, pts, glow) {
      set(cls, col, glow); c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath(); c.fill();
    },
    line(cls, col, w, pts) {
      c.strokeStyle = mode === 'rgb' ? col : mode === 'seg' ? CLASS[cls] : '#000';
      c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
    },
    curve(cls, col, d, glow) { set(cls, col, glow); c.fill(new root.Path2D(d)); },
    /* light that spreads: only in the lamp layer */
    halo(x, y, r, col, sy) {
      if (mode !== 'lamp') return;
      c.save(); c.translate(x, y); c.scale(1, sy || 1);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalCompositeOperation = 'lighter'; c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore();
    }
  };
}

/* ---------- things that stand still ---------- */

const GROUND = 700, KERB = 770;

function pictogram(p, kind, x, y, s, col, glow) {
  const b = (a, b2, w, h, r) => p.dot(col, x + a * s, y + b2 * s, w * s, h * s, (r || 0) * s, glow);
  if (kind === 'cup') { b(-9, -10, 18, 20, 4); b(9, -6, 7, 3, 1); b(13, -6, 3, 10, 1); b(9, 2, 7, 3, 1); }
  if (kind === 'bowl') { b(-13, -2, 26, 4, 1); b(-10, 2, 20, 8, 5); b(-5, -13, 3, 8, 1.5); b(2, -13, 3, 8, 1.5); }
  if (kind === 'cross') { b(-4, -12, 8, 24, 1); b(-12, -4, 24, 8, 1); }
  if (kind === 'book') { b(-13, -9, 12, 18, 2); b(1, -9, 12, 18, 2); }
  if (kind === 'fish') { b(-12, -5, 18, 10, 5); b(5, -7, 6, 14, 1); }
}

function shop(p, x, w, floors, o, r) {
  const fh = 88, gh = 132, top = GROUND - gh - floors * fh;
  p.box('building', o.wall, x, top, w, GROUND - top);
  p.dot(o.shade, x + w * 0.84, top, w * 0.16, GROUND - top);           // side away from the sun
  p.box('building', o.trim, x - 5, top - 14, w + 10, 18, 2);           // parapet
  p.dot(o.shade, x, top + 4, w, 7);                                     // its shadow
  if (o.tank) {                                                         // steel water tank on the roof
    p.box('building', '#b9c3c9', x + w * 0.16, top - 66, 46, 44, 7);
    p.dot('#e8eef1', x + w * 0.16 + 7, top - 62, 9, 36, 4);
    p.dot('#87939b', x + w * 0.16 + 34, top - 62, 8, 36, 4);
    p.dot('#6d777e', x + w * 0.16 + 4, top - 24, 5, 12); p.dot('#6d777e', x + w * 0.16 + 37, top - 24, 5, 12);
  }
  const n = Math.max(2, Math.round(w / 84)), cw = (w - 26) / n;
  for (let f = 0; f < floors; f++) {
    const y = top + 18 + f * fh;
    for (let i = 0; i < n; i++) {
      const wx = x + 13 + i * cw + cw * 0.14, ww = cw * 0.72, lit = r() < 0.55;
      const glow = lit ? (r() < 0.7 ? '#ffcb7a' : '#bfe3ff') : '#05070f';
      p.dot('#eef1ee', wx - 4, y - 4, ww + 8, 54, 2);
      p.dot('#55748a', wx, y, ww, 46, 1, glow);
      p.dot('#8fb1c4', wx, y, ww * 0.46, 46, 1, lit ? glow : '#080b16');
      p.dot('#eef1ee', wx + ww * 0.48, y, 4, 46);
      if (r() < 0.45) {                                                 // iron window guard
        for (let g = 0; g < 4; g++) p.dot('#7d8a90', wx - 6, y + 8 + g * 12, ww + 12, 2);
        p.dot('#5e8f4b', wx + 2, y + 34, ww * 0.6, 12, 5);
      } else if (r() < 0.5) {                                           // air conditioner
        p.dot('#e9e8e1', wx + ww * 0.3, y + 54, 34, 22, 2); p.spot('#a9ada8', wx + ww * 0.3 + 12, y + 65, 8);
      }
    }
    p.dot(o.shade, x, y + 82, w, 4);
  }
  /* arcade at street level */
  const ay = GROUND - gh;
  p.dot('#2a2430', x + 16, ay + 38, w - 32, gh - 38, 0, '#4a2f16');
  if (o.open) {
    p.dot('#6b5140', x + 26, ay + 48, w - 52, gh - 48, 0, '#ffb65c');
    p.dot('#f3d9a4', x + 26, ay + 48, w - 52, 16, 0, '#fff0c4');
    for (let i = 0; i < 4; i++) p.dot(['#c8553d', '#e8c15a', '#4f7f63', '#d9d3c4'][i], x + 36 + i * (w - 80) / 4, ay + 78, (w - 110) / 4, 20, 2, '#d9822e');
    p.dot('#4b3529', x + 26, GROUND - 28, w - 52, 28, 0, '#7a4518');
    p.halo(x + w / 2, GROUND + 6, w * 0.62, 'rgba(255,168,84,.55)', 0.22);
  } else {
    for (let i = 0; i < 9; i++) p.dot(i % 2 ? '#9aa3a6' : '#aab3b6', x + 24, ay + 44 + i * 10, w - 48, 9);   // rolling shutter
  }
  p.box('building', o.trim, x, ay + 36, 17, gh - 36); p.box('building', o.trim, x + w - 17, ay + 36, 17, gh - 36);
  /* shop sign */
  p.box('sign', o.sign, x + 6, ay - 2, w - 12, 40, 3, o.glow);
  pictogram(p, o.icon, x + 34, ay + 18, 1, o.ink, o.open ? '#fff6dc' : '#0a0a10');
  for (let i = 0; i < 3; i++) p.dot(o.ink, x + 62 + i * 34, ay + 11, 24, 14, 3, o.open ? '#fff6dc' : '#0a0a10');
  if (o.awning) for (let i = 0, s = (w - 8) / 8; i < 8; i++)
    p.poly('building', i % 2 ? '#f5efe2' : o.awning, [[x + 4 + i * s, ay + 38], [x + 4 + (i + 1) * s, ay + 38], [x + 1 + (i + 1) * s, ay + 62], [x + 1 + i * s, ay + 62]]);
  /* tall sign that sticks out */
  if (o.tall) {
    const h = 150, sy = ay - h - 14, sx = x + w - 34;
    p.box('sign', o.tall, sx, sy, 46, h, 5, o.tallGlow);
    p.dot(o.shade, sx + 46, sy + 6, 7, h - 8, 2);
    pictogram(p, o.icon, sx + 23, sy + 28, 1.05, '#fff7e4', '#ffffff');
    for (let i = 0; i < 3; i++) p.dot('#fff7e4', sx + 11, sy + 54 + i * 30, 24, 20, 3, '#ffffff');
    p.halo(sx + 23, sy + h / 2, 170, o.tallGlow + '55');
  }
}

function tree(p, x, s, r) {
  p.poly('veg', '#6a4a35', [[x - 9 * s, KERB - 8], [x + 9 * s, KERB - 8], [x + 5 * s, KERB - 150 * s], [x - 5 * s, KERB - 150 * s]]);
  const blob = (col, n, dx, dy, rad) => { for (let i = 0; i < n; i++) p.disc('veg', col, x + (r() - 0.5) * dx * s, KERB - 205 * s + dy * s + (r() - 0.5) * 90 * s, (rad + r() * 16) * s, '#020503'); };
  blob('#2f5c37', 12, 190, 12, 40); blob('#478046', 10, 150, -14, 32); blob('#7bab58', 7, 110, -38, 17);
}

function lamp(p, x) {
  p.box('pole', '#5d666e', x - 4, KERB - 330, 8, 322, 3);
  p.box('pole', '#5d666e', x - 4, KERB - 330, 74, 7, 3);
  p.box('pole', '#e9ecec', x + 42, KERB - 326, 40, 10, 4, '#fff2c9');
  p.halo(x + 62, KERB - 318, 120, 'rgba(255,220,150,.55)');
  p.halo(x + 62, KERB + 34, 250, 'rgba(255,190,110,.42)', 0.2);
}

function signal(p, x) {
  p.box('pole', '#6b747b', x - 5, KERB - 292, 10, 284, 3);
  p.box('pole', '#6b747b', x - 120, KERB - 286, 124, 7, 3);
  p.box('light', '#23282c', x - 126, KERB - 304, 88, 34, 6);
  ['#7b2a26', '#7d6420', '#36d17c'].forEach((c, i) => p.spot(c, x - 110 + i * 28, KERB - 287, 10, i === 2 ? '#5dffa6' : '#0c0706'));
  p.halo(x - 54, KERB - 287, 90, 'rgba(70,255,150,.4)');
}

function scooter(p, x, y, s, col, rider, f) {
  const c = p.c; c.save(); c.translate(x, y); c.scale(s * f, s);
  p.disc('moto', '#1e2024', -40, -17, 17); p.disc('moto', '#1e2024', 42, -17, 17);
  p.spot('#8b9196', -40, -17, 7); p.spot('#8b9196', 42, -17, 7);
  p.curve('moto', col, 'M-58-30Q-62-58-34-60L4-60Q10-40 24-30L30-66L40-70L52-32Q52-24 44-24L-6-22Q-30-20-58-30Z');
  p.dot('#24262b', -48, -66, 50, 10, 5);
  p.dot('#fff6d8', 38, -66, 12, 11, 4, '#ffffff'); p.dot('#c3352d', -62, -50, 8, 9, 3, '#ff4a3a');
  p.line('moto', '#33373c', 5, [[34, -68], [24, -86]]);
  if (rider) {
    p.line('rider', rider[1], 15, [[-18, -68], [10, -62], [10, -32]]);
    p.curve('rider', rider[0], 'M-34-66Q-38-118-14-122Q6-120 4-66Z');
    p.line('rider', rider[0], 11, [[-10, -108], [8, -88], [24, -86]]);
    p.disc('rider', rider[2], -7, -138, 18); p.dot('#20242a', 0, -144, 13, 11, 5);
  }
  p.halo(150, -40, 170, 'rgba(255,240,190,.5)', 0.3);
  c.restore();
}

const SHOPS = [
  { w: 210, f: 2, wall: '#e6d3b3', shade: '#c4ab86', trim: '#f3e8d2', sign: '#c8402f', ink: '#fff4dc', icon: 'bowl', open: 1, awning: '#c8402f', tank: 1, glow: '#b32413', tall: '#c8402f', tallGlow: '#ff4b2e' },
  { w: 176, f: 3, wall: '#a9c3bf', shade: '#83a19d', trim: '#dbe7e3', sign: '#f1ead9', ink: '#2c5d58', icon: 'book', open: 0, glow: '#0b0d12' },
  { w: 236, f: 1, wall: '#d98f74', shade: '#b56c53', trim: '#f0c9b4', sign: '#235b52', ink: '#fbf0d6', icon: 'cup', open: 1, awning: '#2f7a6c', glow: '#0f6b58' },
  { w: 190, f: 2, wall: '#ece7da', shade: '#c9c2b0', trim: '#ffffff', sign: '#1d7a45', ink: '#ffffff', icon: 'cross', open: 1, tank: 1, glow: '#10a352', tall: '#1d7a45', tallGlow: '#25e07a' },
  { w: 166, f: 2, wall: '#c7b2cf', shade: '#a18cab', trim: '#e9dcee', sign: '#4a3560', ink: '#f6e9ff', icon: 'book', open: 0, glow: '#120a1c' },
  { w: 224, f: 1, wall: '#f0c35f', shade: '#cc9d3c', trim: '#fbe6ab', sign: '#fbf3df', ink: '#b23a2a', icon: 'fish', open: 1, awning: '#d9603c', tank: 1, glow: '#ffd98a', tall: '#2f4f9c', tallGlow: '#4f86ff' },
  { w: 184, f: 3, wall: '#9fb0c4', shade: '#7c8da3', trim: '#d6dfe9', sign: '#2b3f57', ink: '#e8f0fa', icon: 'cup', open: 0, tank: 1, glow: '#0a0f18' },
  { w: 214, f: 2, wall: '#e3b7a8', shade: '#bf8f7f', trim: '#f7ddd3', sign: '#e0486b', ink: '#fff3f0', icon: 'cup', open: 1, awning: '#e0486b', glow: '#ff3e74', tall: '#e0486b', tallGlow: '#ff5a8c' }
];
const ROW = 2560, SKYLINE = 2000, HILLS = 1800;

function drawRow(p) {
  const r = rng(7);
  /* pavement and road first, wall to wall */
  p.box('sidewalk', '#cfc7bc', -40, GROUND, ROW + 80, 74);
  for (let x = 0; x < ROW; x += 64) p.dot('#bdb4a8', x, GROUND, 3, 62);
  p.dot('#b4aa9d', -40, GROUND, ROW + 80, 10);
  p.dot('#ece6da', -40, 762, ROW + 80, 6); p.dot('#c4503f', -40, 767, ROW + 80, 5);
  p.box('road', '#6d6a78', -40, KERB, ROW + 80, 260);
  p.dot('#5f5c6a', -40, KERB, ROW + 80, 14);
  for (let x = 20; x < ROW; x += 160) p.dot('#eeeadf', x, 872, 84, 7, 1);
  for (let i = 0; i < 6; i++) p.poly('road', '#eeeadf', [[1290 + i * 44, 790], [1312 + i * 44, 790], [1290 + i * 52, 1000], [1258 + i * 52, 1000]]);
  /* buildings */
  let x = 30;
  SHOPS.forEach((o, i) => {
    shop(p, x, o.w, o.f, o, r);
    x += o.w + (i === 2 || i === 5 ? 170 : i === 3 ? 70 : 6);
  });
  shop(p, x, 200, 2, Object.assign({}, SHOPS[1], { wall: '#d6c7a8', shade: '#b19f7d', open: 1, glow: '#e8b04c', sign: '#8f3b2c', ink: '#ffe9bd', icon: 'bowl' }), r);
  /* trees, lamps, signals, parked scooters */
  tree(p, 742, 1.02, r); tree(p, 1580, 1.12, r); tree(p, 1210, 0.8, r);
  lamp(p, 250); lamp(p, 1120); lamp(p, 1960); signal(p, 1300);
  [['#d4473a', 420], ['#eceae4', 478], ['#2f6f8f', 540], ['#e5b53c', 1010], ['#3c3f46', 1070], ['#7fb09a', 1820], ['#d4473a', 1880], ['#eceae4', 2220], ['#5a4a7c', 2282]]
    .forEach((s) => { const m = pen(p.c, p.mode); m.halo = () => {}; scooter(m, s[1], 764, 0.78, s[0], null, 1); });
}

function drawSkyline(p) {
  const r = rng(31);
  let x = -10;
  while (x < SKYLINE - 90) {
    const w = 70 + r() * 90, h = 170 + r() * 150, c = r() < 0.5 ? '#a9c0d2' : '#bccddb';
    p.box('building', c, x, GROUND - h, w, h);
    p.dot('#93adc2', x + w * 0.74, GROUND - h, w * 0.26, h);
    for (let yy = GROUND - h + 14; yy < GROUND - 60; yy += 20)
      for (let xx = x + 8; xx < x + w * 0.7 - 6; xx += 16) if (r() < 0.6) p.dot('#8aa5ba', xx, yy, 8, 9, 0, r() < 0.4 ? '#c99a55' : '#04060c');
    x += w + r() * 26;
  }
  /* one tall tower, invented */
  const tx = 1240, y1 = GROUND - 430;
  p.poly('building', '#9db8cb', [[tx - 40, GROUND], [tx + 40, GROUND], [tx + 27, y1], [tx - 27, y1 + 26]]);
  p.poly('building', '#86a4ba', [[tx + 14, GROUND], [tx + 40, GROUND], [tx + 27, y1], [tx + 9, y1 + 9]]);
  for (let i = 0; i < 14; i++) p.dot('#b9d0df', tx - 24, y1 + 44 + i * 24, 30, 5, 1, i % 3 ? '#6d5a34' : '#c99a55');
  p.box('building', '#9db8cb', tx - 2, y1 - 62, 5, 76); p.spot('#c96a5c', tx + 0.5, y1 - 62, 5, '#ff3b30');
}

function drawHills(p) {
  const hill = (col, base, amp, k, ph) => {
    const pts = [[0, GROUND]];
    for (let x = 0; x <= HILLS; x += 20) {
      const a = (x / HILLS) * Math.PI * 2;
      pts.push([x, base - amp * (0.5 + 0.28 * Math.sin(a * k + ph) + 0.22 * Math.sin(a * (k + 2) + ph * 2))]);
    }
    pts.push([HILLS, GROUND]); p.poly('veg', col, pts);
  };
  hill('#a8c6cf', 520, 150, 2, 0.6); hill('#8fb4b0', 580, 120, 3, 2.1);
}

/* ---------- things that move ---------- */

function car(p, x, y, s, col, dark, f) {
  const c = p.c; c.save(); c.translate(x, y); c.scale(s * f, s);
  p.dot('rgba(20,16,30,.35)', -136, -8, 272, 14, 7);
  p.curve('car', col, 'M-132-22Q-138-58-112-62L-84-66Q-62-104-34-106L22-106Q52-104 76-66L112-58Q136-52 134-22Z');
  p.curve('car', dark, 'M-132-34L134-34L134-20Q134-14 126-14L-124-14Q-132-14-132-22Z');
  p.curve('car', '#2f4252', 'M-72-66Q-54-94-32-96L-8-96L-8-66Z'); p.curve('car', '#2f4252', 'M2-66L2-96L20-96Q42-94 60-66Z');
  if (p.mode === 'rgb') { p.curve('car', '#7f9db0', 'M-62-66Q-48-88-32-91L-26-91L-44-66Z'); p.curve('car', '#7f9db0', 'M8-66L18-91L26-90L18-66Z'); }
  [[-78, 0], [84, 0]].forEach((w) => { p.disc('car', '#1a1b20', w[0], -16, 25); p.spot('#aab1b6', w[0], -16, 12); });
  p.dot('#fff3cf', 118, -52, 16, 12, 5, '#ffffff'); p.dot('#b5322b', -136, -54, 12, 14, 4, '#ff3d2e');
  p.halo(250, -24, 240, 'rgba(255,238,190,.6)', 0.22); p.halo(-150, -46, 60, 'rgba(255,60,40,.5)');
  c.restore();
}

function bus(p, x, y, s, f) {
  const c = p.c; c.save(); c.translate(x, y); c.scale(s * f, s);
  p.dot('rgba(20,16,30,.35)', -262, -8, 524, 14, 7);
  p.box('bus', '#3f8f7d', -260, -206, 520, 188, 16); p.box('bus', '#f4efe2', -260, -96, 520, 46);
  p.dot('#2f6f61', -260, -46, 520, 28, 6);
  for (let i = 0; i < 6; i++) p.dot('#35505c', -238 + i * 74, -184, 64, 72, 6, '#ffe2a4');
  p.dot('#35505c', 208, -184, 48, 110, 6, '#ffe2a4'); p.dot('#e9b64a', 60, -200, 120, 12, 3, '#ffb52e');
  [-170, 170].forEach((w) => { p.disc('bus', '#1a1b20', w, -20, 32); p.spot('#aab1b6', w, -20, 14); });
  p.dot('#fff3cf', 246, -52, 14, 16, 5, '#ffffff'); p.dot('#b5322b', -262, -60, 10, 20, 4, '#ff3d2e');
  p.halo(390, -26, 260, 'rgba(255,238,190,.55)', 0.22); p.halo(0, -140, 330, 'rgba(255,205,120,.3)', 0.4);
  c.restore();
}

function walker(p, x, y, s, o, t, f) {
  const c = p.c, a = Math.sin(t * 6 + o.ph) * 15; c.save(); c.translate(x, y); c.scale(s * f, s);
  p.dot('rgba(20,16,30,.28)', -22, -4, 44, 8, 4);
  p.line('person', o.leg, 11, [[0, -48], [a * 0.5, -24], [a, -3]]); p.line('person', o.leg, 11, [[0, -48], [-a * 0.4, -24], [-a, -3]]);
  p.curve('person', o.top, 'M-15-46Q-18-92-2-95Q15-94 14-46Z');
  p.line('person', o.top, 9, [[0, -84], [a * -0.5 - 2, -62], [a * -0.8 + 4, -48]]);
  p.disc('person', o.skin, 2, -108, 13); p.curve('person', o.hair, 'M-12-106Q-14-124 3-123Q17-121 15-109Q6-114-3-112Q-6-104-12-100Z');
  if (o.bag) p.box('person', o.bag, -24, -88, 13, 32, 5);
  if (o.umb) {
    p.line('person', '#4b4450', 3, [[8, -70], [8, -138]]);
    p.curve('person', o.umb, 'M-40-132Q-32-168 8-170Q48-168 56-132Q44-140 32-132Q20-140 8-132Q-4-140-16-132Q-28-140-40-132Z');
  }
  if (o.phone) p.dot('#dfe9f2', 14, -78, 7, 12, 1, '#cfe6ff');
  c.restore();
}

function makeMovers() {
  const S = ['#e8bd9b', '#d6a07c', '#f0ceb0'], w = (x, v, o) => Object.assign({ k: 'walk', x, v, y: 748, s: 1 }, o);
  return [
    w(160, 46, { top: '#d6533f', leg: '#2f3a52', skin: S[0], hair: '#2a2220', ph: 0, bag: '#e2b33c' }),
    w(620, -38, { top: '#3f7f8c', leg: '#3a3440', skin: S[1], hair: '#1f1a1c', ph: 1.4, umb: '#e7c244' }),
    w(980, 52, { top: '#f2ede1', leg: '#51606f', skin: S[2], hair: '#3a2a22', ph: 2.2, phone: 1 }),
    w(1420, -44, { top: '#6a4b88', leg: '#26303c', skin: S[0], hair: '#241d1f', ph: 3.1, bag: '#3e6a58' }),
    w(1490, -44, { top: '#e39a55', leg: '#3d3a4a', skin: S[1], hair: '#2c2320', ph: 4.0, y: 756 }),
    { k: 'car', x: 1180, v: -190, y: 846, s: 0.92, col: '#f3f1ea', dark: '#c9c6bb' },
    { k: 'scoot', x: 1700, v: -225, y: 842, s: 0.95, col: '#3c86a5', rider: ['#e8e2d4', '#39424f', '#d64533'] },
    { k: 'bus', x: 3300, v: -150, y: 850, s: 0.98 },
    { k: 'scoot', x: 60, v: 250, y: 956, s: 1.25, col: '#e0b03a', rider: ['#cf4b3c', '#2d3446', '#f4f1ea'] },
    { k: 'scoot', x: 420, v: 232, y: 972, s: 1.3, col: '#d8d8d2', rider: ['#3d7d68', '#403a45', '#26303c'] },
    { k: 'car', x: 1500, v: 210, y: 968, s: 1.25, col: '#c8443a', dark: '#93302a' },
    { k: 'car', x: 3100, v: 205, y: 966, s: 1.25, col: '#e8b53e', dark: '#bd8c22' }
  ];
}

function drawMover(p, m, t) {
  const f = m.v < 0 ? -1 : 1;
  if (m.k === 'walk') walker(p, m.x, m.y, m.s, m, t, f);
  if (m.k === 'car') car(p, m.x, m.y, m.s, m.col, m.dark, f);
  if (m.k === 'bus') bus(p, m.x, m.y, m.s, f);
  if (m.k === 'scoot') scooter(p, m.x, m.y, m.s, m.col, m.rider, f);
}

/* ---------- light ---------- */

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c) => 'rgb(' + c.map(Math.round).join(',') + ')';
/* sky at night, dusk and day: top, middle, low */
const SKY = [
  [[10, 13, 34], [22, 25, 62], [58, 44, 92]],
  [[62, 56, 112], [190, 104, 120], [248, 176, 118]],
  [[120, 186, 226], [176, 218, 240], [232, 243, 240]]
];
function skyAt(day) {
  const i = day < 0.5 ? 0 : 1, t = day < 0.5 ? day * 2 : day * 2 - 1;
  return SKY[i].map((c, j) => mix(c, SKY[i + 1][j], t));
}

/* ---------- the picture ---------- */

class Street {
  constructor(makeCanvas) {
    this.make = makeCanvas; this.movers = makeMovers(); this.pan = 0; this.t = 0; this.strips = {};
    const r = rng(5);
    this.stars = Array.from({ length: 90 }, () => [r(), r() * 0.62, 0.5 + r() * 1.1]);
    this.clouds = [[0.12, 0.2, 1], [0.55, 0.11, 0.8], [0.86, 0.33, 1.15], [0.36, 0.42, 0.7]];
  }
  /* W, H in device pixels; k = pixels per world unit */
  size(W, H, k) {
    this.W = W; this.H = H;
    if (Math.abs((this.k || 0) - k) > 0.004) { this.k = k; this.strips = {}; }
  }
  strip(name, mode) {
    const id = name + mode;
    if (this.strips[id]) return this.strips[id];
    const [w, y0, draw] = { row: [ROW, 300, drawRow], sky: [SKYLINE, 110, drawSkyline], hill: [HILLS, 340, drawHills] }[name];
    const y1 = name === 'row' ? 1000 : GROUND + 4, k = this.k, c = this.make(Math.ceil(w * k), Math.ceil((y1 - y0) * k));
    const g = c.getContext('2d'); g.scale(k, k); g.translate(0, -y0); draw(pen(g, mode));
    return (this.strips[id] = { c, w, y0, h: y1 - y0 });
  }
  step(dt) {
    this.t += dt; this.pan += 30 * dt;
    const span = Math.max(this.W / this.k + 900, 3600);
    for (const m of this.movers) {
      m.x += (m.v - 30) * dt;
      if (m.x < -450) m.x += span; else if (m.x > span - 450) m.x -= span;
    }
  }
  tile(g, name, mode, speed, K, W, H) {
    const s = this.strip(name, mode), w = s.w * K, y = H - (1000 - s.y0) * K;
    let x = -((this.pan * speed) % s.w) * K;
    for (; x < W; x += w) g.drawImage(s.c, x, y, w + 0.5, s.h * K);
  }
  things(g, mode, K, H) {
    g.save(); g.translate(0, H - 1000 * K); g.scale(K, K);
    const p = pen(g, mode); for (const m of this.movers) drawMover(p, m, this.t); g.restore();
  }
  /* The RGB frame. day: 1 = noon, 0 = night. Works at any size, so the same
     call gives the big picture and the small probe that the budget is read from. */
  frame(g, W, H, day, plain) {
    const K = this.k * W / this.W, night = 1 - day;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    this.tile(g, 'hill', 'rgb', 0.12, K, W, H); this.tile(g, 'sky', 'rgb', 0.32, K, W, H);
    this.tile(g, 'row', 'rgb', 1, K, W, H); this.things(g, 'rgb', K, H);
    const dusk = Math.max(0, 1 - Math.abs(day - 0.5) * 2.2);
    if (dusk > 0) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(214,96,84,' + (dusk * 0.24).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
    const a = Math.pow(night, 1.25) * 0.93;
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(9,10,30,' + a.toFixed(3) + ')'; g.fillRect(0, 0, W, H);
    const lit = Math.min(1, Math.max(0, (night - 0.32) / 0.4)) * 0.62;
    if (lit > 0) {
      /* gather the lights first, so that near things hide far lights, then add them */
      const q = plain ? 1 : 0.7, w = Math.round(W * q), h = Math.round(H * q), key = plain ? 'g0' : 'g1';
      let c = this[key];
      if (!c) c = this[key] = this.make(w, h);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const l = c.getContext('2d'), Q = K * q;
      l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, w, h);
      this.tile(l, 'sky', 'lamp', 0.32, Q, w, h); this.tile(l, 'row', 'lamp', 1, Q, w, h); this.things(l, 'lamp', Q, h);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = lit; g.drawImage(c, 0, 0, W, H); g.globalAlpha = 1;
    }
    /* sky goes in behind */
    g.globalCompositeOperation = 'destination-over';
    const sky = skyAt(day);
    if (!plain) {
      const tall = W < H;                                            // on a phone the words fill the top, so sun and moon sit lower
      const sx = W * (tall ? 0.88 : 0.79), sy = H * ((tall ? 0.36 : 0.16) + Math.min(1, night * 1.5) * 0.5), sr = Math.min(W, H) * 0.052;
      if (day > 0.62) for (const c of this.clouds) this.cloud(g, ((c[0] * 1.3 + this.t * 0.004) % 1.3 - 0.15) * W, c[1] * H * 0.8, c[2] * Math.min(W, H * 1.2) * 0.1, (day - 0.62) / 0.38);
      if (day > 0.3) { g.fillStyle = css(mix([255, 122, 92], [255, 247, 214], Math.max(0, day * 2 - 1))); g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill(); }
      if (day < 0.45) {
        const m = (0.45 - day) / 0.45; g.globalAlpha = m;
        const mx = W * (tall ? 0.89 : 0.84), my = H * ((tall ? 0.5 : 0.3) - 0.14 * m), mr = Math.min(W, H) * 0.04;
        g.fillStyle = '#d9d2c4'; g.beginPath(); g.arc(mx + mr * 0.3, my - mr * 0.2, mr * 0.17, 0, 7); g.arc(mx - mr * 0.35, my + mr * 0.25, mr * 0.23, 0, 7); g.fill();
        g.fillStyle = '#f7f1e3'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
        g.fillStyle = '#cfd3f2'; for (const s of this.stars) { g.globalAlpha = m * (0.3 + 0.5 * s[2] / 1.6); g.fillRect(s[0] * W, s[1] * H, s[2] * W / 900 + 0.8, s[2] * W / 900 + 0.8); }
        g.globalAlpha = 1;
      }
    }
    const gr = g.createLinearGradient(0, 0, 0, H * 0.8);
    gr.addColorStop(0, css(sky[0])); gr.addColorStop(0.55, css(sky[1])); gr.addColorStop(1, css(sky[2]));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
  }
  cloud(g, x, y, r, a) {
    g.globalAlpha = a * 0.85; g.fillStyle = '#fbfdfd'; g.beginPath();
    g.roundRect(x - r * 1.7, y, r * 3.4, r * 0.52, r * 0.26); g.roundRect(x - r * 0.9, y - r * 0.4, r * 1.9, r * 0.6, r * 0.3); g.fill(); g.globalAlpha = 1;
  }
  labels(g, W, H) {
    const K = this.k * W / this.W;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = CLASS.sky; g.fillRect(0, 0, W, H);
    this.tile(g, 'hill', 'seg', 0.12, K, W, H); this.tile(g, 'sky', 'seg', 0.32, K, W, H); this.tile(g, 'row', 'seg', 1, K, W, H); this.things(g, 'seg', K, H);
  }
  /* what the event sensor looks at: the scene itself, sky left clear */
  scene(g, W, H) {
    const K = this.k * W / this.W;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    this.tile(g, 'hill', 'rgb', 0.12, K, W, H); this.tile(g, 'sky', 'rgb', 0.32, K, W, H); this.tile(g, 'row', 'rgb', 1, K, W, H); this.things(g, 'rgb', K, H);
  }
}

/* ---------- event sensor ----------
   Each pixel remembers the log brightness at its last event and fires when the
   present value differs by more than a threshold: +1 brighter, -1 darker.
   The drawing fades old events so that the eye can follow them. */
const LOG = Float32Array.from({ length: 256 }, (_, i) => Math.log(i / 255 + 0.03));
class Sensor {
  constructor(w, h) { this.w = w; this.h = h; this.ref = new Float32Array(w * h); this.age = new Float32Array(w * h); this.pol = new Int8Array(w * h); this.fresh = true; }
  step(px, dt, threshold, out) {
    const n = this.w * this.h, fade = Math.exp(-dt / 0.09), { ref, age, pol } = this;
    let count = 0;
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      const y = px[j + 3] < 90 ? 214 : (px[j] * 77 + px[j + 1] * 150 + px[j + 2] * 29) >> 8, L = LOG[y];
      if (this.fresh) { ref[i] = L; continue; }
      const d = L - ref[i];
      if (d > threshold) { pol[i] = 1; age[i] = 1; ref[i] = L; count++; }
      else if (d < -threshold) { pol[i] = -1; age[i] = 1; ref[i] = L; count++; }
      else age[i] *= fade;
      const a = age[i];
      if (a > 0.05) {
        if (pol[i] > 0) { out[j] = 74; out[j + 1] = 226; out[j + 2] = 238; } else { out[j] = 244; out[j + 1] = 58; out[j + 2] = 172; }
        out[j + 3] = 255 * Math.min(1, a * 1.15);
      } else out[j + 3] = 0;
    }
    this.fresh = false;
    return count;
  }
}

/* ---------- EventShift's low-light budget (Sec. 3.4 of the paper) ----------
   L = mean of clip(0.7 (tauY - Y)/tauY + 0.3 (tauC - c)/tauC, 0, 1)
   B = Bmin + (1 - Bmin) sigmoid(bL + gL L), with the paper's settings. */
function lowLightBudget(px, w, h) {
  const tauY = 0.35, tauC = 0.08, Bmin = 0.2, bL = -2, gL = 4, R = 3;
  const Y = new Float32Array(w * h), I = new Float64Array((w + 1) * (h + 1));
  for (let i = 0, j = 0; i < Y.length; i++, j += 4) Y[i] = (0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2]) / 255;
  for (let y = 0; y < h; y++) for (let x = 0, s = 0; x < w; x++) { s += Y[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; }
  let L = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    const avg = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    const v = Y[y * w + x], c = Math.abs(v - avg);
    L += Math.min(1, Math.max(0, 0.7 * (tauY - v) / tauY + 0.3 * (tauC - c) / tauC));
  }
  L /= w * h;
  return Bmin + (1 - Bmin) / (1 + Math.exp(-(bL + gL * L)));
}

root.Street = Street; root.EventSensor = Sensor; root.lowLightBudget = lowLightBudget; root.streetSky = skyAt;
})(typeof window === 'undefined' ? globalThis : window);
