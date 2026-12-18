// Show the first sunrise once per tab. Keep the same tap, wheel and keyboard shortcuts.
const splash = document.getElementById('splash');
const root = document.documentElement;
if (!root.classList.contains('splash-on')) splash.remove();
else {
  const events = new AbortController();
  const leave = () => {
    clearTimeout(timer);
    events.abort();
    root.classList.remove('splash-lock');
    splash.classList.add('is-leaving');
    setTimeout(() => {
      splash.remove();
      root.classList.remove('splash-on');
    }, 950);
  };
  const timer = setTimeout(leave, 2100);
  for (const name of ['pointerdown', 'keydown', 'wheel']) {
    window.addEventListener(name, leave, { signal: events.signal, passive: true });
  }
  splash.classList.add('is-titled');
}
