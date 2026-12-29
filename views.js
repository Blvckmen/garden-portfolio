/* Garden portfolio template. Copyright (c) 2026 Daniel Obeng, danielobeng.dev. MIT licence. */
/* The words, pictures and buttons for each project, built from content.js. */
window.Views = (() => {
  // el('p', { class: 'x' }, 'words', child). Words are always added as plain text.
  function el(tag, props = {}, ...children) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...children.filter(c => c !== null && c !== undefined && c !== false));
    return e;
  }

  const DRAWN = {
    left: '<path d="M14.500 5.500 8 12l6.500 6.500"/>', right: '<path d="M9.500 5.500 16 12l-6.500 6.500"/>', close: '<path d="m6.500 6.500 11 11M17.500 6.500l-11 11"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
    moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z"/>',
  };
  function drawn(name) {
    const s = el('span', { class: 'drawn', 'aria-hidden': 'true' });
    s.innerHTML = `<svg viewBox="0 0 24 24">${DRAWN[name]}</svg>`;
    return s;
  }

  const list = v => Array.isArray(v) ? v : v ? [v] : [];

  function details(item, say, openApp) {
    const page = el('div', { class: 'page' });
    if (item.picture) page.append(el('img', { class: 'top', src: item.picture, alt: item.alt || '' }));
    const words = el('div', { class: 'words' });
    words.append(el('h2', { tabindex: '-1' }, item.title || item.name));
    for (const t of list(item.text)) words.append(el('p', {}, t));
    if (item.app) words.append(el('button', { class: 'button main', onclick: () => openApp(item) }, item.appButton || 'Open ' + item.name));
    if (item.email) {
      const copy = el('button', { class: 'button', onclick: async () => {
        try { await navigator.clipboard.writeText(item.email); copy.textContent = 'Copied'; say('Address copied'); }
        catch { getSelection().selectAllChildren(address); copy.textContent = 'Press Ctrl+C or ⌘C'; }
        setTimeout(() => copy.textContent = 'Copy address', 2500);
      } }, 'Copy address');
      const address = el('a', { class: 'address', href: 'mailto:' + item.email }, item.email);
      words.append(el('div', { class: 'mail' }, address, copy));
    }
    if (item.facts) {
      const dl = el('dl');
      for (const [k, v] of Object.entries(item.facts)) dl.append(el('div', {}, el('dt', {}, k), el('dd', {}, v)));
      words.append(dl);
    }
    if (list(item.links).length) {
      const row = el('div', { class: 'links' });
      for (const l of list(item.links)) row.append(el('a', { class: 'button', href: l.url, target: '_blank', rel: 'noopener' }, l.name, el('span', { class: 'unseen' }, ' (opens a new tab)')));
      words.append(row);
    }
    if (words.childNodes.length) page.append(words);
    if (list(item.pictures).length) {
      const set = el('div', { class: 'set' });
      for (const p of list(item.pictures)) {
        const f = el('figure', {}, el('img', { src: p.file, alt: p.alt || '', loading: 'lazy' }), p.caption && el('figcaption', {}, p.caption));
        const b = el('button', { class: 'picture', 'aria-pressed': 'false', onclick: () => {
          const big = !b.classList.contains('big');
          for (const o of set.children) { o.classList.remove('big'); o.setAttribute('aria-pressed', 'false'); }
          b.classList.toggle('big', big); b.setAttribute('aria-pressed', big);
          if (big) b.scrollIntoView({ block: 'nearest' });
        } }, f);
        set.append(b);
      }
      page.append(set);
    }
    return page;
  }

  return { el, drawn, details };
})();
