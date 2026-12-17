(() => {
const details = document.querySelector('#typo-magazine');
const book = document.querySelector('.magazine-book');
const pairs = [
  { id: 'schrift', label: 'Inhaltsverzeichnis' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'fraktur', label: 'Der Fraktursatz' }
];
const path = (i, side) => 'media/typo-pages/' + pairs[i].id + '-' + side + '.webp';
const left = book.querySelector('.magazine-page-left');
const right = book.querySelector('.magazine-page-right');
const leaf = book.querySelector('.magazine-leaf');
const front = leaf.querySelector('.leaf-front');
const back = leaf.querySelector('.leaf-back');
const prev = details.querySelector('[data-magazine-prev]');
const next = details.querySelector('[data-magazine-next]');
const leftCorner = book.querySelector('.corner-left');
const rightCorner = book.querySelector('.corner-right');
const caption = details.querySelector('#magazine-count');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0, animating = false, touchStart = null, suppressClick = false;
function preload() {
  for (const [i] of pairs.entries()) {
    for (const side of ['l', 'r']) {
      const img = new Image();
      img.src = path(i, side);
    }
  }
}
function render() {
  left.src = path(current, 'l');
  right.src = path(current, 'r');
  left.alt = pairs[current].label + ', linke Seite';
  right.alt = pairs[current].label + ', rechte Seite';
  prev.disabled = leftCorner.disabled = current === 0;
  next.disabled = rightCorner.disabled = current === pairs.length - 1;
  caption.textContent = pairs[current].label + ' · ' + (current + 1) + ' von ' + pairs.length + ' Doppelseiten';
}
function turn(delta) {
  const target = current + delta;
  if (animating || target < 0 || target >= pairs.length) return;
  if (reduced.matches || typeof leaf.animate !== 'function') {
    current = target; render(); return;
  }
  animating = true;
  const forward = delta > 0;
  leaf.classList.toggle('leaf-forward', forward);
  leaf.classList.toggle('leaf-backward', !forward);
  front.src = path(current, forward ? 'r' : 'l');
  back.src = path(target, forward ? 'l' : 'r');
  if (forward) right.src = path(target, 'r');
  else left.src = path(target, 'l');
  leaf.hidden = false;
  const motion = leaf.animate([
    {transform: 'rotateY(0deg)'},
    {transform: 'rotateY(' + (forward ? '-180' : '180') + 'deg)'}
  ], {duration: 670, easing: 'cubic-bezier(.36,.1,.24,1)', fill: 'forwards'});
  const finish = () => {
    leaf.hidden = true;
    motion.cancel();
    current = target;
    animating = false;
    render();
  };
  motion.finished.then(finish, finish);
}
prev.addEventListener('click', () => turn(-1));
next.addEventListener('click', () => turn(1));
leftCorner.addEventListener('click', () => { if (!suppressClick) turn(-1); });
rightCorner.addEventListener('click', () => { if (!suppressClick) turn(1); });
book.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  turn(event.key === 'ArrowRight' ? 1 : -1);
});
book.addEventListener('touchstart', (event) => {
  touchStart = event.touches.length === 1
    ? {x: event.touches[0].clientX, y: event.touches[0].clientY} : null;
  suppressClick = false;
}, {passive: true});
book.addEventListener('touchend', (event) => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart.x;
  const dy = event.changedTouches[0].clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    suppressClick = true;
    turn(dx < 0 ? 1 : -1);
    setTimeout(() => {suppressClick = false;}, 360);
  }
}, {passive: true});
book.addEventListener('touchcancel', () => { touchStart = null; });
function openFactLink() {
  if (location.hash === '#fun-facts' || location.hash === '#facts-title') {
    document.querySelector('#fun-facts').open = true;
  }
}
window.addEventListener('hashchange', openFactLink);
openFactLink();
details.addEventListener('toggle', () => { if (details.open) preload(); }, {once: true});
render();
details.querySelector('.magazine-fallback').hidden = true;
details.querySelector('.magazine-reader-ui').hidden = false;
})();
