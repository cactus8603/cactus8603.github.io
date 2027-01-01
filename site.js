/* Runs the header picture and its controls. The drawing itself is in street.js. */
{
const $ = (id) => document.getElementById(id);
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const view = $('street'), g = view.getContext('2d'), hero = $('hero'), light = $('light');
const street = new Street(canvas);
const low = canvas(8, 8), lg = low.getContext('2d', { willReadFrequently: true });   // what the event sensor sees
const dots = canvas(8, 8), dg = dots.getContext('2d');                                // its events, as pixels
const probe = canvas(8, 8), pg = probe.getContext('2d', { willReadFrequently: true });// small copy of the frame, for the budget
let sensor, image, W, H, mode = 'both', budget = 0.3, day = 1, video = null, tick = 0, seen = true, last = 0, sharp = 1, frames = 0, spent = 0;

function resize() {
  const b = hero.getBoundingClientRect(), w = Math.round(b.width), h = Math.round(b.height);
  if (!w || !h) return;
  const dpr = Math.max(0.8, Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / (w * h))) * sharp);
  W = Math.round(w * dpr); H = Math.round(h * dpr);
  view.width = W; view.height = H;
  street.size(W, H, Math.min(0.95, Math.max(h < 450 ? 0.33 : 0.42, (h * 0.5) / 570)) * dpr);
  low.width = dots.width = Math.round(w / (w < 700 ? 2.2 : 3.1)); low.height = dots.height = Math.round((low.width * h) / w);
  probe.width = 160; probe.height = Math.round((160 * h) / w);
  sensor = new EventSensor(low.width, low.height); image = dg.createImageData(low.width, low.height);
  if (still) settle();
}

/* the viewer's own camera, if they switch it on */
function cover(c, w, h) {
  const vw = video.videoWidth || 1, vh = video.videoHeight || 1, s = Math.max(w / vw, h / vh);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.drawImage(video, (w - vw * s) / 2, (h - vh * s) / 2, vw * s, vh * s);
}
function filmed(c, w, h) {
  cover(c, w, h); c.fillStyle = 'rgba(9,10,30,' + (Math.pow(1 - day, 1.1) * 0.94).toFixed(3) + ')'; c.fillRect(0, 0, w, h);
}

function sense(dt) {
  if (video) cover(lg, low.width, low.height); else street.scene(lg, low.width, low.height);
  sensor.step(lg.getImageData(0, 0, low.width, low.height).data, dt, video ? 0.22 : 0.16, image.data);
  dg.putImageData(image, 0, 0);
}

