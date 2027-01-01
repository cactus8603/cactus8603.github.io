/* Runs the two drawn scenes, the darkroom (RANA) and the open-air cinema (TAKI). The drawings are in scenes.js. */
{
const $ = (id) => document.getElementById(id);
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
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

if ($('darkroom')) {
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

if ($('cinema')) {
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
