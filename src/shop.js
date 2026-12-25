import { products, pics, som, TELEGRAM } from './products.js';
import seated from './img/seated.webp';
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, props = {}) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, props);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const alt = (p) => `${p.name}, ${p.color.toLowerCase()}`;

/** Telegramga yozish yoki (manzil ulanmagan bo‘lsa) buni ochiq aytish. */
export function order(text, note) {
  if (!TELEGRAM) { note.textContent = 'Bu demo sayt: do‘konning Telegram manzili hali ulanmagan.'; return; }
  note.textContent = '';
  open(`https://t.me/${TELEGRAM}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}
export function sizeButtons(box, sizes, onPick) {
  box.replaceChildren(...sizes.map((s) => {
    const b = el('button', '', { textContent: s, type: 'button' }); b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { for (const o of box.children) o.setAttribute('aria-pressed', o === b); onPick(s); };
    return b;
  }));
}

/* ---------- obraz yig‘ish ---------- */
function look() {
  const root = $('#obraz'), rack = $('.rack', root), note = $('.note', root), sum = $('.sum', root);
  const slots = {
    top: ['bomberTerra', 'bomberSand', 'bomberOlive', 'bomberNavy', 'denimIndigo', 'denimBlack', 'shirtBlue', 'shirtWine', 'tee'],
    legs: ['jeansIndigo', 'jeansBlack', 'jeansSand'],
    feet: ['sneakerMidnight', 'sneakerBeach', 'sneakerStreet', 'boots'],
  };
  const chosen = {}, size = {}; let shownSum = 0, raf = 0;
  const total = () => Object.values(chosen).reduce((s, id) => s + products[id].price, 0);
  const count = () => {
    cancelAnimationFrame(raf); const from = shownSum, to = total(), t0 = performance.now();
    const step = (now) => { const k = calm ? 1 : Math.min(1, (now - t0) / 500), e = 1 - (1 - k) ** 3; shownSum = Math.round((from + (to - from) * e) / 1000) * 1000; sum.textContent = som(shownSum); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  const wear = (slot, id, delay = 0) => {
    if (chosen[slot] === id) return; chosen[slot] = id;
    const p = products[id], box = $(`.${slot}`, rack), old = [...box.children];
    const item = el('div', `item m-${p.model}`);
    // oyoq kiyimi bir dona suratga olingan: juftini ikkinchi nusxa bilan ko‘rsatamiz (etik fotosi o‘zi juft)
    for (let i = 0; i < (p.model === 'sneaker' ? 2 : 1); i++) item.append(el('img', '', { src: pics[id], alt: i ? '' : alt(p) }));
    box.append(item);
    if (calm) old.forEach((o) => o.remove()); else {
      old.forEach((o) => { o.animate([{ opacity: 1 }, { opacity: 0, transform: slot === 'feet' ? 'translateX(-70px)' : 'translateY(-50px) rotate(-5deg)' }], { duration: 230, easing: 'ease-in', fill: 'forwards' }).finished.then(() => o.remove()); });
      const kf = slot === 'feet' ? [{ opacity: 0, transform: 'translateX(90px)' }, { opacity: 1, transform: 'none' }]
        : [{ opacity: 0, transform: 'translateY(-70px) rotate(6deg)' }, { opacity: 1, transform: 'translateY(0) rotate(-2.6deg)', offset: 0.45 }, { transform: 'rotate(1.3deg)', offset: 0.7 }, { transform: 'none' }];
      item.animate(kf, { duration: slot === 'feet' ? 520 : 950, delay: 90 + delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    }
    const row = $(`[data-slot=${slot}]`, root);
    row.querySelectorAll('.opts button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
    $('.what', row).textContent = `${p.name}, ${p.color.toLowerCase()}`; $('.cost', row).textContent = som(p.price);
    note.textContent = ''; count();
  };
  for (const [slot, ids] of Object.entries(slots))
    $(`[data-slot=${slot}] .opts`, root).append(...ids.map((id) => {
      const b = el('button', '', { type: 'button', onclick: () => wear(slot, id) }); b.dataset.id = id; b.setAttribute('aria-label', alt(products[id]));
      b.append(el('img', '', { src: pics[id], alt: '' })); return b;
    }));
  sizeButtons($('.size-body', root), ['S', 'M', 'L', 'XL'], (s) => { size.body = s; note.textContent = ''; });
  sizeButtons($('.size-foot', root), ['40', '41', '42', '43', '44'], (s) => { size.foot = s; note.textContent = ''; });
  $('.mixit', root).onclick = () => Object.entries(slots).forEach(([slot, ids], i) => { const rest = ids.filter((x) => x !== chosen[slot]); wear(slot, rest[Math.random() * rest.length | 0], i * 90); });
  $('.order', root).onclick = () => {
    if (!size.body || !size.foot) { note.textContent = !size.body ? 'Avval kiyim o‘lchamini tanlang.' : 'Avval oyoq kiyimi o‘lchamini tanlang.'; return; }
    const lines = Object.values(chosen).map((id) => `- ${alt(products[id])}: ${som(products[id].price)}`);
    order(`Salom! Shu obrazni olmoqchiman:\n${lines.join('\n')}\nKiyim: ${size.body}, oyoq: ${size.foot}\nJami: ${som(total())}`, note);
  };
  wear('top', 'bomberTerra'); wear('legs', 'jeansIndigo'); wear('feet', 'sneakerMidnight');
}

/* ---------- katalog ---------- */
function catalogue(openProduct) {
  const grid = $('#katalog .grid'), models = {};
  for (const [id, p] of Object.entries(products)) (models[p.model] ||= []).push(id);
  const cards = ['bomber', 'jeans', 'tee', 'denim', 'shirt', 'sneaker', 'boots'].map((m) => {
    const ids = models[m]; let id = ids[0];
    const card = el('article', `card c-${m}`); card.dataset.kind = products[id].kind;
    const img = el('img', '', { loading: 'lazy' }), name = el('h3'), col = el('span', 'col'), price = el('span', 'price');
    const main = el('button', 'open', { type: 'button', onclick: () => openProduct(id) }), pic = el('span', 'ph'), dots = el('div', 'dots');
    const set = (n) => { id = n; const p = products[id]; img.src = pics[id]; img.alt = alt(p); name.textContent = p.name; col.textContent = p.color; price.textContent = som(p.price); [...dots.children].forEach((d) => d.setAttribute('aria-pressed', d.dataset.id === id)); };
    if (ids.length > 1) for (const n of ids) { const d = el('button', '', { type: 'button', onclick: () => set(n) }); d.dataset.id = n; d.style.setProperty('--c', products[n].hex); d.setAttribute('aria-label', products[n].color); dots.append(d); }
    pic.append(img); main.append(pic); main.setAttribute('aria-label', `${products[id].name}: batafsil`);
    const row = el('div', 'meta'), left = el('div'); left.append(name, col); row.append(left, price); card.append(main, dots, row); set(id); return card;
  });
  const photo = el('figure', 'photo'); photo.append(el('img', '', { src: seated, alt: 'Jigarrang pidjak va och shimdagi yigit kursida o‘tiribdi', loading: 'lazy' }));
  grid.append(...cards.slice(0, 5), cards[5], cards[6], photo);
  const tabs = document.querySelectorAll('#katalog .filter button');
  tabs.forEach((b) => { b.onclick = () => {
    const k = b.dataset.kind, apply = () => { tabs.forEach((o) => o.setAttribute('aria-pressed', o === b)); grid.classList.toggle('some', !!k); cards.forEach((c) => { c.hidden = !!k && c.dataset.kind !== k; }); photo.hidden = !!k; };
    if (document.startViewTransition && !calm) document.startViewTransition(apply); else apply();
  }; });
}
export function initShop(openProduct) { look(); catalogue(openProduct); }