function draw() {
  if (mode === 'labels') street.labels(g, W, H);
  else if (mode === 'events') { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0b0914'; g.fillRect(0, 0, W, H); }
  else if (video) filmed(g, W, H);
  else street.frame(g, W, H, day);
  if (tick++ % 8 === 0) measure();
  const share = mode === 'events' ? 1 : mode === 'both' ? Math.min(1, Math.max(0, (budget - 0.32) / 0.3)) : 0;
  if (share > 0) { g.imageSmoothingEnabled = false; g.globalAlpha = share; g.drawImage(dots, 0, 0, W, H); g.globalAlpha = 1; g.imageSmoothingEnabled = true; }
}

function measure() {
  if (video) filmed(pg, probe.width, probe.height); else street.frame(pg, probe.width, probe.height, day, true);
  budget = lowLightBudget(pg.getImageData(0, 0, probe.width, probe.height).data, probe.width, probe.height);
  $('budget').textContent = budget.toFixed(2); $('fill').style.width = (budget * 100).toFixed(1) + '%';
  /* headline: dark on a day sky, light on a night sky, whichever reads better */
  const sky = streetSky(day), c = [0, 1, 2].map((i) => sky[0][i] * 0.55 + sky[1][i] * 0.45);
  const lum = c.map((v) => { v /= 255; return v < 0.04 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  const Y = 0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2];
  hero.classList.toggle('dim', mode === 'events' || !!video || mode === 'labels' || 1.05 / (Y + 0.05) > (Y + 0.05) / 0.058);
}

function loop(now) {
  if (seen && !document.hidden) {
    const gap = now - last, dt = Math.min(0.05, gap / 1000 || 0.016); last = now;
    if (gap < 250) { frames++; spent += gap; }
    if (frames === 50) { if (spent / frames > 30 && sharp > 0.5) { sharp *= 0.75; resize(); } frames = spent = 0; }   // slow phone: draw fewer pixels
    if (fall) fall(now);
    street.step(dt); sense(dt); draw();
  } else last = now;
  requestAnimationFrame(loop);
}
/* one still picture, for people who ask for less motion */
function settle() { sensor.fresh = true; for (let i = 0; i < 12; i++) { street.step(0.02); sense(0.02); } tick = 0; draw(); draw(); }

function setDay(v) { day = v; light.value = Math.round((1 - v) * 100); light.setAttribute('aria-valuetext', v > 0.7 ? 'day' : v > 0.3 ? 'dusk' : 'night'); }

/* On arrival the day goes by once, then the slider is theirs. */
let fall = null;
function startFall() {
  let t0 = 0;
  fall = (now) => {
    t0 = t0 || now; const t = Math.min(1, Math.max(0, (now - t0 - 1100) / 5200)), e = t * t * (3 - 2 * t);
    setDay(1 - 0.93 * e); if (t === 1) fall = null;
  };
}

light.addEventListener('input', () => { fall = null; setDay(1 - light.value / 100); if (still) { tick = 0; draw(); draw(); } });
for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => {
  mode = b.dataset.view; tick = 0;
  for (const o of document.querySelectorAll('[data-view]')) o.setAttribute('aria-pressed', o === b);
  if (still) { draw(); draw(); }
});

const cam = $('camera');
if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) cam.hidden = false;
cam.addEventListener('click', async () => {
  const labels = document.querySelector('[data-view=labels]');
  if (video) {
    video.srcObject.getTracks().forEach((t) => t.stop()); video = null; sensor.fresh = true;
    cam.textContent = 'Try it on my camera'; labels.disabled = false; $('live').textContent = ''; return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 960 } }, audio: false });
    const v = document.createElement('video'); v.playsInline = true; v.muted = true; v.srcObject = stream; await v.play();
    if (mode === 'labels') document.querySelector('[data-view=both]').click();
    video = v; sensor.fresh = true; labels.disabled = true; fall = null; setDay(0.25);
    cam.textContent = 'Back to the street'; $('live').textContent = 'Your camera is on. The picture stays on this device.';
    if (still) requestAnimationFrame(loop);
  } catch (e) { cam.hidden = true; $('live').textContent = 'The camera is not available here.'; }
});

const card = $('card');
for (const b of document.querySelectorAll('[data-qr]')) b.addEventListener('click', () => (card.showModal ? card.showModal() : card.setAttribute('open', '')));
card.addEventListener('click', (e) => { if (e.target === card || e.target.closest('button')) card.close ? card.close() : card.removeAttribute('open'); });

/* the street once more at the foot of the page, as label colours */
const foot = $('foot'), end = new Street(canvas); end.pan = 640; end.step(6);
function drawFoot() {
  const b = foot.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  if (!b.width) return;
  foot.width = Math.round(b.width * d); foot.height = Math.round(b.height * d);
  end.size(foot.width, foot.height, (b.height / 620) * d); end.labels(foot.getContext('2d'), foot.width, foot.height);
}

setDay(still ? 0.12 : 1);
resize(); drawFoot();
let wait; const sizes = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => { resize(); drawFoot(); }, 120); });
sizes.observe(hero);
const sight = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }); sight.observe(hero);
if (!still) { startFall(); requestAnimationFrame(loop); }

/* ---------- the darkroom (RANA) and the open-air cinema (TAKI) ---------- */
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
/* Runs a drawn scene while it is on screen. show(t) plays its opening, until a
   control is touched; it starts over when the scene comes back into view. */
