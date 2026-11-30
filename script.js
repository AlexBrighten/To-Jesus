/* ============================================================
   TO JESUS — Kori Jane Spaulding
   script.js
   Three systems: Background crossfade · Scroll reveal · Particles
   ============================================================ */

'use strict';

// ============================================================
// 1. BACKGROUND IMAGE CROSSFADE
//    Each stanza has a paired evocative Unsplash image.
//    As the reader scrolls, the background gently shifts.
// ============================================================

const STANZA_IMAGES = [
  // 0 — The Fear at the Gate: towering sanctuary light & altar at the threshold of Heaven
  'https://images.unsplash.com/photo-1632106670475-ff46272d6ecd?auto=format&fit=crop&w=1920&q=75',

  // 1 — The Dialogue: dark storm clouds split by lightning — the terror and holiness of God
  'https://images.unsplash.com/photo-1431440869543-efaf3388c585?auto=format&fit=crop&w=1920&q=75',

  // 2 — Self-Examination: open Bible illuminated by a lone candle in darkness
  'https://images.unsplash.com/photo-1639753759816-fd5442a41d1f?auto=format&fit=crop&w=1920&q=75',

  // 3 — Confession & Shame: cross silhouetted against storm clouds and breaking light
  'https://images.unsplash.com/photo-1434077471918-4ea96e6e45d5?auto=format&fit=crop&w=1920&q=75',

  // 4 — The Whisper: soft light breaking into quiet sanctuary arches
  'https://images.unsplash.com/photo-1655923610570-44416c84c9b3?auto=format&fit=crop&w=1920&q=75',

  // 5 — Grace: sheep in a quiet, moody pasture ("My sheep know my voice")
  'https://images.unsplash.com/photo-1589229137277-70d507f80b8f?auto=format&fit=crop&w=1920&q=75',

  // 6 — Recognition: dark heaven clouds parting to reveal radiant golden glory
  'https://images.unsplash.com/photo-1503494201477-5e04f651cfe5?auto=format&fit=crop&w=1920&q=75',
];

const bgA = document.getElementById('bgA');
const bgB = document.getElementById('bgB');

let activeLayer = bgA;
let inactiveLayer = bgB;
let currentIndex = -1;
const preloaded = new Set();

/** Preload an image URL into browser cache without displaying it */
function preloadImage(url) {
  if (preloaded.has(url)) return;
  preloaded.add(url);
  const img = new Image();
  img.src = url;
}

/** Crossfade the background to the image for stanza [index] */
function switchBackground(index) {
  if (index === currentIndex) return;
  if (index < 0 || index >= STANZA_IMAGES.length) return;
  currentIndex = index;

  const url = STANZA_IMAGES[index];
  inactiveLayer.style.backgroundImage = `url("${url}")`;

  // Allow one frame to register the new backgroundImage before fading
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      inactiveLayer.style.opacity = '1';
      activeLayer.style.opacity = '0';

      // Swap references
      const temp = activeLayer;
      activeLayer = inactiveLayer;
      inactiveLayer = temp;
    });
  });

  // Preload the next image while this one fades in
  if (index + 1 < STANZA_IMAGES.length) {
    preloadImage(STANZA_IMAGES[index + 1]);
  }
}


// ============================================================
// 2. SCROLL REVEAL
//    Stanzas and ornaments start invisible; fade in as they
//    enter the viewport.
// ============================================================

const stanzas = document.querySelectorAll('.stanza');
const ornaments = document.querySelectorAll('.ornament');

// Reveal observer — lower threshold so elements appear naturally
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Once visible, no need to watch it anymore
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px',
});

stanzas.forEach(el => revealObserver.observe(el));
ornaments.forEach(el => revealObserver.observe(el));

// Background observer — switches image when stanza is well in view
const bgObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const index = parseInt(entry.target.dataset.index, 10);
      if (!isNaN(index)) switchBackground(index);
    }
  });
}, {
  threshold: 0.4,
});

stanzas.forEach(el => bgObserver.observe(el));

// Preload first two images immediately on page load
preloadImage(STANZA_IMAGES[0]);
preloadImage(STANZA_IMAGES[1]);


// ============================================================
// 3. PARTICLE SYSTEM
//    Slow-drifting translucent dust motes / stars on a canvas.
//    ~75% white-parchment, ~25% faint gold.
// ============================================================

const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');

let particles = [];
const PARTICLE_COUNT = 75;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function createParticle(spreadY = true) {
  return {
    x: Math.random() * canvas.width,
    y: spreadY ? Math.random() * canvas.height : canvas.height + 5,
    r: Math.random() * 1.1 + 0.25,
    alpha: Math.random() * 0.22 + 0.04,
    dx: (Math.random() - 0.5) * 0.18,
    dy: -(Math.random() * 0.22 + 0.06),
    isGold: Math.random() > 0.72,
    twinkle: Math.random() * Math.PI * 2, // phase offset for opacity pulse
    twinkleSpeed: 0.004 + Math.random() * 0.008,
  };
}

function initParticles() {
  particles = Array.from({ length: PARTICLE_COUNT }, () => createParticle(true));
}

let lastTime = 0;

function drawParticles(timestamp) {
  const delta = timestamp - lastTime;
  lastTime = timestamp;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach(p => {
    // Gentle twinkle
    p.twinkle += p.twinkleSpeed;
    const opacity = p.alpha * (0.6 + 0.4 * Math.sin(p.twinkle));

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.isGold
      ? `rgba(201, 168, 76, ${opacity})`
      : `rgba(232, 224, 212, ${opacity})`;
    ctx.fill();

    // Drift
    p.x += p.dx;
    p.y += p.dy;

    // Wrap: float off top → reappear at bottom
    if (p.y < -4) { Object.assign(p, createParticle(false)); }
    if (p.x < -4) p.x = canvas.width + 4;
    if (p.x > canvas.width + 4) p.x = -4;
  });

  requestAnimationFrame(drawParticles);
}

// Init and start
resizeCanvas();
initParticles();
requestAnimationFrame(drawParticles);

// Resize handler (debounced)
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeCanvas();
  }, 150);
});
