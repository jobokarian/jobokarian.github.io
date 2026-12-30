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
  // Shows a random horizontal photo from the photography page, and not the same one twice in a row,
  // so photos added there join in by themselves. data-focus on a photo there says which part to keep in view.
  const hero = document.querySelector('.hero[data-photo]');
  if (hero) {
    const base = document.baseURI;       // opening a project changes the page's address, so keep this one
    const readPhotos = async () => {
      const reply = await fetch('photography.html');
      if (!reply.ok) throw new Error(reply.status);
      const page = new DOMParser().parseFromString(await reply.text(), 'text/html');
      return [...page.querySelectorAll('.gallery img')];
    };
    const show = photos => {
      const wide = photos.filter(photo => Number(photo.getAttribute('width')) > Number(photo.getAttribute('height')));
      let last = null;
      try { last = localStorage.getItem('hero'); } catch {}
      const choices = wide.filter(photo => photo.getAttribute('src') !== last);
      const pick = choices[Math.floor(Math.random() * choices.length)] || wide[0];
      const small = pick ? pick.getAttribute('src') : `assets/photos/${hero.dataset.photo}-small.jpg`;
      try { localStorage.setItem('hero', small); } catch {}
      const photo = new Image();
      photo.alt = '';                    // decoration, so screen readers skip it
      if (pick?.dataset.focus) photo.style.objectPosition = pick.dataset.focus;
      photo.onload = () => photo.classList.add('ready');
      // Small screens get the smaller file.
      const file = matchMedia('(max-width: 700px)').matches ? small : small.replace(/-small(?=\.\w+$)/, '');
      photo.src = new URL(file, base).href;
      hero.prepend(photo);
    };
    readPhotos().catch(() => []).then(show);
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
  const copies = (button, address) => button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address);
      button.textContent = 'Link copied';
      setTimeout(() => { button.textContent = 'Copy link'; }, 2000);
    } catch { button.textContent = address; }
  });

  // The button in a project panel or a blog post copies that page's own address.
  const fillPanel = (panel, page) => {
    // YouTube refuses to play in a page opened from disk, so only the link stays there.
    if (location.protocol === 'file:') panel.querySelector('.video')?.remove();
    const copy = panel.querySelector('.copy');
    if (copy) copies(copy, page.querySelector('link[rel=canonical]').href);
  };

  const cards = [...document.querySelectorAll('.card')];
  if (!cards.length) {
    // Not the main page. A project page opened by its own address:
    const panel = document.querySelector('.panel');
    if (panel) {
      const close = () => { location.href = panel.querySelector('.close').href; };
      fillPanel(panel, document);
      // Going back after a reload changes only the address, so load the page that belongs to it.
      const here = location.pathname;
      addEventListener('popstate', () => { if (location.pathname !== here) location.reload(); });
      addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
      document.addEventListener('click', event => { if (!panel.contains(event.target)) close(); });
    }
    // A blog post has only the copy-link button.
    const post = document.querySelector('.post');
    if (post) fillPanel(post, document);
  } else {
    // Opening a project changes the page's address. Full addresses keep photos that load later working.
    for (const photo of document.querySelectorAll('img[loading=lazy]')) photo.src = photo.src;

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

    // ---- Skill explanations ----
    const notes = new Map();   // slug -> its explanation
    for (const note of document.querySelectorAll('.note')) {
      const id = slug(note.querySelector('summary').textContent);
      notes.set(id, note);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'link';
      button.textContent = 'Copy link';
      copies(button, `${document.querySelector('link[rel=canonical]').href}?skill=${encodeURIComponent(id)}#projects`);
      note.append(button);
    }
    // One chosen skill has its explanation open. With several, each is a line that opens.
    const explain = () => {
      const shown = chosen.filter(id => notes.has(id));
      notes.forEach((note, id) => {
        note.hidden = !shown.includes(id);
        note.open = shown.length === 1;
      });
      document.querySelector('.notes').hidden = !shown.length;
    };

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
      for (const link of document.querySelectorAll('a.skill')) {
        if (chosen.includes(slug(link.dataset.name))) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      for (const tag of document.querySelectorAll('.card .tags li')) {
        tag.classList.toggle('chosen', chosen.includes(slug(tag.textContent)));
      }
      explain();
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
    // In the skills section, every skill used in an entry is a link that chooses it.
    for (const item of skillItems) {
      const name = item.textContent.trim();
      const n = total(slug(name));
      if (!n) { item.classList.add('skill'); continue; }
      const id = slug(name);
      const link = document.createElement('a');
      link.className = 'skill';
      link.textContent = name;
      link.dataset.name = name;
      link.href = `index.html?skill=${encodeURIComponent(id)}#projects`;
      item.replaceChildren(link);
      const small = document.createElement('small');
      small.textContent = n === 1 ? '1 entry' : `${n} entries`;
      link.append(small);
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;   // allow "open in new tab"
        event.preventDefault();
        toggle(id);
        if (chosen.includes(id)) document.getElementById('projects').scrollIntoView();
      });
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
    let place = null;          // how far down this page was when the panel opened
    let opening = false;

    const open = async (address, isNew) => {
      if (!dialog.open) place = scrollY;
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
      if (opening || dialog.open) return;   // the second click of a double-click
      opening = true;
      const address = link.href;
      open(address, true).catch(() => { location.href = address; }).finally(() => { opening = false; });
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
      event.preventDefault();             // a group on the page behind
      close(() => {
        if (document.querySelector(url.hash)?.hidden) choose([]);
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
      // With a # in the address, the browser can jump to that section instead of back to the card.
      if (place !== null) { const top = place; place = null; requestAnimationFrame(() => scrollTo({ top, behavior: 'instant' })); }
      // Wait until the page is back where it was, then move on from there.
      const then = afterClose;
      afterClose = null;
      if (then) requestAnimationFrame(() => requestAnimationFrame(then));
    });
  }
}
