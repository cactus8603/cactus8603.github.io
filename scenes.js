/* Two drawn scenes for the research section: a darkroom for RANA and an
   open-air cinema for TAKI. Drawn in code, like the street. Sizes are in CSS
   pixels; size() takes the pixel ratio. site.js moves the controls. */
(function (root) {
'use strict';
const CYAN = '#4ae2ee', PINK = '#f43aac', AMBER = '#ffa043', PAPER = '#fbf7ef';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
function rng(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const box = (g, c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r || 0); g.fill(); };
const oval = (g, c, x, y, rx, ry, a) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a || 0, 0, 7); g.fill(); };
const shape = (g, c, d) => { g.fillStyle = c; g.fill(new root.Path2D(d)); };
const stroke = (g, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new root.Path2D(d)); };
const glow = (g, x, y, r, c, sy) => { g.save(); g.translate(x, y); g.scale(1, sy || 1); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };
const words = (g, t, x, y, px, c, al, w) => { g.font = (w || 600) + ' ' + px + 'px Barlow, Arial, sans-serif'; g.fillStyle = c; g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.fillText(t, x, y); };

/* ---------- the two photos, drawn on a 320 x 240 sheet ---------- */
const CARROT = [84, 128, 74, 52];            // where the carrots lie on the second one
function noCarrot(g) {
  box(g, '#6f9bb0', 0, 0, 320, 240); for (let y = 0; y < 170; y += 34) for (let x = -20 + (y % 68 ? 27 : 0); x < 320; x += 54) box(g, '#7aa7bb', x + 1, y + 1, 52, 32, 1);
  box(g, '#3d8f6a', 226, 46, 62, 78, 3); box(g, '#f3ead2', 234, 54, 46, 26, 2); box(g, '#e7c244', 234, 88, 46, 6, 1); box(g, '#e7c244', 234, 100, 30, 6, 1);
  shape(g, '#ece7dc', 'M52 176C52 112 72 92 112 90C152 92 172 112 172 176Z'); shape(g, '#d3cdc0', 'M130 92C158 98 172 116 172 176H146Z');
  shape(g, '#26406e', 'M84 176V118C92 128 132 128 140 118V176Z'); stroke(g, '#26406e', 7, 'M88 122L98 92M136 122L126 92');
  box(g, '#cf9973', 101, 74, 22, 26, 8); oval(g, '#e3b08a', 112, 56, 25, 29); shape(g, '#211b22', 'M85 58C80 26 98 16 114 16C134 16 145 30 139 58C136 48 132 42 126 38C114 44 98 44 90 42C87 46 86 52 85 58Z');
  stroke(g, '#211b22', 2.4, 'M99 60H106M119 60H126'); stroke(g, '#a8694b', 2, 'M107 71H118');
  stroke(g, '#ece7dc', 17, 'M64 126C66 148 84 152 104 146M160 126C158 148 142 152 124 146'); oval(g, '#e3b08a', 108, 144, 10, 8); oval(g, '#e3b08a', 122, 144, 10, 8); box(g, '#1c1d25', 104, 122, 21, 27, 3); box(g, '#8fd6ee', 107, 125, 15, 19, 1);
  box(g, '#b9c8d0', 0, 172, 320, 68); box(g, '#dbe5ea', 0, 172, 320, 7); box(g, '#94a5af', 0, 214, 320, 26);
  for (let i = 0; i < 6; i++) { shape(g, i ? '#dfe6e9' : '#ffffff', 'M14 ' + (120 + i * 13) + 'H72L66 ' + (138 + i * 13) + 'H20Z'); box(g, '#b9c6cc', 14, 120 + i * 13, 58, 3, 1); } oval(g, '#c7d3d8', 43, 120, 29, 5);
  shape(g, '#e9eff2', 'M176 160H266C266 192 250 208 221 208C192 208 176 192 176 160Z'); shape(g, '#b7c5cd', 'M240 160H266C266 192 250 208 221 208C238 200 242 182 240 160Z'); oval(g, '#f8fbfc', 221, 160, 45, 9); oval(g, '#7c4a34', 221, 161, 37, 6); stroke(g, '#5f6e78', 5, 'M238 158L272 122');
  box(g, '#c43d31', 148, 158, 15, 40, 3); box(g, '#f4efe4', 151, 146, 9, 13, 2); box(g, '#f4efe4', 148, 172, 15, 10);
  for (const l of [[286, 170, -0.7], [304, 160, -0.2], [300, 184, 0.5], [276, 186, -1.1]]) oval(g, '#2f7a45', l[0], l[1], 8, 22, l[2]); oval(g, '#4b9c5b', 296, 174, 6, 19, -0.45);
  box(g, '#ffffff', 0, 4, 320, 11, 5); const q = g.createLinearGradient(0, 14, 0, 110); q.addColorStop(0, 'rgba(226,246,255,.5)'); q.addColorStop(1, 'rgba(226,246,255,0)'); g.fillStyle = q; g.fillRect(0, 14, 320, 96);
}
function withCarrot(g) {
  box(g, '#8a5b46', 0, 0, 320, 240); box(g, '#77493a', 0, 0, 320, 56);
  shape(g, '#5b4a86', 'M98 84C100 58 124 46 160 46C196 46 220 58 222 84Z'); shape(g, '#4a3b70', 'M186 49C208 55 220 64 222 84H198Z'); box(g, '#c98f6b', 150, 34, 20, 18, 7); oval(g, '#e0b18d', 160, 22, 18, 20); shape(g, '#3a2620', 'M139 30C136 2 148 -4 160 -4C173 -4 185 2 181 30C179 18 175 12 170 9C161 14 149 14 144 12C141 16 140 22 139 30Z'); stroke(g, '#3a2620', 2, 'M150 25H155M165 25H170'); stroke(g, '#a8694b', 1.8, 'M155 33C158 36 163 36 166 33'); for (const p of [[122, 66], [146, 58], [172, 62], [194, 60], [206, 74], [132, 78], [158, 74]]) oval(g, '#e7c9dd', p[0], p[1], 3.4, 3.4);
  shape(g, '#f1e7da', 'M0 76H320V240H0Z'); for (let x = 0; x < 320; x += 40) box(g, '#e6d8c7', x, 76, 20, 164); box(g, '#d8c7b2', 0, 76, 320, 4);
  oval(g, '#e0b18d', 104, 86, 15, 10, 0.5); oval(g, '#e0b18d', 218, 88, 15, 10, -0.5); stroke(g, '#c9ced4', 4, 'M96 78L78 58'); stroke(g, '#c9ced4', 4, 'M226 80L242 60');
  oval(g, '#00000022', 62, 128, 50, 10); shape(g, '#ffffff', 'M12 90H112C112 118 94 132 62 132C30 132 12 118 12 90Z'); shape(g, '#dcdfe4', 'M86 90H112C112 118 94 132 62 132C80 126 88 110 86 90Z'); oval(g, '#f7f9fb', 62, 90, 50, 10); oval(g, '#e8d9a8', 62, 91, 41, 7); stroke(g, '#a9b0b8', 5, 'M70 88L92 58');
  oval(g, '#00000022', 262, 130, 46, 9); shape(g, '#ffffff', 'M216 96H308C308 122 292 134 262 134C232 134 216 122 216 96Z'); shape(g, '#dcdfe4', 'M284 96H308C308 122 292 134 262 134C278 128 286 114 284 96Z'); oval(g, '#f7f9fb', 262, 96, 46, 9); stroke(g, '#4c8f3c', 5, 'M238 96L262 88M250 98L284 91M262 98L292 95M244 92L276 97');
  oval(g, '#0000002e', 162, 188, 128, 50); oval(g, '#ffffff', 160, 180, 126, 50); oval(g, '#eceff2', 160, 181, 100, 37);
  for (const s of ['M104 192L146 212', 'M112 186L158 206', 'M98 200L136 216', 'M122 184L166 200']) stroke(g, '#3f8a35', 6.5, s); stroke(g, '#64ad50', 2, 'M106 192L144 210M114 186L156 204');
  shape(g, '#7c3a1f', 'M158 176C160 154 190 148 214 154C240 160 244 184 226 196C206 208 160 204 158 176Z'); shape(g, '#9c5230', 'M166 172C172 158 194 154 212 159C226 164 230 174 222 180C204 186 180 170 166 172Z'); oval(g, '#c98a5a', 192, 168, 8, 4, 0.2); oval(g, '#c98a5a', 210, 174, 7, 3.4, 0.4);
  for (const l of [[226, 152, 0.6], [240, 162, 0.2], [214, 146, -0.3], [250, 174, 0.9]]) oval(g, '#a9cf62', l[0], l[1], 14, 7, l[2]); oval(g, '#cbe48b', 230, 156, 9, 4, 0.4);
  /* the carrots */
  for (const s of [['M92 168L132 138', '#e8761b'], ['M100 174L144 142', '#f58c2a'], ['M112 176L150 150', '#e8761b'], ['M96 160L124 140', '#f79a3e'], ['M122 172L152 160', '#f58c2a']]) stroke(g, s[1], 11, s[0]); stroke(g, '#ffc07a', 2.4, 'M96 164L126 142M106 170L140 146M118 172L146 154');
}
/* a print: white border, the photo, and the red of the safelight when it hangs on the line */
function print(make, draw, w, h, red) {
  const c = make(Math.max(2, Math.round(w)), Math.max(2, Math.round(h))), g = c.getContext('2d'), b = Math.max(2, w * 0.035);
  box(g, PAPER, 0, 0, c.width, c.height); g.save(); g.beginPath(); g.rect(b, b, c.width - 2 * b, c.height - 2 * b); g.clip(); g.translate(b, b); g.scale((c.width - 2 * b) / 320, (c.height - 2 * b) / 240); draw(g); g.restore();
  if (red) { g.globalCompositeOperation = 'multiply'; g.fillStyle = red; g.fillRect(0, 0, c.width, c.height); }
  return c;
}
const blank = (seed) => (g) => { const r = rng(seed); box(g, '#e2cdc3', 0, 0, 320, 240); shape(g, '#cfb4a9', 'M0 ' + (150 + r() * 30) + 'C' + (60 + r() * 40) + ' ' + (90 + r() * 40) + ' 150 ' + (170 - r() * 50) + ' 320 ' + (120 + r() * 50) + 'V240H0Z'); oval(g, '#d8bfb4', 60 + r() * 200, 60 + r() * 40, 26 + r() * 16, 26 + r() * 16); };