function stage(id, thing, placed, show, length) {
  const c = $(id), g = c.getContext('2d'); let on = false, touched = false, clock = 0, before = 0, rough = 1, seenFrames = 0, spentMs = 0;
  const once = () => { thing.step(0.02, true); placed(1); thing.draw(g); };
  const fit = () => {
    const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    const q = Math.max(Math.min(1, devicePixelRatio || 1), Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / (w * h))) * rough); c.width = Math.round(w * q); c.height = Math.round(h * q); thing.size(w, h, q); once();
  };
  const run = (now) => {
    if (!on) return; const gap = now - before, dt = Math.min(0.04, gap / 1000 || 0.016); before = now;
    if (gap < 250) { seenFrames++; spentMs += gap; } if (seenFrames === 60) { if (spentMs / 60 > 32 && rough > 0.5) { rough *= 0.75; fit(); } seenFrames = spentMs = 0; }
    if (!touched && clock < length) { clock += dt; show(clock); }
    if (!document.hidden) { thing.step(dt); placed(dt); thing.draw(g); } requestAnimationFrame(run);
  };
  const watch = new IntersectionObserver((e) => { const v = e[e.length - 1].isIntersecting; if (v === on) return; on = v; if (still) { if (v) fit(); on = false; return; } if (v) { if (!touched) { clock = 0; show(0); } before = performance.now(); requestAnimationFrame(run); } }, { threshold: 0.3 });
  let hold; const sized = new ResizeObserver(() => { clearTimeout(hold); hold = setTimeout(fit, 120); });
  fit(); watch.observe(c); sized.observe(c); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('600 15px Barlow'), document.fonts.load('700 22px Barlow')]).then(() => { thing.q = 0; fit(); }, () => {});   // the backdrop holds lettering too
  if (still) show(length);
  return { touch() { touched = true; if (still) once(); }, redraw() { if (still) once(); } };
}

{
  const room = new Darkroom(canvas), card = $('cover'), slide = $('evidence'), nth = (n) => n + (['', 'st', 'nd', 'rd'][n] || 'th'); let want = 'rest', at = null, held = null, told = '';
  const say = () => {
    const [n, y] = room.rank, a = want ? want === 'on' : room.covered > 0.6, e = want ? want === 'off' : room.elsewhere > 0.6, z = room.score, part = Math.round(room.share * 100);
    $('rankNo').textContent = nth(n); $('rankYes').textContent = nth(y); slide.setAttribute('aria-valuetext', part + ' percent of the correction');
    const t = a ? (part > 50 ? 'Without the carrots in sight, the evidence is gone and the score drops below zero.' : 'The carrots are covered, and the score alone hardly notices.') : e && part > 50 ? 'The same area covered elsewhere changes almost nothing.' : part === 0 ? 'The score alone puts the photo without a carrot first.' : part < 100 ? 'With ' + part + '% of the evidence, the photo with all three is ' + nth(y) + '.' : 'With the evidence read, the photo with all three comes first.';
    $('rankNo').parentElement.parentElement.classList.toggle('faint', room.covered > 0.05 || room.elsewhere > 0.05);
    if (t !== told) $('ranaSay').textContent = told = t;
    for (const b of document.querySelectorAll('[data-cover]')) b.setAttribute('aria-pressed', b.dataset.cover === want);
  };
  const place = (dt) => {
    const c = room.card, to = held || want; if (typeof to === 'string') { const p = c[to]; if (!at || dt === 1) at = { x: p.x, y: p.y }; else { const k = 1 - Math.exp(-dt * 9); at.x += (p.x - at.x) * k; at.y += (p.y - at.y) * k; } }
    if (held) { at.x = Math.min(at.x, room.w - c.w); at.y = Math.min(at.y, room.h - c.h); }
    card.style.width = c.w + 'px'; card.style.height = c.h + 'px'; card.style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px)'; card.style.visibility = 'visible'; room.cover(at.x, at.y); say();
  };
  const move = (x, y) => { const c = room.card; at = { x: Math.min(room.w - c.w, Math.max(0, x)), y: Math.min(room.h - c.h, Math.max(0, y)) }; held = at; want = null; };
  const play = stage('darkroom', room, place, (t) => { room.share = Math.round(ease((t - 1.4) / 3.4) * 20) / 20; slide.value = room.share * 20; }, 5);
  slide.addEventListener('input', () => { play.touch(); room.share = slide.value / 20; play.redraw(); });
  for (const b of document.querySelectorAll('[data-cover]')) b.addEventListener('click', () => { play.touch(); held = null; want = b.dataset.cover; if (want !== 'rest' && room.share < 0.5) { room.share = 1; slide.value = 20; } card.classList.remove('hint'); play.redraw(); });
  card.classList.add('hint'); let grip = null;
  card.addEventListener('pointerdown', (e) => { e.preventDefault(); card.focus(); card.setPointerCapture(e.pointerId); grip = { x: e.clientX - at.x, y: e.clientY - at.y }; play.touch(); card.classList.remove('hint'); });
  card.addEventListener('pointermove', (e) => { if (grip) { move(e.clientX - grip.x, e.clientY - grip.y); play.redraw(); } });
  for (const n of ['pointerup', 'pointercancel']) card.addEventListener(n, () => { grip = null; });
  card.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); play.touch(); move(at.x + d[0] * 12, at.y + d[1] * 12); play.redraw(); });
}

