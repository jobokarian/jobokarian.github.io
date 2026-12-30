// Shows only the posts with the chosen tags. Engineering and Photography always have a button;
// any other tag gets one once a post uses it.
{
  const bar = document.querySelector('.sort');
  const entries = [...document.querySelectorAll('.entry')];
  const slug = link => new URL(link.href).searchParams.get('tag');
  const links = [...document.querySelectorAll('.entry .tags a')];
  const names = new Map([['engineering', 'Engineering'], ['photography', 'Photography'],
    ...links.map(link => [slug(link), link.textContent.trim()])]);
  const [one, two, ...others] = names.keys();
  const ids = [one, two, ...others.sort()];
  let chosen = [];

  const show = wanted => {
    chosen = ids.filter(id => wanted.includes(id));
    for (const entry of entries) {
      entry.hidden = chosen.length > 0 && ![...entry.querySelectorAll('.tags a')].some(link => chosen.includes(slug(link)));
    }
    document.querySelector('.none').hidden = entries.some(entry => !entry.hidden);
    for (const button of bar.children) {
      const id = button.dataset.tag;
      button.setAttribute('aria-pressed', id ? chosen.includes(id) : !chosen.length);
    }
    for (const link of links) {
      if (chosen.includes(slug(link))) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    }
  };
  // Keeps the choice in the address, so a filtered list can be shared.
  const choose = wanted => {
    show(wanted);
    const url = new URL(location.href);
    url.searchParams.delete('tag');
    for (const id of chosen) url.searchParams.append('tag', id);
    try { history.replaceState(null, '', url); } catch {}
  };
  // Choosing a tag again takes it off.
  const toggle = id => choose(chosen.includes(id) ? chosen.filter(other => other !== id) : [...chosen, id]);

  for (const [id, name] of [['', 'All'], ...ids.map(id => [id, names.get(id)])]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.tag = id;
    button.textContent = name;
    button.addEventListener('click', () => { if (id) toggle(id); else choose([]); });
    bar.append(button);
  }
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;   // allow "open in new tab"
      event.preventDefault();
      toggle(slug(link));
    });
  }
  show(new URLSearchParams(location.search).getAll('tag'));
}
