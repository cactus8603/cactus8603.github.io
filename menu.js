/* The menu drawer on phones and tablets, and the QR card. */
{
const $ = (id) => document.getElementById(id), side = $('side'), opener = $('open'), wide = matchMedia('(min-width: 1100px)');
const rest = [document.querySelector('.bar'), document.querySelector('main'), document.querySelector('footer')].filter(Boolean);
function menu(on) {
  side.classList.toggle('open', on); document.documentElement.classList.toggle('held', on);
  opener.setAttribute('aria-expanded', on); for (const r of rest) r.inert = on;
  if (on) $('close').focus(); else if (!wide.matches) opener.focus({ preventScroll: true });
}
opener.addEventListener('click', () => menu(true));
$('close').addEventListener('click', () => menu(false));
$('shade').addEventListener('click', () => menu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && side.classList.contains('open')) menu(false); });
if (wide.addEventListener) wide.addEventListener('change', () => { if (side.classList.contains('open')) menu(false); });
addEventListener('pageshow', (e) => { if (e.persisted && side.classList.contains('open')) menu(false); });   // coming back with the browser's own button

const card = $('card');
for (const b of document.querySelectorAll('[data-qr]')) b.addEventListener('click', () => { if (side.classList.contains('open')) menu(false); card.showModal ? card.showModal() : card.setAttribute('open', ''); });
card.addEventListener('click', (e) => { if (e.target === card || e.target.closest('button')) card.close ? card.close() : card.removeAttribute('open'); });
}
