(() => {
  'use strict';
  const ident = document.querySelector('.vigs-ident');
  const skip = document.getElementById('vigs-skip');
  if (!ident || !skip || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Never block navigation, game buttons, scrolling, or save storage. If the
  // browser disallows sessionStorage, show the still brand rather than replay.
  const key = 'vigs:studio-ident:v4';
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, 'seen');
  } catch (_) { return; }
  let timer;
  const finish = () => {
    clearTimeout(timer);
    ident.classList.remove('is-playing');
    // Preserve keyboard location if the user explicitly activates the skip.
    if (document.activeElement === skip) {
      ident.setAttribute('tabindex', '-1');
      ident.focus({preventScroll: true});
    }
    skip.hidden = true;
  };
  skip.addEventListener('click', finish, {once: true});
  ident.classList.add('is-playing');
  skip.hidden = false;
  timer = setTimeout(finish, 1600);
})();
