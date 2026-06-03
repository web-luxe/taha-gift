/* ═══════════════════════════════════════════════════════
   LUXURY GRADUATION GIFT — script.js
   From Anissa to Taha Malik 🎓
═══════════════════════════════════════════════════════ */

'use strict';

/* ─── STATE ─────────────────────────────────────── */
let introPhase = 0;
let globalCapInterval = null;
let messageTypingTimeout = null;
let isReplaying = false;

/* ─── PARTICLES SYSTEM ──────────────────────────── */
class ParticleSystem {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.caps = [];
    this.opts = {
      count: options.count || 80,
      color: options.color || '#7DD3FC',
      maxSize: options.maxSize || 2.5,
      speed: options.speed || 0.4,
      caps: options.caps || false,
      capCount: options.capCount || 0,
      gatherMode: options.gatherMode || false,
    };
    this.rafId = null;
    this.active = false;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createParticle(gather = false) {
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;
    const angle = Math.random() * Math.PI * 2;
    const radius = gather
      ? Math.random() * Math.min(this.canvas.width, this.canvas.height) * 0.5
      : Math.random() * Math.min(this.canvas.width, this.canvas.height) * 0.45;

    return {
      x: gather ? cx + Math.cos(angle) * radius : Math.random() * this.canvas.width,
      y: gather ? cy + Math.sin(angle) * radius : Math.random() * this.canvas.height,
      vx: (Math.random() - 0.5) * this.opts.speed,
      vy: (Math.random() - 0.5) * this.opts.speed,
      size: Math.random() * this.opts.maxSize + 0.5,
      opacity: Math.random() * 0.6 + 0.2,
      targetX: cx + (Math.random() - 0.5) * 80,
      targetY: cy + (Math.random() - 0.5) * 80,
      gatherSpeed: 0.008 + Math.random() * 0.012,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.03 + Math.random() * 0.04,
    };
  }

  init(gather = false) {
    this.particles = [];
    for (let i = 0; i < this.opts.count; i++) {
      this.particles.push(this.createParticle(gather));
    }
    // Stars
    this.stars = [];
    for (let i = 0; i < 60; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 1.5 + 0.3,
        opacity: Math.random() * 0.5 + 0.1,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.02 + Math.random() * 0.03,
      });
    }
  }

  draw() {
    if (!this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Stars
    if (this.stars) {
      this.stars.forEach(s => {
        s.twinkle += s.twinkleSpeed;
        const op = s.opacity * (0.6 + 0.4 * Math.sin(s.twinkle));
        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(229, 231, 235, ${op})`;
        this.ctx.fill();
      });
    }

    // Particles
    this.particles.forEach(p => {
      p.twinkle += p.twinkleSpeed;
      const op = p.opacity * (0.5 + 0.5 * Math.sin(p.twinkle));

      if (this.opts.gatherMode) {
        p.x += (p.targetX - p.x) * p.gatherSpeed;
        p.y += (p.targetY - p.y) * p.gatherSpeed;
        p.targetX += (Math.random() - 0.5) * 1.5;
        p.targetY += (Math.random() - 0.5) * 1.5;
      } else {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = this.canvas.width;
        if (p.x > this.canvas.width) p.x = 0;
        if (p.y < 0) p.y = this.canvas.height;
        if (p.y > this.canvas.height) p.y = 0;
      }

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(125, 211, 252, ${op})`;
      this.ctx.fill();

      // Glow for bigger particles
      if (p.size > 1.5) {
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        const grad = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.5);
        grad.addColorStop(0, `rgba(125, 211, 252, ${op * 0.3})`);
        grad.addColorStop(1, `rgba(125, 211, 252, 0)`);
        this.ctx.fillStyle = grad;
        this.ctx.fill();
      }
    });
  }

  start(gather = false) {
    if (!this.canvas) return;
    this.active = true;
    this.init(gather);
    const loop = () => {
      if (!this.active) return;
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    this.active = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.canvas) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

/* ─── SECTION MANAGEMENT ────────────────────────── */
function showSection(id) {
  // Fade out current
  document.querySelectorAll('.section.active').forEach(el => {
    el.classList.remove('active');
    el.classList.add('fade-out');
    setTimeout(() => el.classList.remove('fade-out'), 1400);
  });

  // Fade in new
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  }, 400);
}

