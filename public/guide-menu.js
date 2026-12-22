// Static treatment pages need only this disclosure. No analytics or SPA navigation.
(() => {
  const header = document.querySelector('.site-header');
  const button = header.querySelector('.menu-button');
  const menu = document.getElementById(button.getAttribute('aria-controls'));
  const openLabel = button.getAttribute('aria-label');
  const icon = button.querySelector('path');
  const bars = icon.getAttribute('d');

  function setOpen(open, restoreFocus = false) {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? button.dataset.closeLabel : openLabel);
    icon.setAttribute('d', open ? 'M6 18L18 6M6 6l12 12' : bars);
    menu.hidden = !open;
    if (open) menu.querySelector('a').focus({ preventScroll: true });
    else if (restoreFocus) button.focus({ preventScroll: true });
  }
  button.addEventListener('click', () => setOpen(menu.hidden, true));
  menu.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (!menu.hidden && event.key === 'Escape') setOpen(false, true);
  });
  // Ignore transient focus loss before WebKit dispatches a touch click on the X.
  const outside = (event) => {
    if (!menu.hidden && !header.contains(event.target)) setOpen(false);
  };
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('focusin', outside);
  window.addEventListener('pageshow', () => setOpen(false));
})();
