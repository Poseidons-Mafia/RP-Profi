// Levelauswahl: Kategorien, teils in aufklappbaren Ordnern, darin eine Karte je Level und Platzhalter für die freien Plätze
import { categories, inCategory, SLOTS } from './categories.js';
import { GOLD, medalFor, medalIcon } from './medals.js';

const el = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });

// best(level): Bestzeit in Sekunden oder undefined, fmt: macht Text daraus. onPick(level): Karte gewählt
export function buildPicker(root, levels, { best, fmt, onPick, onClose }) {
  const tabs = root.querySelector('#cats'), grid = root.querySelector('#cards'), name = root.querySelector('#catName'), info = root.querySelector('#catInfo'), traits = root.querySelector('#catTraits');
  const total = root.querySelector('#golds');
  let current;
  const folders = {};   // Name -> { head, list, open(ja) }
  function folder(title) {
    const head = el('button', 'folder', title), list = el('div', 'inside');
    const open = on => { head.setAttribute('aria-expanded', on); list.hidden = !on; };
    head.addEventListener('click', () => open(list.hidden));
    list.setAttribute('role', 'group'); list.setAttribute('aria-label', title);
    tabs.append(head, list); open(false);
    return { list, open };
  }
  const buttons = categories.map(c => {
    const b = el('button', '', c.name);
    b.addEventListener('click', () => show(c));
    (c.folder ? (folders[c.folder] ??= folder(c.folder)).list : tabs).append(b);
    return b;
  });
  Object.values(folders)[0]?.open(true);   // die Kampagne ist immer zu sehen
  function card(l) {
    const b = el('button', 'card'), img = el('img', ''), time = best(l);
    img.src = `img/${l.id}.jpg`; img.alt = '';
    b.append(img, el('b', '', l.name), el('span', '', l.info), el('time', '', time ? `Beste ${fmt(time)}` : 'Noch keine Zeit'));
    // Bronze, Silber und Gold oben auf dem Bild. Mint bleibt hier unerwähnt, auch wenn man es hat
    const got = medalFor(l.id, time), row = el('span', 'medals');
    for (let i = 0; i <= GOLD; i++) row.append(medalIcon(i, i > got));
    b.append(row);
    if (l === current) b.setAttribute('aria-current', 'true');
    b.addEventListener('click', () => onPick(l));
    return b;
  }
  function show(c) {
    const list = inCategory(levels, c);
    categories.forEach((k, i) => buttons[i].setAttribute('aria-pressed', k === c));
    if (c.folder) folders[c.folder].open(true);
    buttons[categories.indexOf(c)].scrollIntoView({ block: 'nearest', inline: 'center' });
    name.textContent = c.name; info.textContent = c.info;
    traits.replaceChildren(...c.traits.map(t => el('li', '', t)));
    grid.replaceChildren(...list.map(card), ...Array.from({ length: c.folder ? 0 : Math.max(0, SLOTS - list.length) }, () => el('div', 'card soon', 'Kommt noch')));
    grid.parentElement.scrollTop = 0;
  }
  root.querySelector('#back').addEventListener('click', onClose);
  return {
    get open() { return !root.hidden; },
    show(level) {
      current = level; root.hidden = false;
      const golds = levels.filter(l => medalFor(l.id, best(l)) >= GOLD).length;
      total.replaceChildren(medalIcon(GOLD), golds === levels.length ? 'Alles geschafft' : `${golds} von ${levels.length}`);
      show(categories.find(c => c.id === level.cat));
      grid.querySelector('[aria-current]').focus({ preventScroll: true });
    },
    hide() { root.hidden = true; },
  };
}
