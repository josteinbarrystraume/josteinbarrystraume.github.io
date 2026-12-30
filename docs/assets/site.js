// Theme, contact details and publication filters for the static site.
const root = document.documentElement;
const preference = matchMedia('(prefers-color-scheme: dark)');
const key = 'jbs-color-scheme';
let saved;
try {
  saved = localStorage.getItem(key);
} catch {
  // Storage may be disabled, including when previewing files locally.
}

function setTheme(theme) {
  root.dataset.theme = theme === 'light' || theme === 'dark'
    ? theme : (preference.matches ? 'dark' : 'light');
}

setTheme(saved);
preference.addEventListener('change', () => setTheme(saved));

// Store three space-separated parts so the source contains no email address.
function contactParts() {
  return atob('am9zdGVpbiB2dCBlZHU=').split(' ');
}

function setupEmail() {
  for (const button of document.querySelectorAll('button.email-contact')) {
    button.addEventListener('click', event => {
      // Native buttons support touch, mouse, keyboard and assistive technology.
      if (!event.isTrusted) return;
      const [name, host, suffix] = contactParts();
      const address = name + '@' + host + '.' + suffix;
      const link = document.createElement('a');
      link.className = 'email-contact';
      link.href = ['mailto', address].join(':');
      const icon = button.querySelector('svg');
      if (icon) link.append(icon);
      link.append(address);
      button.replaceWith(link);
      link.focus({ preventScroll: true });
    });
    button.hidden = false;
  }

  // Even after a reveal, the printed CV uses plain text with no mail link.
  const printed = document.querySelector('.email-print');
  if (!printed) return;
  window.addEventListener('beforeprint', () => {
    const [name, host, suffix] = contactParts();
    printed.textContent = name + ' [at] ' + host + ' [dot] ' + suffix;
  });
  window.addEventListener('afterprint', () => { printed.textContent = ''; });
}

document.addEventListener('DOMContentLoaded', () => {
  setupEmail();

  const toggle = document.querySelector('.theme');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    saved = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(saved);
    try {
      localStorage.setItem(key, saved);
    } catch {
      // Keep the setting for this page even if we cannot persist it.
    }
  });

  const filters = document.querySelector('.filters');
  if (!filters) return;
  const papers = document.querySelectorAll('[data-type]');
  const buttons = filters.querySelectorAll('button');
  filters.hidden = false;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const choice of buttons) choice.setAttribute('aria-pressed', choice === button);
      let count = 0;
      for (const paper of papers) {
        paper.hidden = button.value !== 'all' && button.value !== paper.dataset.type;
        if (!paper.hidden) count++;
      }
      document.querySelector('#matches').textContent = count === 1 ? '1 publication' : count + ' publications';
    });
  }
});
