/* Garden portfolio template. Copyright (c) 2026 Daniel Obeng, danielobeng.dev. MIT licence. */
/* Everything over the garden: the card, the menu, labels, links and the plain page people get when 3D isn't possible. */
(() => {
  const me = window.PORTFOLIO, $ = id => document.getElementById(id), root = document.documentElement;
  function help(text) { document.body.append(Object.assign(document.createElement('p'), { className: 'help', textContent: text })); root.classList.add('ready'); }
  if (!me) return help("content.js has a mistake in it, so the page can't read it. Look at the last line you changed: it's usually a missing comma or quote.");
  if (!Array.isArray(me.garden)) return help('content.js needs a list called garden, with at least one { ... } in it.');

  const { el, drawn, details } = Views, items = me.garden.filter((o, i, all) => o && o.id && o.name && all.findIndex(p => p?.id === o.id) === i);
  if (items.length < me.garden.length) console.warn('content.js: something in the garden has no id or name, or shares its id with something else, so it was left out.');
  const name = String(me.name || 'Your name'), rows = (name.includes('|') ? name.split('|') : name.split(' ')).map(r => r.trim()).filter(Boolean), full = rows.join(' ');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), dark = matchMedia('(prefers-color-scheme: dark)'), ask = new URLSearchParams(location.search);
  const keep = { get(k) { try { return localStorage.getItem('garden-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('garden-' + k, v); } catch { /* private window */ } } };
  const say = text => { $('says').textContent = ''; setTimeout(() => $('says').textContent = text, 40); };
  let still = keep.get('still') ? keep.get('still') === 'yes' : calm.matches, garden = null, here = -1, plain = false;

  $('hello').querySelector('h1').append(...rows.map((r, i) => el('span', {}, r + (i < rows.length - 1 ? ' ' : ''))));
  $('home').textContent = full; $('intro').textContent = me.intro || ''; $('start').textContent = me.start || 'Walk the garden';
  $('hint').textContent = matchMedia('(pointer: coarse)').matches ? 'Tap a sculpture to visit it. Drag across the sand to rake it.' : 'Drag across the sand to rake it.';
  $('back').append(drawn('left')); $('back').setAttribute('aria-label', 'Previous'); $('next').append(drawn('right')); $('next').setAttribute('aria-label', 'Next'); $('shut').append(drawn('close')); $('shut').setAttribute('aria-label', 'Close');
  const labels = items.map((o, i) => { const a = el('a', { href: '#' + o.id, onpointerenter: () => garden?.over(i), onpointerleave: () => garden?.over(-1), onfocus: () => garden?.over(i), onblur: () => garden?.over(-1) }, o.name); $('labels').append(a); return a; });

  // ---- Colours, day and night ---------------------------------------------------------------
  const COLOURS = { dawn: 'Dawn', moss: 'Moss', rose: 'Rose' }; let colours = me.chooseColours && keep.get('colours') || me.colours, light = keep.get('light') || me.light;
  if (!Object.hasOwn(COLOURS, colours)) colours = 'dawn';
  function paint(quick) {
    const night = light === 'night' || (light !== 'day' && dark.matches); root.dataset.colours = colours; root.dataset.light = night ? 'night' : 'day';
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--ground').trim();
    $('light').replaceChildren(drawn(night ? 'sun' : 'moon')); $('light').title = night ? 'Day' : 'Night'; $('light').setAttribute('aria-label', night ? 'Switch to day' : 'Switch to night');
    for (const b of $('menu').querySelectorAll('[data-pick]')) b.setAttribute('aria-pressed', b.dataset.pick === colours);
    garden?.mood(colours, night, quick === true);
  }
  $('light').onclick = () => { light = root.dataset.light === 'night' ? 'day' : 'night'; keep.set('light', light); paint(); }; dark.addEventListener('change', () => paint());

  // ---- Moving around ----------------------------------------------------------------------------
  const linkTo = i => i < 0 ? location.pathname + location.search : '#' + items[i].id;
  function show(i, { focus = true, quiet = false } = {}) {
    here = i; root.classList.toggle('visiting', i >= 0); root.classList.add('moved'); garden?.go(i); labels.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const card = $('card'); if (i < 0) { card.hidden = true; $('inside').replaceChildren(); if (focus) $('start').focus({ preventScroll: true }); return; }
    $('inside').replaceChildren(details(items[i], say, openApp)); $('inside').scrollTop = 0; $('count').textContent = `${i + 1} of ${items.length}`; card.setAttribute('aria-label', items[i].name); card.hidden = false;
    if (!still && !quiet) card.animate([{ opacity: 0, translate: innerWidth > 760 ? '-28px 0' : '0 40px' }, { opacity: 1, translate: '0 0' }], { duration: 520, delay: 260, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (focus) $('inside').querySelector('h2').focus({ preventScroll: true });
  }
  function go(i) { if (plain) return; i = i < -1 ? items.length - 1 : i >= items.length ? -1 : i; if (i === here) return; history.pushState(null, '', linkTo(i)); show(i); }
  const fromLink = () => { let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* not one of ours */ } return items.findIndex(o => o.id === id); };
  addEventListener('popstate', () => { if (plain) return; closeApp(); const i = fromLink(); if (i !== here) show(i); });
  $('labels').addEventListener('click', e => { const a = e.target.closest('a'); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(labels.indexOf(a)); } });
  $('start').onclick = () => go(0); $('home').onclick = () => { if (plain) scrollTo(0, 0); else go(-1); }; $('back').onclick = () => go(here - 1); $('next').onclick = () => go(here + 1);
  addEventListener('keydown', e => {
    if (plain || $('app').open || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select')) return;
    if (e.key === 'Escape') { if (!$('menu').hidden) { menu(false); $('menu-button').focus(); } else if (here >= 0) go(-1); } else if (e.key === 'ArrowRight') go(here + 1); else if (e.key === 'ArrowLeft') go(here - 1);
  });
  /* On a phone, a swipe goes on or back: sideways, or up and down, starting anywhere, however short. taken() says when a swipe on the picture already means something else */
  function swipes(move, taken = () => false) {
    let s = null; const scrolls = b => { for (; b && b !== document.body; b = b.parentElement) if (b.scrollHeight > b.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(b).overflowY)) return true; return false; };
    addEventListener('touchstart', e => { const t = e.touches[0]; s = e.touches.length > 1 || root.classList.contains('plain') || document.querySelector('dialog[open]') || e.target.closest('input, textarea, select, #top, #menu') ? null : { x: t.clientX, y: t.clientY, t: e.timeStamp, picture: e.target.matches('canvas'), long: scrolls(e.target) }; }, { passive: true }); addEventListener('touchcancel', () => { s = null; });
    addEventListener('touchend', e => { const h = s; s = null; if (!h) return; const x = e.changedTouches[0].clientX - h.x, y = e.changedTouches[0].clientY - h.y, side = Math.abs(x) > Math.abs(y), far = side ? x : y; if (Math.abs(far) < 32 || (!side && h.long) || (h.picture && taken({ side, quick: e.timeStamp - h.t < 320 }))) return; move(-Math.sign(far)); });
  }
  swipes(d => { if (here >= 0 || d > 0) go(here + d); }, w => !w.quick);   // a slow drag rakes the sand
  let rolled = 0, rolledAt = 0, rest = 0;
  addEventListener('wheel', e => {   // one roll of the wheel, one step along the path
    if (plain || $('app').open || e.ctrlKey || e.target.closest('#menu')) return; const box = e.target.closest('#inside'), t = performance.now();
    if (box && box.scrollHeight > box.clientHeight + 2) { const end = e.deltaY > 0 ? box.scrollTop + box.clientHeight >= box.scrollHeight - 2 : box.scrollTop <= 0; if (!end) { rest = t + 500; return; } }
    if (t - rolledAt > 220) rolled = 0; rolledAt = t; if (t < rest) return; rolled += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(rolled) > 40) { const to = here + Math.sign(rolled); rolled = 0; rest = t + 950; if (to >= -1 && to < items.length) go(to); }
  }, { passive: true });

  // ---- Things people can try ---------------------------------------------------------------------
  const app = $('app');
  function openApp(item) { app.querySelector('h2').textContent = item.name; app.querySelector('div').replaceChildren(el('iframe', { src: item.app, title: item.name, allow: 'autoplay; fullscreen; clipboard-write' })); app.showModal(); garden?.pause(true); if (!still) app.animate([{ opacity: 0, transform: 'translateY(6vh) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.25,1)' }); }
  function closeApp() { if (app.open) app.close(); }
  app.addEventListener('close', () => { app.querySelector('div').replaceChildren(); garden?.pause(false); }); $('shut').onclick = closeApp; app.addEventListener('click', e => { if (e.target === app) closeApp(); });

  // ---- Menu ------------------------------------------------------------------------------------------
  const M = $('menu'), choice = (text, act) => el('button', { onclick: act }, text);
  M.append(el('div', { class: 'all' }, ...items.map((o, i) => choice(o.name, () => { menu(false); if (plain) document.getElementById('page-' + o.id).scrollIntoView(); else go(i); }))));
  if (me.chooseColours) M.append(el('div', { class: 'colours', role: 'group', 'aria-label': 'Colours' }, ...Object.entries(COLOURS).map(([id, label]) => el('button', { 'data-pick': id, 'aria-pressed': 'false', onclick: () => { colours = id; keep.set('colours', id); paint(); } }, el('i', { class: id }), label))));
  const motion = choice('', () => { still = !still; keep.set('still', still ? 'yes' : 'no'); motion.textContent = still ? 'Turn motion on' : 'Turn motion off'; garden?.run(); }); motion.textContent = still ? 'Turn motion on' : 'Turn motion off';
  const page = choice('Read as a page', () => { menu(false); plain ? showGarden() : showPage(); }); M.append(el('div', { class: 'ways' }, page, motion));
  if (me.credit) M.append(el('p', { class: 'credit' }, 'Design by ', el('a', { href: 'https://danielobeng.dev', target: '_blank', rel: 'noopener' }, 'Daniel Obeng')));
  function menu(v) { M.hidden = !v; $('menu-button').setAttribute('aria-expanded', v); if (v) M.querySelector('button').focus(); }
  $('menu-button').onclick = () => menu(M.hidden); addEventListener('pointerdown', e => { if (!M.hidden && !e.target.closest('#menu, #menu-button')) menu(false); }, true); M.addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('#menu, #menu-button')) menu(false); });

  // ---- The same portfolio as an ordinary page ------------------------------------------------------------
  function showPage() {
    plain = true; root.classList.add('plain', 'ready'); garden?.pause(true); $('card').hidden = true; const list = $('list'); list.hidden = false;
    if (!list.childNodes.length) list.append(...items.map(o => { const s = el('section', { id: 'page-' + o.id, 'aria-label': o.name }, details(o, say, openApp)); s.style.setProperty('--own', o.colour || 'currentColor'); return s; }));
    page.textContent = 'Back to the garden'; page.hidden = motion.hidden = !garden; const i = here >= 0 ? here : fromLink(); if (i >= 0) document.getElementById('page-' + items[i].id).scrollIntoView(); else scrollTo(0, 0);
  }
  function showGarden() { plain = false; root.classList.remove('plain'); $('list').hidden = true; page.textContent = 'Read as a page'; garden.pause(false); show(here, { focus: false, quiet: true }); }

  // ---- Start ---------------------------------------------------------------------------------------------------
  paint(true);
  function begin() {
    const first = fromLink();
    try {
      if (ask.has('page')) throw null;
      const q = ask.get('quality');
      garden = makeGarden({ canvas: $('garden'), name: rows, items, still: () => still, quality: q === null ? undefined : Math.min(2, Math.max(0, +q || 0)), onPick: go, onRake: () => root.classList.add('raked'),
        onSlow: () => { showPage(); garden = null; page.hidden = motion.hidden = true; } });
    } catch (error) { if (error) console.warn('The 3D garden could not start, so this is the page version.', error); return showPage(); }
    paint(true); if (first >= 0) show(first, { focus: false, quiet: true }); garden.start(first); requestAnimationFrame(() => root.classList.add('ready')); setTimeout(() => root.classList.add('settled'), still || first >= 0 ? 0 : 3300); window.GARDEN = garden;
    (function follow() { requestAnimationFrame(follow); if (plain || here >= 0 || document.hidden) return; labels.forEach((a, i) => { const p = garden?.spot(i); if (p) a.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) translate(-50%, 0)`; a.classList.toggle('off', !p || p[0] < 30 || p[0] > innerWidth - 30); }); })();
  }
  // Let the name and colours appear before the heavier work starts
  requestAnimationFrame(() => setTimeout(begin, 30));
})();
