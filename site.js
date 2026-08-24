const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
  });
}

const navEl = document.querySelector('.nav');
const scrollProgress = document.querySelector('.scroll-progress');
let lastY = window.scrollY;
function onScroll() {
  const y = window.scrollY;
  if (navEl) {
    navEl.classList.toggle('is-scrolled', y > 40);
    if (y > 400 && y > lastY + 8 && !document.body.classList.contains('nav-open')) {
      navEl.classList.add('is-hidden');
    } else if (y < lastY - 8 || y < 400) {
      navEl.classList.remove('is-hidden');
    }
  }
  if (scrollProgress) {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    scrollProgress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
  }
  lastY = y;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

function splitElement(el) {
  const delayStep = 55;
  let count = 0;
  function walk(node) {
    Array.prototype.slice.call(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((piece) => {
          if (/^\s+$/.test(piece)) { frag.appendChild(document.createTextNode(' ')); return; }
          if (!piece) return;
          const w = document.createElement('span');
          w.className = 'split-word';
          const inner = document.createElement('span');
          inner.className = 'split-inner';
          inner.textContent = piece;
          inner.style.setProperty('--split-delay', (count * delayStep) + 'ms');
          count++;
          w.appendChild(inner);
          frag.appendChild(w);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && !child.classList.contains('split-word')) {
        walk(child);
      }
    });
  }
  walk(el);
}
if (!reduceMotion) {
  document.querySelectorAll('[data-split]').forEach(splitElement);
}

document.querySelectorAll('[data-stagger]').forEach((group) => {
  const step = parseInt(group.getAttribute('data-stagger'), 10) || 90;
  Array.prototype.slice.call(group.children).forEach((child, i) => {
    if (child.classList.contains('reveal')) {
      child.style.setProperty('--reveal-delay', (i * step) + 'ms');
    }
  });
});

const revealEls = document.querySelectorAll('.reveal, [data-split]');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in'));
}

const statEls = document.querySelectorAll('.stat-num');
const animateStat = (el) => {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || '';
  if (reduceMotion) { el.textContent = target + suffix; return; }
  const duration = 1200;
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
if ('IntersectionObserver' in window) {
  const statIo = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { animateStat(entry.target); statIo.unobserve(entry.target); }
    });
  }, { threshold: 0.4 });
  statEls.forEach(el => statIo.observe(el));
} else {
  statEls.forEach(animateStat);
}