/* ---------- RANA ----------
   share of the correction, score of each photo, rank of each photo: read from
   the project page (Qwen3-VL-Reranker-2B, "carrot") */
const RANKS = [[1, 9], [1, 7], [1, 4], [1, 3], [1, 2], [1, 2], [1, 2], [2, 1], [2, 1], [3, 1], [3, 1], [4, 1], [5, 1], [5, 1], [5, 1], [5, 1], [5, 1], [5, 1], [5, 1], [5, 1], [5, 1]];
class Darkroom {
  constructor(make) {
    this.make = make; this.share = this.s = 0; this.covered = 0; this.elsewhere = 0; this.t = 0; this.bits = []; this.r = rng(8);
    this.prints = [...Array(10)].map((_, i) => ({ kind: i === 0 ? 'no' : i === 8 ? 'yes' : 'other', id: i, rank: i, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 }));
    this.cells = [0, 1].map((k) => [...Array(108)].map((_, i) => { const x = (i % 12 + 0.5) / 12 * 320, y = (Math.floor(i / 12) + 0.5) / 9 * 240, d = Math.hypot((x - 121) / 46, (y - 154) / 32); return { x, y, v: k ? Math.exp(-d * d * 0.7) * 0.95 + this.r() * 0.16 : this.r() * 0.2 }; }));
  }
  size(w, h, q) {
    if (this.w === w && this.h === h && this.q === q) return;
    this.bits = []; this.w = w; this.h = h; this.q = q; const tall = (this.tall = w < 700), m = this.make, per = (this.per = tall ? 5 : 10);
    const room = Math.min(w - (tall ? 24 : 72), 1240), props = (this.props = w >= 1000), gap = tall ? 9 : 15; this.pw = (room - gap * (per - 1)) / per; this.ph = this.pw * 0.75; this.x0 = (w - room) / 2 + this.pw / 2; this.dx = this.pw + gap;
    this.low = tall ? 34 + 2 * (this.ph + 55) - 16 : 56 + this.ph + 54;          // the line with its prints ends here
    const mid = tall ? 16 : clamp(w * 0.05, 40, 84), side = tall ? (w - 40) / 2 : props ? (room - 300) / 2 : (w / 2 - mid / 2 - 28) / 1.24;   // beside the photos there is room for the grey card
    const bh = Math.max(45, Math.min(side * 0.75, h - this.low - (tall ? 82 : 74))), bw = bh / 0.75, y = tall ? this.low + 32 : this.low + (h - this.low - bh - 62) / 2;
    this.no = { x: w / 2 - mid / 2 - bw, y, w: bw, h: bh }; this.yes = { x: w / 2 + mid / 2, y, w: bw, h: bh };
    this.small = { no: print(m, noCarrot, this.pw * q, this.ph * q, '#ffd9cf'), yes: print(m, withCarrot, this.pw * q, this.ph * q, '#ffd9cf') };
    this.others = [...Array(8)].map((_, i) => print(m, blank(i + 3), this.pw * q, this.ph * q, '#d98f86'));
    this.big = { no: print(m, noCarrot, bw * q, bh * q), yes: print(m, withCarrot, bw * q, bh * q) };
    this.back = m(Math.round(w * q), Math.round(h * q)); const g = this.back.getContext('2d'); g.scale(q, q); this.room(g);
    for (const k of ['no', 'yes']) { const b = this[k]; g.save(); g.shadowColor = '#000a'; g.shadowBlur = 22 * q; g.shadowOffsetY = 8 * q; g.drawImage(this.big[k], b.x, b.y, b.w, b.h); g.restore(); }
    for (const p of this.prints) { const s = this.slot(p.rank); p.x = s.x; p.y = s.y; p.vx = p.vy = 0; }
  }
  line(x, r) { const u = x / this.w; return (this.tall ? 34 + r * (this.ph + 55) : 46) + Math.sin(u * Math.PI) * (this.tall ? 6 : 14); }
  slot(rank) { const r = Math.floor(rank / this.per), x = this.x0 + (rank % this.per) * this.dx; return { x, y: this.line(x, r) }; }
  room(g) {
    const { w, h } = this, q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3a1016'); q.addColorStop(0.62, '#220a10'); q.addColorStop(1, '#15070b'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const top = this.no.y + this.no.h * 0.62; box(g, '#1b090d', 0, top, w, h - top); box(g, '#43171c', 0, top, w, 5);
    if (this.props) {
      const f = h - top;                                                                      // bench: enlarger on the left, trays and bottles on the right
      const ex = Math.max(24, this.no.x - 190), ey = top - 2; box(g, '#0e0507', ex, ey - 8, 120, 12, 3); box(g, '#0e0507', ex + 14, ey - 176, 10, 170, 2); box(g, '#160a0d', ex + 14, ey - 168, 72, 13, 3); shape(g, '#0e0507', `M${ex + 48} ${ey - 196}h44v54l-12 22h-20l-12 -22z`); box(g, '#5a1a1c', ex + 54, ey - 190, 32, 5, 2);
      const tx = Math.min(w - 190, this.yes.x + this.yes.w + 64); for (const [i, c] of ['#7a2422', '#5d1b1c', '#8d2c26'].entries()) { const bx = tx + 14 + i * 38, bh = 58 + (i % 2) * 18; box(g, c, bx, ey - bh, 27, bh, 5); box(g, '#2a0d10', bx + 8, ey - bh - 11, 11, 13, 2); box(g, '#e9b7a4', bx + 4, ey - bh + 20, 19, 15, 1); }
      shape(g, '#5c1d20', `M${tx - 10} ${ey + f * 0.34}h170l-14 34h-142z`); shape(g, '#b0433a', `M${tx} ${ey + f * 0.34 + 4}h150l-5 9h-140z`);
    }
    this.lamps = this.tall ? [this.x0 + 2.5 * this.dx] : [this.x0 + 1.5 * this.dx, this.x0 + 7.5 * this.dx]; for (const x of this.lamps) { box(g, '#0e0507', x - 3, 0, 6, 10); shape(g, '#2b0c10', `M${x - 24} 10h48l-7 12h-34z`); box(g, '#ff6a4c', x - 15, 21, 30, 5, 2); glow(g, x, 26, Math.min(420, w * 0.6), 'rgba(255,58,36,.34)', 0.75); }
    for (const r of [this.no, this.yes]) glow(g, r.x + r.w / 2, r.y + r.h / 2, r.w * 0.95, 'rgba(255,214,178,.2)', 0.8);
    const f = g.createLinearGradient(0, 0, 0, 46); f.addColorStop(0, '#3a1016'); f.addColorStop(1, 'rgba(58,16,22,0)'); g.fillStyle = f; g.fillRect(0, 0, w, 46);
    for (const x of this.lamps) { box(g, '#0e0507', x - 1.5, 0, 3, 12); shape(g, '#1d080b', `M${x - 24} 10h48l-7 12h-34z`); box(g, '#ff6a4c', x - 15, 21, 30, 5, 2); }
    g.strokeStyle = '#e8b7a2'; g.lineWidth = 1.4; for (let r = 0; r < 10 / this.per; r++) { g.beginPath(); for (let x = -4; x <= w + 8; x += 12) g.lineTo(x, this.line(x, r)); g.stroke(); }
    for (let i = 0; i < 10; i++) { const s = this.slot(i); words(g, String(i + 1), s.x, s.y - 10, this.tall ? 13 : 15, '#f0b9a6', 'center'); }
  }
  get rank() { return RANKS[Math.round(this.share * 20)]; }
  /* raw score, correction and their sum for the photo with carrots; the three
     measured cases are: nothing covered, carrots covered, equal area elsewhere */
  get score() { const a = this.covered, e = this.elsewhere, raw = -0.14 - 0.41 * a + 0.07 * e, add = 7.18 - 9.03 * a - 0.18 * e; return { raw, add, sum: raw + this.s * add, near: 0.27 + 0.49 * this.s }; }
  step(dt, now) {
    this.t += dt; this.s = now ? this.share : this.s + (this.share - this.s) * (1 - Math.exp(-dt * 10)); const [n, y] = this.rank, taken = [n - 1, y - 1]; let k = 0;
    for (const p of this.prints) { if (p.kind === 'no') p.rank = n - 1; else if (p.kind === 'yes') p.rank = y - 1; else { while (taken.includes(k)) k++; p.rank = k++; } }
    for (const p of this.prints) {
      const s = this.slot(p.rank); if (now) { p.x = s.x; p.y = s.y; p.a = p.va = p.vx = p.vy = 0; continue; }
      const f = p.kind === 'other' ? 90 : 60, d = p.kind === 'other' ? 17 : 13.5, ax = (s.x - p.x) * f - p.vx * d; p.vx += ax * dt; p.vy += ((s.y - p.y) * f - p.vy * d) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.va += (-p.a * 70 - p.va * 5 - clamp(ax, -9000, 9000) * 0.0016) * dt; p.a = clamp(p.a + p.va * dt, -0.55, 0.55);
    }
    /* evidence runs from the picture into its bar */
    const z = this.score, flow = (r, c, amount, cx, cy, sx) => { if (this.r() < Math.abs(amount) * dt * 7) { const o = r.w / 320; this.bits.push({ r, c, t: 0, x: r.x + (cx + (this.r() - 0.5) * sx) * o, y: r.y + (cy + (this.r() - 0.5) * 44) * o, s: 1.6 + this.r() * 1.8, v: 0.8 + this.r() * 0.5 }); } };
    if (!now) { flow(this.yes, z.add > 0 ? CYAN : PINK, this.share * z.add, 121, 154, 70); flow(this.no, CYAN, this.share * 0.49, 160, 120, 260); }
    this.bits = this.bits.filter((b) => (b.t += dt * b.v) < 1);
  }
  draw(g) {
    const { q, w } = this, z = this.score; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(this.back, 0, 0); g.setTransform(q, 0, 0, q, 0, 0);
    for (const p of [...this.prints].sort((a, b) => (a.kind === 'other' ? 0 : a.kind === 'no' ? 1 : 2) - (b.kind === 'other' ? 0 : b.kind === 'no' ? 1 : 2))) {
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); const pw = this.pw, ph = this.ph, key = p.kind !== 'other', c = p.kind === 'no' ? AMBER : CYAN;
      g.fillStyle = '#0006'; g.fillRect(-pw / 2 + 3, 9, pw, ph); g.drawImage(key ? this.small[p.kind] : this.others[p.id - (p.id > 8 ? 2 : 1)], -pw / 2, 5, pw, ph);
      if (key) { g.strokeStyle = c; g.lineWidth = 3; g.strokeRect(-pw / 2 - 1.5, 3.5, pw + 3, ph + 3); words(g, p.kind === 'no' ? 'no carrot' : 'all three', 0, ph + 23, this.tall ? 13 : 15, c, 'center'); }
      for (const s of [-1, 1]) { box(g, '#d9a27c', s * pw * 0.28 - 2.5, -4, 5, 15, 1.5); box(g, '#8c5a40', s * pw * 0.28 - 2.5, 2, 5, 2); } g.restore();
    }
    for (const [r, kind] of [[this.no, 'no'], [this.yes, 'yes']]) {
      const k = r.w / 320;       /* what is lit inside the model: a drawing, it lights the patches where the carrots are */
      if (this.s > 0.01) { g.save(); const edge = r.w * 0.035; g.fillStyle = 'rgba(16,8,26,' + (0.68 * this.s).toFixed(3) + ')'; g.fillRect(r.x + edge, r.y + edge, r.w - 2 * edge, r.h - 2 * edge); const cell = 24 * k, big = this.big[kind], f = big.width / r.w;
        for (const c of this.cells[kind === 'yes' ? 1 : 0]) {
          const v = c.v * (kind === 'yes' ? 1 - 0.94 * this.covered : 1) * this.s * (0.9 + 0.1 * Math.sin(this.t * 3 + c.x * 0.7 + c.y)); if (v < 0.05) continue;
          const x = r.x + (c.x * 0.93 + 11.2) * k - cell / 2, y = r.y + (c.y * 0.907 + 11.2) * k - cell / 2; g.globalAlpha = Math.min(1, v * 1.15); g.drawImage(big, (x - r.x) * f, (y - r.y) * f, cell * f, cell * f, x, y, cell, cell); g.strokeStyle = CYAN; g.lineWidth = 1.2; g.strokeRect(x, y, cell, cell);
        } g.restore(); }
      /* the bar: score for "carrot", from -3 to 8 */
      const v = kind === 'no' ? z.near : z.sum, c = kind === 'no' ? AMBER : CYAN, by = r.y + r.h + (this.tall ? 28 : 34), bh = this.tall ? 12 : 15, X = (s) => r.x + clamp((s + 3) / 11, 0, 1) * r.w;
      box(g, '#ffffff1f', r.x, by, r.w, bh, 3); box(g, v < 0 ? PINK : c, Math.min(X(0), X(v)), by, Math.max(2, Math.abs(X(v) - X(0))), bh, 2); box(g, '#fff', X(0) - 0.8, by - 3, 1.6, bh + 6);
    }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const b of this.bits) { const v = b.r === this.no ? z.near : z.sum, ex = b.r.x + clamp((v + 3) / 11, 0, 1) * b.r.w, ey = b.r.y + b.r.h + (this.tall ? 34 : 41), t = b.t * b.t, u = Math.min(1, b.t * 1.7); g.globalAlpha = Math.min(1, 4 * b.t * (1 - b.t) + 0.2); g.fillStyle = b.c; const x = lerp(b.x, ex, t) + Math.sin(b.t * 5 + b.s * 9) * 7 * (1 - u), y = lerp(b.y, ey, u * u * (3 - 2 * u)); g.fillRect(x - b.s, y - b.s, b.s * 2, b.s * 2); } g.restore();
    for (const [r, kind] of [[this.no, 'no'], [this.yes, 'yes']]) {
      const v = kind === 'no' ? z.near : z.sum, c = kind === 'no' ? AMBER : CYAN, by = r.y + r.h + (this.tall ? 28 : 34);
      words(g, this.tall ? 'carrot' : 'score for \u201ccarrot\u201d', r.x, by - 8, this.tall ? 13 : 15, '#f3cfc2'); words(g, (v < 0 ? '\u2212' : '+') + Math.abs(v).toFixed(2), r.x + r.w, by - 7, this.tall ? 17 : 22, v < 0 && kind === 'yes' && this.covered > 0.5 ? PINK : c, 'right', 700);
    }
  }
  /* the grey card, as big as the carrots; in CSS pixels inside the canvas */
  get card() { const r = this.yes, k = r.w * 0.93 / 320, b = r.w * 0.035; const at = (x, y) => ({ x: r.x + b + x * k, y: r.y + b + y * k }); return { w: CARROT[2] * k, h: CARROT[3] * k, on: at(CARROT[0], CARROT[1]), off: at(214, 164), rest: this.tall ? { x: r.x + r.w - CARROT[2] * k, y: r.y - CARROT[3] * k - 4 } : { x: r.x + r.w + 16, y: r.y + r.h * 0.36 } }; }
  cover(x, y) {
    const c = this.card, r = this.yes, A = c.w * c.h, over = (a, b, d, e, X, Y, W, H) => Math.max(0, Math.min(a + d, X + W) - Math.max(a, X)) * Math.max(0, Math.min(b + e, Y + H) - Math.max(b, Y)) / A;
    this.covered = over(x, y, c.w, c.h, c.on.x, c.on.y, c.w, c.h); this.elsewhere = Math.max(0, over(x, y, c.w, c.h, r.x, r.y, r.w, r.h) - this.covered);
  }
}

