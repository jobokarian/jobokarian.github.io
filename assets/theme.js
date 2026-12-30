// Loaded in <head> so a saved light/dark choice applies before the page paints.
// With no saved choice, the page follows the visitor's system setting.
try {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
} catch {}
