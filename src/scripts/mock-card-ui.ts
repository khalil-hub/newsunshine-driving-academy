import { fill } from '../i18n/fill';
import { openStore, questionUnderWay } from '../lib/mock/storage';

/** Someone with a mock test under way is led back to it. */
function update() {
  const store = openStore();
  for (const link of document.querySelectorAll<HTMLElement>('[data-mock-card]')) {
    const n = store && questionUnderWay(store, Date.now());
    link.dataset.link ??= link.textContent!.trim();
    link.textContent = n ? fill(link.dataset.resume!, { n }) : link.dataset.link;
  }
}

update();
window.addEventListener('storage', update);
window.addEventListener('pageshow', update);