/* ─── GLOBAL FLYING CAPS ────────────────────────── */
function spawnGlobalCap() {
  const cap = document.createElement('div');
  cap.className = 'global-cap';
  cap.textContent = '🎓';
  const side = Math.floor(Math.random() * 4);
  let sx, sy, ex, ey;
  const W = window.innerWidth, H = window.innerHeight;

  if (side === 0)      { sx = Math.random()*W; sy = H+40;  ex = Math.random()*W; ey = -80; }
  else if (side === 1) { sx = -50;             sy = Math.random()*H; ex = W+50; ey = Math.random()*H; }
  else if (side === 2) { sx = W+50;            sy = Math.random()*H; ex = -50;  ey = Math.random()*H; }
  else                 { sx = Math.random()*W; sy = -50;   ex = Math.random()*W; ey = H+80; }

  const dur = 5000 + Math.random() * 5000;
  const rot = (Math.random() - 0.5) * 720;
  cap.style.cssText = `
    left: ${sx}px; top: ${sy}px;
    font-size: ${1.2 + Math.random() * 1.2}rem;
    animation-duration: ${dur}ms;
    animation-name: none;
  `;
  document.body.appendChild(cap);

  cap.animate([
    { transform: `translate(0,0) rotate(0deg)`, opacity: 0 },
    { opacity: 0.85, offset: 0.1 },
    { opacity: 0.85, offset: 0.9 },
    { transform: `translate(${ex - sx}px, ${ey - sy}px) rotate(${rot}deg)`, opacity: 0 },
  ], { duration: dur, easing: 'linear', fill: 'forwards' }).onfinish = () => cap.remove();
}

function startGlobalCaps() {
  if (globalCapInterval) clearInterval(globalCapInterval);
  spawnGlobalCap();
  globalCapInterval = setInterval(spawnGlobalCap, 1800);
}

function stopGlobalCaps() {
  if (globalCapInterval) clearInterval(globalCapInterval);
  globalCapInterval = null;
}

/* ─── SPARKLE BURST ─────────────────────────────── */
function sparkleBurst(cx, cy) {
  const symbols = ['✨', '⭐', '💫', '✦', '★'];
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('div');
    el.className = 'sparkle';
    const angle = (i / 12) * Math.PI * 2;
    const dist = 80 + Math.random() * 80;
    el.style.cssText = `
      left: ${cx}px; top: ${cy}px;
      --dx: ${Math.cos(angle) * dist}px;
      --dy: ${Math.sin(angle) * dist}px;
      animation-delay: ${Math.random() * 0.2}s;
    `;
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }
}

function flashScreen() {
  let flash = document.getElementById('intro-flash');
  if (!flash) {
    flash = document.createElement('div');
    flash.id = 'intro-flash';
    document.body.appendChild(flash);
  }
  flash.style.opacity = '1';
  setTimeout(() => flash.style.opacity = '0', 120);
}

/* ═══════════════════════════════════════════════════
   SECTION 1: INTRO SEQUENCE
═══════════════════════════════════════════════════ */
const introPS = new ParticleSystem('intro-canvas', {
  count: 90, gatherMode: true
});

