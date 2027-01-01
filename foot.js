/* The opening street once more at the foot of a page, in label colours. */
{
const foot = document.getElementById('foot'), make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const end = new Street(make); end.pan = 640; end.step(6);
function drawFoot() {
  const b = foot.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  if (!b.width) return;
  foot.width = Math.round(b.width * d); foot.height = Math.round(b.height * d);
  end.size(foot.width, foot.height, (b.height / 620) * d); end.labels(foot.getContext('2d'), foot.width, foot.height);
}
drawFoot();
let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(drawFoot, 120); }).observe(foot);
}
