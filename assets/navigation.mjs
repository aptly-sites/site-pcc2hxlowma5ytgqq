import { getRentalFeed, rentalCities } from './rental-feed.mjs?v=2';

const header = document.querySelector('.global-header');
const triggers = header?.querySelectorAll('.nav-trigger[aria-controls]') ?? [];
let openMenu;
let citiesRequest;

function closeMenu(restoreFocus = false) {
  if (!openMenu) return;
  const { button, panel } = openMenu;
  openMenu = undefined;
  button.setAttribute('aria-expanded', 'false');
  panel.hidden = true;
  if (restoreFocus) button.focus();
}

function refreshCities() {
  if (citiesRequest) return;
  const status = header.querySelector('[data-nav-city-status]');
  const container = header.querySelector('[data-extra-cities]');
  if (!status || !container) return;

  citiesRequest = getRentalFeed().then(({ data }) => {
    const cities = rentalCities(data);
    const links = cities.map(city => {
      const link = document.createElement('a');
      link.href = '/properties/?city=' + encodeURIComponent(city);
      link.textContent = city;
      return link;
    });
    container.replaceChildren(...links);
    status.textContent = cities.length ? '' : 'Explore our core cities or browse all rentals.';
  }).catch(() => {
    citiesRequest = undefined;
    status.textContent = 'Live city updates are temporarily unavailable. You can still browse all rentals.';
  });
}

for (const button of triggers) {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  if (!panel) continue;

  function showMenu() {
    closeMenu();
    openMenu = { button, panel };
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    if (panel.id === 'locations-menu') refreshCities();
  }

  button.addEventListener('click', () => {
    if (openMenu?.button === button) closeMenu();
    else showMenu();
  });

  button.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (openMenu?.button !== button) showMenu();
    const links = [...panel.querySelectorAll('a[href]')];
    const link = event.key === 'ArrowUp' ? links.at(-1) : links[0];
    link?.focus();
  });

  panel.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (link && openMenu?.panel === panel) closeMenu(link.target === '_blank');
  });
}

function closeOutside(event) {
  if (openMenu &&
      !openMenu.button.contains(event.target) &&
      !openMenu.panel.contains(event.target)) {
    closeMenu();
  }
}

document.addEventListener('click', closeOutside);
document.addEventListener('focusin', closeOutside);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && openMenu) {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeMenu(true);
  }
}, true);

header?.querySelector('.menu-toggle')?.addEventListener('click', () => {
  if (!header.querySelector('.nav').classList.contains('open')) closeMenu();
});