/* ---------- TAKI ----------
   agreement of the scores of two runs when the last 1, 2, ... 20 epochs are
   traced: read from the project page (CIFAR-10, ResNet-9) */
const AGREE = [0.2150, 0.2431, 0.2672, 0.2892, 0.3031, 0.3119, 0.3169, 0.3157, 0.3097, 0.3014, 0.2939, 0.2805, 0.2605, 0.2351, 0.1989, 0.1662, 0.1435, 0.1256, 0.1127, 0.1050];
const PX = 48, PY = 36;
function rose(g) {                                                                             // 160 x 120
  const q = g.createLinearGradient(0, 0, 0, 120); q.addColorStop(0, '#8cc6e8'); q.addColorStop(1, '#cfe6ea'); g.fillStyle = q; g.fillRect(0, 0, 160, 120); shape(g, '#54758f', 'M0 26C30 16 60 30 96 22C124 16 146 24 160 20V0H0Z');
  stroke(g, '#2f6b35', 7, 'M82 72C84 92 80 108 76 122'); shape(g, '#2f7a3a', 'M80 104C58 84 36 88 20 104C40 116 62 116 80 104Z'); shape(g, '#3f9148', 'M82 98C104 78 128 82 144 96C124 110 100 110 82 98Z'); shape(g, '#1f5a2c', 'M80 104C60 96 40 98 20 104C40 116 62 116 80 104Z');
  oval(g, '#6d0a1c', 80, 50, 40, 34); oval(g, '#b3152d', 57, 58, 22, 21, 0.6); oval(g, '#c41c35', 103, 57, 22, 22, -0.6); oval(g, '#6d0a1c', 80, 56, 27, 22); oval(g, '#d62c47', 80, 67, 25, 14); oval(g, '#c41c35', 62, 36, 19, 15, -0.7); oval(g, '#d62c47', 98, 34, 20, 15, 0.6);
  oval(g, '#6d0a1c', 80, 47, 21, 17); oval(g, '#ee5a70', 74, 47, 15, 12, -0.4); oval(g, '#6d0a1c', 81, 48, 12, 10); oval(g, '#ff8292', 83, 46, 9, 7, 0.3); oval(g, '#6d0a1c', 82, 47, 4.4, 3.6);
}
class Cinema {
  constructor(make) {
    this.make = make; this.depth = 20; this.runs = 2; this.on = [1, 1, 0, 0]; this.d = 20; this.t = 0; const n = PX * PY, r = rng(21), nrm = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
    /* each run's own part: noise that no other run repeats, a little blotchy like a small photo */
    this.noise = [0, 1, 2, 3].map(() => { const a = Float32Array.from({ length: n }, nrm), b = new Float32Array(n); let s = 0; for (let i = 0; i < n; i++) { const x = i % PX; b[i] = a[i] + 0.5 * (a[x ? i - 1 : i] + a[Math.max(0, i - PX)]); s += b[i] * b[i]; } s = Math.sqrt(s / n); return b.map((v) => v / s); });
    const c = make(160, 120), g = c.getContext('2d'); rose(g); const s = make(PX, PY), h = s.getContext('2d', { willReadFrequently: true }); h.drawImage(c, 0, 0, PX, PY); const d = h.getImageData(0, 0, PX, PY).data; this.mean = [0, 0, 0]; let v = 0;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) this.mean[k] += d[i * 4 + k] / n; this.rose = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const e = (this.rose[i * 3 + k] = d[i * 4 + k] - this.mean[k]); v += e * e; } this.sd = Math.sqrt(v / n / 3);
    this.pic = make(PX, PY); this.pg = this.pic.getContext('2d'); this.im = this.pg.createImageData(PX, PY); this.dust = [...Array(46)].map(() => [r(), r(), r(), 0.4 + r()]);
    this.crowd = [...Array(40)].map(() => [r(), r(), r(), r()]);
  }
  size(w, h, q) {
    if (this.w === w && this.h === h && this.q === q) return; this.w = w; this.h = h; this.q = q; const tall = (this.tall = w < 700), m = this.make;
    const sh = Math.min(h * (tall ? 0.56 : 0.6), (w - (tall ? 40 : 200)) * 0.75), sw = sh / 0.75; this.s = { x: (w - sw) / 2, y: h * (tall ? 0.06 : 0.075), w: sw, h: sh };
    this.pz = tall ? 0.86 : 1.15; const span = Math.min(w * (tall ? 0.8 : 0.62), 760); this.px = [0.36, 0.64, 0.08, 0.92].map((u) => (w - span) / 2 + u * span); this.py = h - 62 * this.pz;
    this.back = m(Math.round(w * q), Math.round(h * q)); const g = this.back.getContext('2d'); this.night(g);
  }
  night(g) {
    const { w, h, q } = this, s = this.s, st = new root.Street(this.make); st.movers = []; st.pan = 250; st.size(w * q, h * q, h / 1000 * 0.98 * q); st.frame(g, Math.round(w * q), Math.round(h * q), 0.04);
    g.setTransform(q, 0, 0, q, 0, 0); g.fillStyle = 'rgba(9,10,34,.42)'; g.fillRect(0, 0, w, h); const foot = h * 0.8;
    glow(g, w / 2, s.y + s.h * 0.55, s.w * 1.05, 'rgba(150,176,235,.26)', 0.8); glow(g, w / 2, foot + 10, s.w * 0.9, 'rgba(150,176,235,.22)', 0.3);
    for (const x of [s.x - 12, s.x + s.w + 4]) { box(g, '#2b2833', x, s.y - 14, 8, foot - s.y + 14, 2); box(g, '#4a4656', x, s.y - 14, 3, foot - s.y + 14, 1); } box(g, '#2b2833', s.x - 12, s.y - 14, s.w + 24, 7, 2); g.strokeStyle = '#8d86a0'; g.lineWidth = 1.2; for (const a of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + a * (s.w / 2 + 8), s.y - 10); g.lineTo(w / 2 + a * (s.w / 2 + 62), foot + 4); g.stroke(); }
    /* bulbs on a wire */
    for (const a of [-1, 1]) for (let i = 1; i < 9; i++) { const x = w / 2 + a * (s.w / 2 + 10 + i * 46), y = s.y - 8 + Math.sin(i / 9 * Math.PI) * 26 + i * 3; if (x < -10 || x > w + 10) break; glow(g, x, y + 4, 24, 'rgba(255,190,110,.5)'); oval(g, '#ffe3b0', x, y + 4, 3.4, 4.4); }
    const f = g.createLinearGradient(0, 0, 0, 40); f.addColorStop(0, '#0c0d25'); f.addColorStop(1, 'rgba(12,13,37,0)'); g.fillStyle = f; g.fillRect(0, 0, w, 40);
    this.seats = []; const rows = this.tall ? 2 : 3; for (let r = 0; r < rows; r++) { const z = lerp(this.tall ? 0.62 : 0.66, this.tall ? 0.86 : 1, r / (rows - 1)), y = lerp(h * 0.775, h * 0.885, r / (rows - 1)), step = 50 * z; for (let i = 0, x = w / 2 - Math.ceil(w / 2 / step) * step + (r % 2 ? step / 2 : 0); x < w + 30; x += step, i++) { const c = this.crowd[(i * 7 + r * 13) % 40]; if (c[0] < 0.3 || Math.abs(x - w / 2) > w * 0.5) continue; this.seats.push({ x: x + (c[1] - 0.5) * 12, y: y + (c[2] - 0.5) * 4, z, c }); } }
    for (const p of this.seats) this.viewer(g, p);
  }
  viewer(g, p) {
    g.save(); g.translate(p.x, p.y); g.scale(p.z, p.z); const c = p.c, top = ['#241f38', '#2c2136', '#1d2740', '#33233a'][Math.floor(c[3] * 4)], rim = 'rgba(176,196,246,.55)', child = c[1] > 0.78 ? 0.76 : 1; g.scale(child, child);
    box(g, ['#7a2f3c', '#2f4a7a', '#6d5a2c'][Math.floor(c[2] * 3)], -11, 14, 22, 5, 2); box(g, '#15121f', -10, 19, 3, 13); box(g, '#15121f', 7, 19, 3, 13);
    shape(g, top, 'M-16 18C-17 -4 -9 -11 0 -11C9 -11 17 -4 16 18Z'); stroke(g, rim, 1.4, 'M-14 4C-13 -6 -7 -10 0 -10C7 -10 13 -6 14 4');
    oval(g, '#17131f', 0, -21, 9.5, 11); if (c[3] > 0.6) { oval(g, '#17131f', 0, -31, 5, 5); } else if (c[3] < 0.2) { shape(g, '#5a3a2c', 'M-11 -24C-10 -36 10 -36 11 -24Z'); box(g, '#5a3a2c', -14, -26, 28, 3, 1.5); } stroke(g, rim, 1.3, 'M-7 -28C-4 -32 4 -32 7 -28'); g.restore();
  }
  get agree() { const a = clamp(this.d, 1, 20), i = Math.floor(a) - 1; return lerp(AGREE[i], AGREE[Math.min(19, i + 1)], a - 1 - i); }
  /* common part and own parts are mixed so that any two runs agree by the measured amount */
  mix() {
    const c = this.agree, on = this.on, n = Math.max(0.001, on.reduce((a, b) => a + b, 0)), own = on.reduce((a, b) => a + b * b, 0) / (n * n), k = 1 / Math.sqrt(c + (1 - c) * own), A = 46, s = Math.sqrt(c) * k * A / this.sd, z = Math.sqrt(1 - c) * k * A / n, d = this.im.data, T = [[-0.35, 1.25, 1.3], [1.4, -0.3, 1.05]];
    this.clear = Math.sqrt(c) * k;
    for (let i = 0; i < PX * PY; i++) for (let j = 0; j < 3; j++) { let v = this.mean[j] * 0.62 + 62 + this.rose[i * 3 + j] * s; for (let r = 0; r < 4; r++) if (on[r] > 0.01) { const e = this.noise[r][i] * on[r] * z; v += e > 0 ? e * T[r % 2][j] : e * 0.85; } d[i * 4 + j] = v; }
    for (let i = 3; i < d.length; i += 4) d[i] = 255; this.pg.putImageData(this.im, 0, 0);
  }
  step(dt, now) { this.t += dt; const e = now ? 1 : 1 - Math.exp(-dt * 7); this.d += (this.depth - this.d) * e; for (let i = 0; i < 4; i++) this.on[i] += ((i < this.runs ? 1 : 0) - this.on[i]) * (now ? 1 : 1 - Math.exp(-dt * 4)); const key = this.d.toFixed(2) + this.on.map((v) => v.toFixed(2)); if (key !== this.key) { this.key = key; this.mix(); } }
  draw(g) {
    const { w, h, q, s } = this; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(this.back, 0, 0); g.setTransform(q, 0, 0, q, 0, 0);
    box(g, '#0b0a14', s.x - 3, s.y - 3, s.w + 6, s.h + 6, 3); g.imageSmoothingEnabled = false; g.globalAlpha = 0.97 + 0.03 * Math.sin(this.t * 31) * Math.sin(this.t * 13); g.drawImage(this.pic, s.x, s.y, s.w, s.h); g.globalAlpha = 1; g.imageSmoothingEnabled = true;
    const v = g.createRadialGradient(w / 2, s.y + s.h / 2, s.h * 0.4, w / 2, s.y + s.h / 2, s.w * 0.72); v.addColorStop(0, 'rgba(8,8,24,0)'); v.addColorStop(1, 'rgba(8,8,24,.5)'); g.fillStyle = v; g.fillRect(s.x, s.y, s.w, s.h);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const a = this.on[i]; if (a < 0.02) continue; const x = this.px[i], y = this.py - 13 * this.pz, c = i % 2 ? '244,58,172' : '74,226,238', b = g.createLinearGradient(x, y, w / 2, s.y + s.h); b.addColorStop(0, `rgba(${c},${0.5 * a})`); b.addColorStop(1, `rgba(${c},${0.07 * a})`); g.fillStyle = b; g.beginPath(); g.moveTo(x, y); g.lineTo(s.x, s.y + s.h); g.lineTo(s.x + s.w, s.y + s.h); g.fill();
      glow(g, x, y, 26 * this.pz, `rgba(${c},${0.9 * a})`); for (let j = i; j < this.dust.length; j += 4) { const p = this.dust[j], u = (p[0] + this.t * 0.02 * p[3]) % 1, tx = lerp(x, s.x + s.w * p[1], u), ty = lerp(y, s.y + s.h, u) + Math.sin(this.t * p[3] + p[2] * 9) * 5; g.globalAlpha = a * 0.7 * Math.min(1, u * 5) * (1 - u); g.fillStyle = `rgb(${c})`; g.fillRect(tx, ty, 1.8, 1.8); g.globalAlpha = 1; } }
    g.restore(); for (let i = 0; i < 4; i++) this.projector(g, i);
  }
  projector(g, i) {
    const a = this.on[i], c = i % 2 ? PINK : CYAN, k = this.pz; g.save(); g.translate(this.px[i], this.py); g.scale(k, k); g.globalAlpha = 0.45 + 0.55 * a;
    stroke(g, '#0d0b16', 5, 'M-6 18L-20 66M6 18L20 66M0 18V66'); box(g, '#2e2a3c', -24, -12, 48, 32, 5); box(g, '#443f57', -24, -12, 48, 7, 4); box(g, '#1a1724', -8, -20, 16, 12, 2); oval(g, a > 0.3 ? c : '#3a3548', 0, -17, 5, 5);
    for (const x of [-15, 15]) { g.save(); g.translate(x, 2 - 30); g.rotate(this.t * 2.4 * a * (x < 0 ? 1 : -1)); oval(g, '#211d2e', 0, 0, 14, 14); oval(g, a > 0.3 ? c : '#4a455c', 0, 0, 12, 12); for (let j = 0; j < 5; j++) { const t = j * 1.2566; oval(g, '#211d2e', Math.cos(t) * 7, Math.sin(t) * 7, 3.1, 3.1); } oval(g, '#211d2e', 0, 0, 2.4, 2.4); g.restore(); }
    words(g, 'run ' + (i + 1), 0, 12, 13, a > 0.3 ? '#fff' : '#9b94ac', 'center'); g.restore();
  }
}
Object.assign(root, { Darkroom, Cinema, TAKI_AGREE: AGREE });
})(typeof window === 'undefined' ? globalThis : window);
