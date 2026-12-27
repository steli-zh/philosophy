// Search and filters for explore.html. The choices are kept in the address, so the back button returns to them.
const form = document.getElementById('filters');
const clear = document.getElementById('clear');
const found = document.getElementById('found');
const none = document.getElementById('none');
const fields = [...form.elements];

// Lower case without accents, so that "nahua" also finds "Náhua".
const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'").toLowerCase();
const tiles = [...document.querySelectorAll('#grid > li')].map(li => ({ li, text: plain(`${li.textContent} ${li.dataset.search}`) }));

function show() {
  const words = plain(form.elements.q.value).split(/\s+/).filter(Boolean);
  const chosen = fields.filter(f => f.name !== 'q' && f.value);
  let count = 0;
  for (const { li, text } of tiles) {
    const match = words.every(w => text.includes(w)) && chosen.every(f => li.dataset[f.name].split(' ').includes(f.value));
    li.hidden = !match;
    if (match) count++;
  }
  found.textContent = count === 1 ? '1 philosophy' : `${count} philosophies`;
  none.hidden = count > 0;
  clear.hidden = !words.length && !chosen.length;

  const query = new URLSearchParams(fields.filter(f => f.value).map(f => [f.name, f.value])).toString();
  try { history.replaceState(null, '', query ? `?${query}` : location.pathname); } catch { /* some previews block this */ }
}

const given = new URLSearchParams(location.search);
for (const f of fields) {
  f.value = given.get(f.name) || '';
  if (f.selectedIndex === -1) f.value = ''; // an address with a choice that doesn't exist
}

form.addEventListener('input', show);
form.addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); }); // closes the phone keyboard
clear.addEventListener('click', () => {
  for (const f of fields) f.value = '';
  show();
  form.elements.q.focus({ preventScroll: true });
});
show();
