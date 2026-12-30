// Fits the photos into full rows, and shows a photo large when it is chosen, with its caption and camera details. Each photo has its own link, such as photography.html#my-photo.
// Without JavaScript, a photo simply links to its large file.
{
  // ---- Rows ----
  // Splits each group into rows that all fill the width, uncropped, with row heights as even as possible.
  const gap = 20;
  const fit = gallery => {
    const figures = [...gallery.children], width = gallery.parentElement.clientWidth;
    const ratios = figures.map(figure => parseFloat(figure.style.getPropertyValue('--r')) || 1.5);
    const phone = matchMedia('(max-width:600px)').matches;     // one photo per row there
    gallery.classList.toggle('fitted', !phone);
    gallery.style.maxWidth = '';
    for (const figure of figures) figure.style.flex = '';
    if (phone) return;
    const ideal = Math.min(480, width * .42);
    const height = (from, to) => (width - gap * (to - from - 1)) / ratios.slice(from, to).reduce((sum, r) => sum + r, 0);
    const best = [{ cost: 0 }];            // best[n]: the best way to place the first n photos
    for (let to = 1; to <= figures.length; to++) {
      best[to] = { cost: Infinity };
      for (let from = Math.max(0, to - 8); from < to; from++) {
        const cost = best[from].cost + (height(from, to) - ideal) ** 2;
        if (cost < best[to].cost) best[to] = { cost, from };
      }
    }
    for (let to = figures.length; to > 0; to = best[to].from) {
      const from = best[to].from, total = ratios.slice(from, to).reduce((sum, r) => sum + r, 0);
      for (let n = from; n < to; n++) {
        const share = ratios[n] / total;
        // A pixel short, then grown to fit, so that rounding can't push a photo to the next row.
        figures[n].style.flex = `${ratios[n]} 1 calc(${share * 100}% - ${share * gap * (to - from - 1) + 1}px)`;
      }
      // A group with only a tall photo or two would be taller than the screen, so that one stays narrower.
      if (from === 0 && to === figures.length && height(0, to) > 760) {
        gallery.style.maxWidth = `${760 * total + gap * (to - 1)}px`;
      }
    }
  };
  const galleries = [...document.querySelectorAll('.set .gallery')];
  const refit = new ResizeObserver(sets => { for (const set of sets) fit(set.target.querySelector('.gallery')); });
  for (const gallery of galleries) refit.observe(gallery.parentElement);

  // ---- One photo, large ----
  const photos = [...document.querySelectorAll('.gallery figure[id]')];
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Photo');
  viewer.innerHTML = `<img alt=""><div><p class="caption"></p><p class="details"></p></div>
    <button class="back" type="button" aria-label="Previous photo">${icon('M15 5l-7 7 7 7')}</button>
    <button class="next" type="button" aria-label="Next photo">${icon('M9 5l7 7-7 7')}</button>
    <button class="shut" type="button" aria-label="Close">${icon('M5 5l14 14M19 5L5 19')}</button>`;
  document.body.append(viewer);
  const image = viewer.querySelector('img');
  let now = 0;
  let added = false;         // whether opening the photo added a step to the browser's history
  const address = (how, url) => { try { history[how]({ photo: how === 'pushState' || added }, '', url); return true; } catch { return false; } };

  const show = n => {
    now = (n + photos.length) % photos.length;
    const link = photos[now].querySelector('a');
    image.removeAttribute('src');          // so the last photo doesn't linger while this one loads
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    // A photo without its own caption uses its group's.
    viewer.querySelector('.caption').textContent =
      (photos[now].querySelector('figcaption') || photos[now].closest('.set')?.querySelector('p'))?.textContent || '';
    viewer.querySelector('.details').textContent = photos[now].querySelector('.gear')?.textContent || '';
    if (!viewer.open) { viewer.showModal(); document.documentElement.style.overflow = 'hidden'; }
  };
  const step = by => {
    show(now + by);
    address('replaceState', `#${photos[now].id}`);
  };
  // Opening adds a step to the browser's history, so the phone's back button closes the photo.
  const close = () => {
    if (added) { history.back(); return; }
    address('replaceState', location.pathname + location.search);
    hide();
  };
  const hide = () => {
    added = false;
    if (viewer.open) viewer.close();
    document.documentElement.style.overflow = '';
  };
  // Makes the page match its address.
  const follow = () => {
    const n = photos.findIndex(photo => `#${photo.id}` === decodeURIComponent(location.hash));
    if (n < 0) { hide(); return; }
    added = Boolean(history.state?.photo);
    show(n);
  };

  photos.forEach((photo, n) => photo.querySelector('a').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    added = address('pushState', `#${photo.id}`);
    show(n);
  }));
  viewer.querySelector('.back').addEventListener('click', () => step(-1));
  viewer.querySelector('.next').addEventListener('click', () => step(1));
  viewer.querySelector('.shut').addEventListener('click', close);
  for (const button of viewer.querySelectorAll('.back, .next')) button.hidden = photos.length < 2;
  viewer.addEventListener('cancel', event => { event.preventDefault(); close(); });
  viewer.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  let startX = null;
  viewer.addEventListener('touchstart', event => { startX = event.touches.length === 1 ? event.touches[0].clientX : null; }, { passive: true });
  viewer.addEventListener('touchend', event => {
    if (startX === null) return;
    const moved = event.changedTouches[0].clientX - startX;
    if (Math.abs(moved) > 50) step(moved > 0 ? -1 : 1);
    startX = null;
  });
  addEventListener('popstate', follow);
  follow();
}