function startIntro() {
  // Reset all elements
  const cw = document.getElementById('congrats-wrap');
  const nr = document.getElementById('name-reveal');
  const sr = document.getElementById('subtitle-reveal');
  const lc = document.getElementById('loading-card');

  cw.classList.remove('visible');
  nr.classList.remove('visible');
  sr.classList.remove('visible');
  lc.classList.remove('visible');

  document.getElementById('loading-bar-fill').style.width = '0%';
  document.getElementById('loading-bar-pct').textContent = '0%';
  ['ls-1','ls-2','ls-3','ls-4'].forEach(id => {
    const el = document.getElementById(id);
    el.classList.remove('active','done');
  });

  // Build letter spans for CONGRATULATIONS
  const lettersEl = document.getElementById('congrats-letters');
  lettersEl.innerHTML = '';
  'CONGRATULATIONS'.split('').forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'letter-span';
    span.textContent = ch;
    span.style.transitionDelay = `${i * 0.07}s`;
    lettersEl.appendChild(span);
  });

  // Start particles
  introPS.start(true);
  startGlobalCaps();

  // Phase timeline
  // 0-1.5s: particles gather
  // 1.5s: CONGRATULATIONS letters
  // 3.0s: flash + sparkles
  // 3.5s: name
  // 4.5s: subtitle
  // 5.5s: loading card + progress
  // 12s: fade to question

  setTimeout(() => {
    // Phase: reveal letters
    cw.classList.add('visible');
    const spans = lettersEl.querySelectorAll('.letter-span');
    spans.forEach((s, i) => {
      setTimeout(() => s.classList.add('revealed'), i * 70);
    });
  }, 1500);

  setTimeout(() => {
    flashScreen();
    const rect = document.getElementById('congrats-letters').getBoundingClientRect();
    sparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }, 2900);

  setTimeout(() => {
    document.getElementById('name-reveal').classList.add('visible');
  }, 3600);

  setTimeout(() => {
    document.getElementById('subtitle-reveal').classList.add('visible');
  }, 4600);

  setTimeout(() => {
    document.getElementById('loading-card').classList.add('visible');
    runLoadingSequence();
  }, 5600);
}

function runLoadingSequence() {
  const steps = ['ls-1','ls-2','ls-3','ls-4'];
  const durations = [1400, 1400, 1400, 1200]; // ms per step
  const totalDur = durations.reduce((a,b) => a+b, 0);
  let elapsed = 0;

  let currentStep = 0;
  let barFill = document.getElementById('loading-bar-fill');
  let barPct = document.getElementById('loading-bar-pct');
  let startTime = Date.now();

  // Activate first step
  document.getElementById(steps[0]).classList.add('active');

  const barInterval = setInterval(() => {
    const t = Date.now() - startTime;
    const pct = Math.min(100, Math.round((t / totalDur) * 100));
    barFill.style.width = pct + '%';
    barPct.textContent = pct + '%';
    if (pct >= 100) clearInterval(barInterval);
  }, 60);

  // Cycle steps
  let stepTime = 0;
  steps.forEach((id, i) => {
    setTimeout(() => {
      // Mark previous done
      if (i > 0) {
        document.getElementById(steps[i-1]).classList.remove('active');
        document.getElementById(steps[i-1]).classList.add('done');
      }
      document.getElementById(id).classList.add('active');
    }, stepTime);
    stepTime += durations[i];
  });

  // All done — mark last done
  setTimeout(() => {
    document.getElementById(steps[steps.length-1]).classList.remove('active');
    document.getElementById(steps[steps.length-1]).classList.add('done');
  }, stepTime);

  // Transition to question
  setTimeout(() => {
    introPS.stop();
    stopGlobalCaps();
    showSection('section-question');
    initQuestionSection();
  }, totalDur + 1000);
}

/* ═══════════════════════════════════════════════════
   SECTION 2: QUESTION
═══════════════════════════════════════════════════ */
const qPS = new ParticleSystem('q-canvas', { count: 50 });

function initQuestionSection() {
  // Reset state
  document.getElementById('q-buttons').style.display = 'flex';
  const ar = document.getElementById('answer-reveal');
  ar.classList.remove('show');
  document.getElementById('wrong-answer').classList.remove('pop');
  document.getElementById('correct-message').classList.remove('show');
  document.getElementById('q-continue-btn').classList.remove('show');
  qPS.start();
  startGlobalCaps();
}

function answerQuestion(btn) {
  // Hide buttons
  document.getElementById('q-buttons').style.display = 'none';

  // Show answer reveal
  const ar = document.getElementById('answer-reveal');
  ar.classList.add('show');

  // Pop in wrong answer
  setTimeout(() => {
    document.getElementById('wrong-answer').classList.add('pop');
  }, 100);

  // Show correct message
  setTimeout(() => {
    document.getElementById('correct-message').classList.add('show');
  }, 1600);

  // Show continue
  setTimeout(() => {
    document.getElementById('q-continue-btn').classList.add('show');
  }, 2600);
}