{
  const cinema = new Cinema(canvas), cut = $('trace'), icon = $('blame').getContext('2d');
  /* what each way blames most for a rose, as small drawings */
  const ink = { '.': '#20222c', a: '#565c6b', b: '#a9d7ea', c: '#e9f6fb', d: '#7d5a3c', s: '#9fcbe6', r: '#c22438', p: '#ef6b6b', t: '#5a3b2c', g: '#6f8f58' };
  const TV = ['................', '................', '..aaaaaaaaaaaa..', '..abbbbbbbbbba..', '..abccbbbbbbba..', '..abcbbbbbbbba..', '..abbbbbbbbbba..', '..abbbbbbbbcba..', '..abbbbbbbccba..', '..aaaaaaaaaaaa..', '......aaaa......', '....aaaaaaaa....', 'dddddddddddddddd', 'dddddddddddddddd', '................', '................'];
  const MAPLE = ['ssssssssssssssss', 'sssssrrrrsssssss', 'sssrrrprrrrsssss', 'ssrrprrrrprrssss', 'srrrrrprrrrrrsss', 'srprrrrrrprrrrss', 'rrrrprrrrrrrprss', 'rrrrrrtrrprrrrrs', 'srrprrtrrrrrrrrs', 'ssrrrrttrtrrprss', 'sssssrrttrrrssss', 'sssssssttsssssss', 'sssssssttsssssss', 'ggggggttttgggggg', 'gggggggggggggggg', 'gggggggggggggggg'];
  const paint = (m) => m.forEach((row, y) => [...row].forEach((k, x) => { icon.fillStyle = ink[k]; icon.fillRect(x, y, 1, 1); }));
  let shown = '';
  const say = () => {
    const d = cinema.depth, share = Math.round(TAKI_AGREE[d - 1] * 100), key = d + '/' + cinema.runs; if (key === shown) return; shown = key;
    cut.style.setProperty('--cut', (20 - d) * 5 + '%'); cut.setAttribute('aria-valuetext', 'last ' + d + ' of 20 epochs'); $('kept').textContent = d + ' of 20'; $('agree').textContent = share + '%'; $('agreeFill').style.width = share + '%';
    for (const b of document.querySelectorAll('[data-plan]')) b.setAttribute('aria-pressed', b.dataset.plan === d + ',' + cinema.runs);
    /* the two results from the paper are told only at the two settings they belong to */
    const whole = d === 20 && cinema.runs === 2, taki = d === 8 && cinema.runs === 4; $('blame').hidden = !whole && !taki; if (whole || taki) paint(taki ? MAPLE : TV);
    $('takiSay').textContent = taki ? 'Asked which training image hurt a rose the most, TAKI blames a red maple.' : whole ? 'Asked which training image hurt a rose the most, two whole runs blame a television.' : (d > 1 ? 'Playing the last ' + d + ' epochs of ' : 'Playing only the last epoch of ') + (cinema.runs === 4 ? 'four' : 'two') + ' runs.';
  };
  const set = (d, n) => { cinema.depth = d; cinema.runs = n; cut.value = 20 - d; say(); };
  const play = stage('cinema', cinema, () => {}, (t) => set(20 - Math.round(ease((t - 1.6) / 2.6) * 12), t > 4.7 ? 4 : 2), 5);
  cut.addEventListener('input', () => { play.touch(); set(20 - Math.min(19, cut.value), cinema.runs); play.redraw(); });
  for (const b of document.querySelectorAll('[data-plan]')) b.addEventListener('click', () => { play.touch(); const [d, n] = b.dataset.plan.split(',').map(Number); set(d, n); play.redraw(); });
}
}
