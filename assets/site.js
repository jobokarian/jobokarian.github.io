// Light/dark button, skill filter, project panels and copy-link button. No libraries, no build.
{
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');

  // ---- Light/dark button ----
  const themeButton = document.querySelector('.theme');
  if (themeButton) {
    const current = () => root.dataset.theme || (system.matches ? 'dark' : 'light');
    const label = () => themeButton.setAttribute('aria-label',
      `Switch to ${current() === 'dark' ? 'light' : 'dark'} mode`);
    themeButton.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      const matchesSystem = next === (system.matches ? 'dark' : 'light');
      // Choosing the same as the system goes back to following the system.
      if (matchesSystem) delete root.dataset.theme; else root.dataset.theme = next;
      try {
        if (matchesSystem) localStorage.removeItem('theme'); else localStorage.setItem('theme', next);
      } catch {}
      label();
    });
    system.addEventListener('change', label);
    label();
  }

  // ---- Page menu ----
  // The menu opens by itself; this closes it on Escape or a click elsewhere.
  const pages = document.querySelector('.pages');
  if (pages) {
    document.addEventListener('click', event => { if (!pages.contains(event.target)) pages.open = false; });
    pages.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !pages.open) return;
      pages.open = false;
      pages.querySelector('summary').focus();
    });
  }

  // ---- Photo at the top ----
  // Picks one of the photos listed in index.html, and not the same one twice in a row.
  const hero = document.querySelector('.hero[data-photos]');
  if (hero) {
    const names = hero.dataset.photos.trim().split(/\s+/);
    let last = null;
    try { last = localStorage.getItem('hero'); } catch {}
    const choices = names.filter(name => name !== last);
    const name = choices[Math.floor(Math.random() * choices.length)] || names[0];
    try { localStorage.setItem('hero', name); } catch {}
    const photo = new Image();
    photo.alt = '';                      // decoration, so screen readers skip it
    photo.onload = () => photo.classList.add('ready');
    // Small screens get the smaller file.
    photo.src = `assets/photos/${name}${matchMedia('(max-width: 700px)').matches ? '-small' : ''}.jpg`;
    hero.prepend(photo);
  }

  // ---- Skills drop-down ----
  // A link to the skills section opens it. It also opens for printing.
  const drop = document.querySelector('.drop');
  if (drop) {
    const openFor = hash => { if (hash === '#skills') drop.open = true; };
    document.addEventListener('click', event => openFor(event.target.closest('a')?.hash));
    addEventListener('hashchange', () => openFor(location.hash));
    addEventListener('beforeprint', () => { drop.open = true; });
    openFor(location.hash);
  }

  // ---- Skills and tags ----
  // A skill is identified by its text, so a tag must be spelled the same everywhere.
  const slug = text => text.trim().toLowerCase()
    .replace(/\+/g, ' plus ').replace(/#/g, ' sharp ')
    .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  const linkTo = (item, page) => {
    const link = document.createElement('a');
    link.textContent = item.textContent.trim();
    link.href = `${page}?skill=${encodeURIComponent(slug(link.textContent))}#projects`;
    item.replaceChildren(link);
    return link;
  };

  // Tags in a project panel lead back to the filtered list; its button copies the project's own address.
  const fillPanel = (panel, page) => {
    panel.querySelectorAll('.tags li:not(:has(a))').forEach(item => linkTo(item, '../index.html'));
    // YouTube refuses to play in a page opened from disk, so only the link stays there.
    if (location.protocol === 'file:') panel.querySelector('.video')?.remove();
    const copy = panel.querySelector('.copy');
    copy?.addEventListener('click', async () => {
      const address = page.querySelector('link[rel=canonical]').href;
      try {
        await navigator.clipboard.writeText(address);
        copy.textContent = 'Link copied';
        setTimeout(() => { copy.textContent = 'Copy link'; }, 2000);
      } catch { copy.textContent = address; }
    });
  };

  const cards = [...document.querySelectorAll('.card')];
  if (!cards.length) {
    // Not the main page. A project page opened by its own address:
    const panel = document.querySelector('.panel');
    if (panel) {
      const close = () => { location.href = panel.querySelector('.close').href; };
      fillPanel(panel, document);
      addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
      document.addEventListener('click', event => { if (!panel.contains(event.target)) close(); });
    }
    // A blog post has only the copy-link button. Its tags are links already.
    const post = document.querySelector('.post');
    if (post) fillPanel(post, document);
  } else {
    const names = new Map();   // slug -> skill name, in the order of the skills section
    const skillItems = [...document.querySelectorAll('.skills li')];
    const cardSkills = new Map(cards.map(card =>
      [card, [...card.querySelectorAll('.tags li')].map(item => slug(item.textContent))]));
    const total = id => cards.filter(card => cardSkills.get(card).includes(id)).length;

    for (const item of [...skillItems, ...document.querySelectorAll('.tags li')]) {
      const name = item.textContent.trim();
      if (total(slug(name)) && !names.has(slug(name))) names.set(slug(name), name);
    }

    const filter = document.querySelector('.filter');
    const count = document.querySelector('.count');
    const makeButton = (id, name) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.skill = id;
      button.textContent = name;
      button.addEventListener('click', () => { if (id) toggle(id); else choose([]); });
      filter.append(button);
    };
    makeButton('', 'All');
    names.forEach((name, id) => makeButton(id, name));

    // Any number of skills can be chosen. An entry shows if it has at least one of them.
    let chosen = [];
    const show = ids => {
      chosen = [...names.keys()].filter(id => ids.includes(id));
      const active = chosen.length > 0;
      let shown = 0;
      for (const card of cards) {
        card.hidden = active && !cardSkills.get(card).some(id => chosen.includes(id));
        if (!card.hidden) shown++;
      }
      for (const group of document.querySelectorAll('.group')) {
        // A group with no entries yet shows only while no skill is chosen.
        group.hidden = group.querySelector('.card') ? !group.querySelector('.card:not([hidden])') : active;
      }
      for (const button of filter.children) {
        const id = button.dataset.skill;
        button.setAttribute('aria-pressed', id ? chosen.includes(id) : !active);
      }
      for (const link of document.querySelectorAll('.tags a, a.skill')) {
        if (chosen.includes(slug(link.dataset.name || link.textContent))) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      count.textContent = active
        ? `Showing ${shown} of ${cards.length}, tagged ${chosen.map(id => names.get(id)).join(', ').replace(/, (?=[^,]*$)/, ' or ')}`
        : `Showing all ${cards.length}`;
    };
    // Keeps the choice in the address, so a filtered list can be shared too.
    const choose = ids => {
      const url = new URL(location.href);
      url.searchParams.delete('skill');
      for (const id of ids) url.searchParams.append('skill', id);
      url.hash = 'projects';
      try { history.replaceState(null, '', url); } catch {}
      show(ids);
    };
    // Choosing a skill again takes it off.
    const toggle = id => choose(chosen.includes(id) ? chosen.filter(other => other !== id) : [...chosen, id]);
    const wire = link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;   // allow "open in new tab"
      event.preventDefault();
      const id = slug(link.dataset.name || link.textContent);
      toggle(id);
      if (chosen.includes(id)) document.getElementById('projects').scrollIntoView();
    });

    document.querySelectorAll('.tags li').forEach(item => wire(linkTo(item, 'index.html')));
    for (const item of skillItems) {
      const name = item.textContent.trim();
      const n = total(slug(name));
      if (!n) { item.classList.add('skill'); continue; }
      const link = linkTo(item, 'index.html');
      link.className = 'skill';
      link.dataset.name = name;
      const small = document.createElement('small');
      small.textContent = n === 1 ? '1 entry' : `${n} entries`;
      link.append(small);
      wire(link);
    }
    show(new URLSearchParams(location.search).getAll('skill'));

    // ---- Project panels ----
    // A card opens its project page as a panel over this page, and the address changes to
    // the project's own. Without fetch (a page opened from disk), the link just works as a link.
    const dialog = document.createElement('dialog');
    dialog.className = 'panel';
    document.body.append(dialog);
    const homeTitle = document.title;
    // Holds the page behind still while a panel is open, keeping its width when the scrollbar goes.
    const hold = on => {
      const root = document.documentElement, bar = innerWidth - root.clientWidth;
      root.style.paddingRight = on && bar ? `${bar}px` : '';
      root.style.overflow = on ? 'hidden' : '';
    };
    let afterClose = null;     // what to do on this page once the panel has closed

    const open = async (address, isNew) => {
      const reply = await fetch(address);
      if (!reply.ok) throw new Error(reply.status);
      const page = new DOMParser().parseFromString(await reply.text(), 'text/html');
      dialog.replaceChildren(...page.querySelector('.panel').childNodes);
      fillPanel(dialog, page);
      // Addresses in the page are relative to the projects folder, so make them full ones.
      for (const [name, nodes] of [['href', dialog.querySelectorAll('[href]')], ['src', dialog.querySelectorAll('[src]')]]) {
        for (const node of nodes) node.setAttribute(name, new URL(node.getAttribute(name), address));
      }
      dialog.setAttribute('aria-label', dialog.querySelector('h1').textContent);
      if (isNew) history.pushState({ panel: address }, '', address);
      document.title = page.title;
      if (!dialog.open) { hold(true); dialog.showModal(); }
      dialog.scrollTop = 0;
    };
    // Closing is going back, so the page behind is exactly where it was.
    let closing = false;
    const close = then => {
      if (closing) return;
      closing = true;
      afterClose = then || null;
      history.back();
    };

    document.addEventListener('click', event => {
      const link = event.target.closest('.card h4 a');
      if (!link || location.protocol === 'file:' || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const address = link.href;
      open(address, true).catch(() => { location.href = address; });
    });
    // Removing the player stops the video; opening the panel again loads it fresh.
    dialog.addEventListener('close', () => dialog.querySelector('.video')?.remove());
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {      // outside the panel, or on its bare edge
        const box = dialog.getBoundingClientRect();
        const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
        if (!inside) close();
        return;
      }
      const link = event.target.closest('a');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (link.matches('.close')) { event.preventDefault(); close(); return; }
      const url = new URL(link.href);
      if (url.origin !== location.origin || !url.pathname.endsWith('/index.html')) return;
      event.preventDefault();             // a skill or a group on the page behind
      const skill = url.searchParams.get('skill');
      close(() => {
        if (skill) choose([skill]);
        else if (document.querySelector(url.hash)?.hidden) choose([]);
        document.querySelector(url.hash)?.scrollIntoView();
      });
    });
    addEventListener('popstate', event => {
      closing = false;
      const address = event.state?.panel;
      if (address) { open(address, false).catch(() => location.reload()); return; }
      if (dialog.open) dialog.close();     // the browser may have closed it already on Escape
      hold(false);
      document.title = homeTitle;
      // Wait until the browser has put the page back where it was, then move on from there.
      const then = afterClose;
      afterClose = null;
      if (then) requestAnimationFrame(() => requestAnimationFrame(then));
    });
  }
}
