const nav = document.querySelector('#nav');
const menu = document.querySelector('#menu');
function closeMenu() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
const filters = [...document.querySelectorAll('.filters button')];
const projects = [...document.querySelectorAll('.project')];
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(b => {
    const active = b === button;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  projects.forEach(p => { p.hidden = button.dataset.filter !== 'all' && p.dataset.category !== button.dataset.filter; });
}));
document.querySelector('#copy').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText('vohongquan.dev@gmail.com');
    status.textContent = 'Email copied.';
  } catch {
    status.textContent = 'Select the email address to copy it.';
  }
});
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('reveal-in');
      observer.unobserve(entry.target);
    }
  }), {threshold: 0.13});
  document.querySelectorAll('.project, .game-card, .experience-item, .skill-grid article, .credentials article').forEach(el => observer.observe(el));
}

const intro = document.querySelector('.intro-section');
if (intro && matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  intro.addEventListener('pointermove', e => {
    if (intro.classList.contains('background-ready')) return;
    const rect = intro.getBoundingClientRect();
    intro.style.setProperty('--star-x', ((e.clientX - rect.left) / rect.width * 28 - 14) + 'px');
    intro.style.setProperty('--star-y', ((e.clientY - rect.top) / rect.height * 20 - 10) + 'px');
  });
  intro.addEventListener('pointerleave', () => {
    intro.style.removeProperty('--star-x');
    intro.style.removeProperty('--star-y');
  });
}

// A keyboard-accessible preview gallery; no game runtime loads on the portfolio.
const galleryTabs = [...document.querySelectorAll('.gallery-tab')];
if (galleryTabs.length) {
  const panel = document.getElementById('game-preview');
  const screen = document.getElementById('gallery-screen');
  const picture = document.getElementById('gallery-image');
  const title = document.getElementById('gallery-title');
  const engine = document.getElementById('gallery-engine');
  const description = document.getElementById('gallery-description');
  const highlights = document.getElementById('gallery-highlights');
  const demo = document.getElementById('gallery-play');
  function selectGame(tab, focus = false) {
    for (const item of galleryTabs) {
      const selected = item === tab;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      item.querySelector('.gallery-tab-arrow').textContent = selected ? '↗' : '→';
    }
    const data = tab.dataset;
    panel.setAttribute('aria-labelledby', tab.id);
    screen.className = 'gallery-screen ' + data.orientation;
    screen.style.setProperty('--game-tone', data.tone);
    picture.src = 'assets/' + data.game + '.webp';
    picture.alt = data.title + ' title screen';
    title.textContent = data.title;
    engine.textContent = data.engine;
    description.textContent = data.description;
    highlights.replaceChildren(...data.highlights.split('|').map(text => {
      const span = document.createElement('span');
      span.textContent = text;
      return span;
    }));
    demo.href = 'https://games.hongquan-dev.online/#/play/' + data.game;
    if (focus) tab.focus();
    if (panel.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      panel.getAnimations().forEach(a => a.cancel());
      panel.animate([{opacity:.72,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
    }
  }
  galleryTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectGame(tab));
    tab.addEventListener('keydown', e => {
      let next;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % galleryTabs.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + galleryTabs.length) % galleryTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = galleryTabs.length - 1;
      else return;
      e.preventDefault();
      selectGame(galleryTabs[next], true);
    });
  });
}
