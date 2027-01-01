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



setDay(still ? 0.12 : 1);
resize();
let wait; const sizes = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => { resize(); }, 120); });
sizes.observe(hero);
const sight = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }); sight.observe(hero);
if (!still) { startFall(); requestAnimationFrame(loop); }
}
