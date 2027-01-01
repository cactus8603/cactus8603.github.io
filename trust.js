/* The Whom to Trust page: pick a way of telling the past, see what the model reads and what it does. */
{
const rain = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1], tim = [1, 1, 1, 0, 1, 0, 0, 0, 1, 0];   // ten made-up days: did it rain, was Tim right (Joe always says the opposite)
const word = (r) => (r ? 'rain' : 'dry'), read = document.getElementById('read'), days = document.getElementById('days');
const ways = {
  full: rain.map((r, i) => `Day ${i + 1}: Tim said ${word(tim[i] ? r : !r)}, Joe said ${word(tim[i] ? !r : r)}. It ${r ? 'rained' : 'stayed dry'}.`),
  right: tim.map((t, i) => `Day ${i + 1}: ${t ? 'Tim' : 'Joe'} was right.`),
  counts: ['In the last 5 days, Tim was right once and Joe was right 4 times.'],
  bayes: ['No language model here. This is a statistical learner that keeps track of who is reliable and how quickly that changes.'],
};
const pick = (way) => {
  read.replaceChildren(...ways[way].map((t) => { const p = document.createElement('p'); p.textContent = t; return p; }));
  days.classList.toggle('late', way === 'counts');
  for (const b of document.querySelectorAll('[data-read]')) b.setAttribute('aria-pressed', b.dataset.read === way);
};
for (const b of document.querySelectorAll('[data-read]')) b.addEventListener('click', () => pick(b.dataset.read));
pick('full');
}
