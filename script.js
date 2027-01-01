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