function goToVideo() {
  qPS.stop();
  stopGlobalCaps();
  showSection('section-video');
  initVideoSection();
}

/* ═══════════════════════════════════════════════════
   SECTION 3: VIDEO
═══════════════════════════════════════════════════ */
const vPS = new ParticleSystem('v-canvas', { count: 60 });

function initVideoSection() {
  // Reset
  document.getElementById('video-playing-overlay').classList.remove('show');
  document.getElementById('playing-bar-fill').style.width = '0%';
  document.getElementById('playing-time').textContent = '0:00 / 0:08';
  document.getElementById('video-inner-content').style.display = 'flex';
  document.getElementById('start-gift-btn').style.display = 'inline-flex';

  vPS.start();
  startGlobalCaps();
}

let videoSimTimeout = null;

function startVideoExperience() {
  // Hide the start button and placeholder
  document.getElementById('start-gift-btn').style.display = 'none';

  const overlay = document.getElementById('video-playing-overlay');
  overlay.classList.add('show');

  const fillEl = document.getElementById('playing-bar-fill');
  const timeEl = document.getElementById('playing-time');

  let startTime = Date.now();
  const duration = 8000; // 8 seconds

  const updateBar = setInterval(() => {
    const elapsed = Date.now() - startTime;
    const pct = Math.min(100, (elapsed / duration) * 100);
    fillEl.style.width = pct + '%';

    const secs = Math.min(8, Math.floor(elapsed / 1000));
    timeEl.textContent = `0:0${secs} / 0:08`;

    if (pct >= 100) {
      clearInterval(updateBar);
      // Transition to message
      setTimeout(() => {
        vPS.stop();
        stopGlobalCaps();
        showSection('section-message');
        initMessageSection();
      }, 800);
    }
  }, 100);
}

/* ═══════════════════════════════════════════════════
   SECTION 4: TYPEWRITER MESSAGE
═══════════════════════════════════════════════════ */
const mPS = new ParticleSystem('m-canvas', { count: 55 });

const MESSAGE_TEXT = `Hey Taha Malik 😊❤️

First of all, congratulations on your graduation! 🎓🥳

I just wanted to take a moment to tell you how proud I am of you.

Not only because you earned your degree, but because of everything it took to get there.

Over the years, you've managed to balance your studies, your responsibilities, your relationship with my sister Zahra 😄❤️, and all the challenges that come with building a life far from home in Canada.

And honestly, that's something I truly admire.

Zahra has always told us how smart and capable you are, and honestly, we all see and appreciate that intelligence in you. Your determination, your mindset, and the way you keep moving forward no matter how difficult things become are truly inspiring. 👏✨

You may not know this, because I don't always say it, but you are someone very special to me. ❤️

Sometimes I even wonder if I'm as important to you as you are to me 😂😅

Unfortunately, neither of us is very good at expressing these things or having long emotional conversations 🤣📞, so I thought this little gift would do the talking for me.

I wanted you to know that I genuinely appreciate you, and that seeing you achieve this milestone makes me incredibly happy.

This graduation is not just a piece of paper.

It represents years of hard work, sacrifice, patience, and perseverance.

And today, you deserve to celebrate every second of it. 🎉🎓

I hope this gift reminds you of how much respect, appreciation, and affection I have for you.

Thank you for being the person you are, and thank you for making Zahra happy. ❤️

Congratulations again, Taha.

You earned this.

And I truly believe that the best is yet to come. 🚀✨

— Anissa ❤️`;

let typewriterActive = false;
let typeIndex = 0;
let typedText = '';

function initMessageSection() {
  // Reset
  document.getElementById('typewriter-text').textContent = '';
  document.getElementById('msg-continue-wrap').classList.remove('show');
  typeIndex = 0;
  typedText = '';
  typewriterActive = true;

  if (messageTypingTimeout) clearTimeout(messageTypingTimeout);

  mPS.start();
  startGlobalCaps();

  // Scroll to top
  const section = document.getElementById('section-message');
  section.scrollTop = 0;

  // Start after short delay
  setTimeout(() => typeNextChar(), 600);
}

function typeNextChar() {
  if (!typewriterActive) return;

  if (typeIndex < MESSAGE_TEXT.length) {
    typedText += MESSAGE_TEXT[typeIndex];
    document.getElementById('typewriter-text').textContent = typedText;
    typeIndex++;

    // Scroll to keep cursor visible
    const section = document.getElementById('section-message');
    section.scrollTop = section.scrollHeight;

    // Speed: slower for punctuation, faster for regular chars
    const ch = MESSAGE_TEXT[typeIndex - 1];
    let delay = 28;
    if (ch === '\n') delay = 140;
    else if ('.!?'.includes(ch)) delay = 180;
    else if (',;:'.includes(ch)) delay = 100;
    else if (ch === ' ') delay = 18;

    // Emoji = type fast as single unit
    messageTypingTimeout = setTimeout(typeNextChar, delay);
  } else {
    // Typing done
    typewriterActive = false;
    document.getElementById('cursor').style.display = 'none';
    setTimeout(() => {
      document.getElementById('msg-continue-wrap').classList.add('show');
    }, 600);
  }
}

function goToEnding() {
  typewriterActive = false;
  if (messageTypingTimeout) clearTimeout(messageTypingTimeout);
  mPS.stop();
  stopGlobalCaps();
  showSection('section-ending');
  initEndingSection();
}

/* ═══════════════════════════════════════════════════
   SECTION 5: ENDING
═══════════════════════════════════════════════════ */
const ePS = new ParticleSystem('e-canvas', { count: 80 });

function initEndingSection() {
  // Reset
  ['el-1','el-2','el-3','el-4'].forEach(id => {
    document.getElementById(id).classList.remove('show');
  });
  document.getElementById('ending-hearts').classList.remove('show');
  document.getElementById('replay-btn').classList.remove('show');
  document.getElementById('ending-hearts').innerHTML = '';

  ePS.start();
  startGlobalCaps();

  // Stagger reveal
  const delays = [400, 1200, 2100, 2900];
  ['el-1','el-2','el-3','el-4'].forEach((id, i) => {
    setTimeout(() => {
      document.getElementById(id).classList.add('show');
      if (id === 'el-2') {
        // Sparkle burst on main line
        const el = document.getElementById(id);
        const rect = el.getBoundingClientRect();
        setTimeout(() => sparkleBurst(rect.left + rect.width/2, rect.top + rect.height/2), 300);
      }
    }, delays[i]);
  });

  // Hearts row
  setTimeout(() => {
    const hearts = document.getElementById('ending-hearts');
    ['🎓','❤️','🎓','✨','🎓','❤️','🎓'].forEach(h => {
      const span = document.createElement('span');
      span.textContent = h;
      hearts.appendChild(span);
    });
    hearts.classList.add('show');
  }, 3700);

  // Replay button
  setTimeout(() => {
    document.getElementById('replay-btn').classList.add('show');
  }, 4600);
}

function replayGift() {
  // Stop all
  [introPS, qPS, vPS, mPS, ePS].forEach(ps => ps.stop());
  stopGlobalCaps();

  // Reset message state
  typewriterActive = false;
  if (messageTypingTimeout) clearTimeout(messageTypingTimeout);
  document.getElementById('cursor').style.display = 'inline-block';

  // Reset video state
  document.getElementById('video-playing-overlay').classList.remove('show');
  document.getElementById('playing-bar-fill').style.width = '0%';

  // Fade out ending
  document.querySelectorAll('.section.active').forEach(el => {
    el.classList.remove('active');
    el.classList.add('fade-out');
    setTimeout(() => el.classList.remove('fade-out'), 1400);
  });

  // Show intro
  setTimeout(() => {
    document.getElementById('section-intro').classList.add('active');
    startIntro();
  }, 600);
}

/* ═══════════════════════════════════════════════════
   BOOT
═══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Show intro section immediately
  document.getElementById('section-intro').classList.add('active');
  // Small delay so fonts load
  setTimeout(() => startIntro(), 300);
});