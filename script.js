const questions = [
  {
    q: "1. How are you today?",
    choices: ["I'm fine, thank you.", "No, I'm not okay"],
    error: "Dapat fine ka dahil birthday mo, tapos mag no ka? mag YES ka! "
  },
  {
    q: "2. Are you beautiful or not?",
    choices: ["Yes, I am.", "No, I'm not."],
    error: "Bakit hindi? Ang ganda ganda mo tapos mag no ka? mag YES ka!"
  },
  {
    q: "3. Palo ka ba o Hindi?",
    choices: ["Yes naman", "Hindi ako palo random lang"],
    error: "Anong hindi, paloin kita dyan sa bahay mo e. Mag yes ka, wala ka magagawa dyan kundi mag yes ka. 😤"
  },
  {
    q: "4. Are you ready na sa next na makikita mo sa website?",
    choices: ["Yes excited na tlaga ako", "Hindi pa ko ready"],
    error: "Di ka pa ready? Sakalin kita dyan! Mag ready ka na baliw ka, mag YES ka bilis!"
  }
];

let currentQ = 0;

// Hide the loading screen once the logo image has loaded
const loadingScreen = document.getElementById('loading-screen');
if (loadingScreen) {
  const hideLoading = () => loadingScreen.classList.add('hidden');
  const loadingLogo = loadingScreen.querySelector('.loading-logo');
  if (loadingLogo && !loadingLogo.complete) {
    loadingLogo.addEventListener('load', hideLoading);
    loadingLogo.addEventListener('error', hideLoading);
  }
  window.addEventListener('load', hideLoading);
  // Fallback so it never gets stuck
  setTimeout(hideLoading, 2500);
}

const gift = document.getElementById('gift');
const giftStage = document.getElementById('gift-stage');
const letterStage = document.getElementById('letter-stage');
const questionText = document.getElementById('question-text');
const choicesEl = document.getElementById('choices');
const errorBox = document.getElementById('error-box');
const errorText = document.getElementById('error-text');
const errorOk = document.getElementById('error-ok');

gift.addEventListener('click', () => {
  if (gift.classList.contains('opening')) return;
  burstConfetti();
  gift.classList.remove('floating');
  gift.classList.add('opening');
  setTimeout(() => {
    giftStage.classList.add('hidden');
    letterStage.classList.remove('hidden');
    showQuestion(0);
  }, 750);
});

function showQuestion(i) {
  currentQ = i;
  errorBox.classList.add('hidden');
  questionText.textContent = questions[i].q;
  choicesEl.innerHTML = '';
  questions[i].choices.forEach((text, idx) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = text;
    btn.addEventListener('click', () => handleChoice(idx));
    choicesEl.appendChild(btn);
  });
}

function handleChoice(idx) {
  if (idx === 0) {
    burstConfetti();
    if (currentQ < questions.length - 1) {
      showQuestion(currentQ + 1);
    } else {
      showMainPage();
    }
  } else {
    
    playVoiceRecord();
    errorText.textContent = questions[currentQ].error;
    errorBox.classList.remove('hidden');
    errorBox.style.animation = 'none';
    void errorBox.offsetWidth;
    errorBox.style.animation = '';
  }
}

errorOk.addEventListener('click', () => errorBox.classList.add('hidden'));

const VOICE_FILES = [
  '1.m4a',
  '2.m4a',
  '3.m4a',
  '4.m4a'
];
const voiceAudios = VOICE_FILES.map(f => {
  const a = new Audio();
  a.src = f;
  a.preload = 'auto';
  a.volume = 1;
  return a;
});

function playVoiceRecord() {
  const audio = voiceAudios[currentQ];
  if (!audio) return;
  try {
    audio.currentTime = 0;
    audio.play().catch(() => {});
  } catch (e) {  }
}


function showMainPage() {
  startBirthdayMusic();
  runPopSequence(() => {
    document.getElementById('flow-screen').classList.remove('active');
    const main = document.getElementById('main-screen');
    main.classList.add('active');
    buildGallery();
    startFallingEmoji();
    bigConfettiParty();
    initChibis();
    window.scrollTo(0, 0);
  });
}


const popOverlay = document.getElementById('pop-overlay');
const popSteps = ['pop-popper', 'pop-cake', 'pop-balloon'].map(id => document.getElementById(id));

function runPopSequence(done) {
  popOverlay.classList.remove('hidden');
  const STEP_MS = 1400;

  popSteps.forEach((step, i) => {
    setTimeout(() => {
      step.classList.add('showing');
      popSound([1.1, 0.85, 1.4][i]);   
      burstConfetti();
      setTimeout(() => {
        step.classList.remove('showing');
        step.classList.add('popped');
      }, STEP_MS - 350);
    }, i * STEP_MS);
  });

  setTimeout(() => {
    stopBirthdayMusic();          
    popOverlay.classList.add('hidden');
    popSteps.forEach(s => s.classList.remove('showing', 'popped'));
    done();
  }, popSteps.length * STEP_MS + 300);
}


let musicCtx = null;
let masterGain = null;
let musicPlaying = false;

function startBirthdayMusic() {
  try {
    musicCtx = musicCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (musicCtx.state === 'suspended') musicCtx.resume();
    masterGain = musicCtx.createGain();
    masterGain.gain.value = 1;
    masterGain.connect(musicCtx.destination);
    musicPlaying = true;
    playHappyBirthday(musicCtx);
  } catch (e) {  }
}
function stopBirthdayMusic() {
  if (!musicCtx || !masterGain) return;
  musicPlaying = false;
  const t = musicCtx.currentTime;
  masterGain.gain.setValueAtTime(masterGain.gain.value, t);
  masterGain.gain.linearRampToValueAtTime(0.0001, t + 0.6);
}

function note(ctx, freq, start, dur, type = 'triangle', vol = 0.18) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + start);
  gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  osc.connect(gain).connect(masterGain || ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

function playHappyBirthday(ctx) {
  const G4 = 392, A4 = 440, B4 = 493.88, C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99;
  const beat = 0.42;
  const song = [
    [G4, .5], [G4, .5], [A4, 1], [G4, 1], [C5, 1], [B4, 2],
    [G4, .5], [G4, .5], [A4, 1], [G4, 1], [D5, 1], [C5, 2],
    [G4, .5], [G4, .5], [G5, 1], [E5, 1], [C5, 1], [B4, 1], [A4, 2],
    [F5, .5], [F5, .5], [E5, 1], [C5, 1], [D5, 1], [C5, 2]
  ];
  let t = 0;
  song.forEach(([f, d]) => {
    note(ctx, f, t, d * beat * 0.95);

    note(ctx, f / 2, t, d * beat * 0.95, 'sine', 0.07);
    t += d * beat * 0.5;
  });

  const total = t + 1;
  setTimeout(() => {
    if (musicPlaying && document.getElementById('main-screen').classList.contains('active')) {
      playHappyBirthday(ctx);
    }
  }, total * 1000);
}

function popSound(pitch = 1) {
  if (!musicCtx) return;
  const ctx = musicCtx;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(150 * pitch, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(900 * pitch, ctx.currentTime + 0.12);
  gain.gain.setValueAtTime(0.25, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.3);
}

const galleryImages = [
  '1.jpg',
  '2.jpg',
  '3.jpg',
  '4.jpg',
  '5.jpg',
  '6.jpg',
  '7.jpg',
  '8.jpg',
  '9.jpg',
  '10.jpg',
  '11.jpg',
  '12.jpg',
  '13.jpg',
  '14.jpg',
  '15.jpg',
  '16.jpg',
  '17.jpg',
  '18.jpg',
  '19.jpg',
  '20.jpg',
  '21.jpg'
];

function buildGallery() {
  const gallery = document.getElementById('gallery');

  if (!gallery) return;

  gallery.innerHTML = '';

  galleryImages.forEach((src, index) => {
    const item = document.createElement('div');
    item.className = 'gallery-item';

    const img = document.createElement('img');

    img.src = src;
    img.alt = `Memory ${index + 1}`;
    img.loading = 'lazy';

    img.onload = () => {
      if (img.naturalHeight > img.naturalWidth) {
        item.classList.add('portrait');
      } else if (img.naturalWidth > img.naturalHeight) {
        item.classList.add('landscape');
      } else {
        item.classList.add('square');
      }
    };

    img.onerror = () => {
      img.remove();

      const ph = document.createElement('span');
      ph.className = 'ph-num';
      ph.textContent = `Memory ${index + 1} 📷`;

      item.appendChild(ph);
    };

    item.appendChild(img);
    gallery.appendChild(item);
  });
}

function createGalleryViewer() {
  // Create the viewer only once
  if (document.getElementById('gallery-viewer')) return;

  const viewer = document.createElement('div');
  viewer.id = 'gallery-viewer';

  viewer.innerHTML = `
    <div class="gallery-viewer-backdrop"></div>

    <div class="gallery-viewer-content">
      <button class="gallery-viewer-close" aria-label="Close image">
        &times;
      </button>

      <img id="gallery-viewer-image" src="" alt="Full view">
    </div>
  `;

  document.body.appendChild(viewer);

  const backdrop = viewer.querySelector('.gallery-viewer-backdrop');
  const closeBtn = viewer.querySelector('.gallery-viewer-close');
  const viewerImage = viewer.querySelector('#gallery-viewer-image');

  function closeGalleryViewer() {
    viewer.classList.remove('active');

    setTimeout(() => {
      if (!viewer.classList.contains('active')) {
        viewerImage.src = '';
      }
    }, 350);
  }

  function openGalleryViewer(src, alt) {
    viewerImage.src = src;
    viewerImage.alt = alt || 'Birthday memory';

    viewer.classList.add('active');
  }

  closeBtn.addEventListener('click', closeGalleryViewer);

  backdrop.addEventListener('click', closeGalleryViewer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && viewer.classList.contains('active')) {
      closeGalleryViewer();
    }
  });

  document.addEventListener('click', (e) => {
    const image = e.target.closest('.gallery-item img');

    if (!image) return;

    openGalleryViewer(image.src, image.alt);
  });
}

createGalleryViewer();

function startFallingEmoji() {
  const emojis = ['🎊', '🎉', '✨', '💖', '🌸', '🎈'];
  const fall = document.getElementById('falling');
  for (let i = 0; i < 24; i++) {
    const s = document.createElement('span');
    s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDuration = (5 + Math.random() * 7) + 's';
    s.style.animationDelay = (Math.random() * 6) + 's';
    s.style.fontSize = (1 + Math.random() * 1.4) + 'rem';
    fall.appendChild(s);
  }
}

const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let pieces = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

function burstConfetti() {
  const colors = ['#ff6fa5', '#ffe066', '#74c0fc', '#b2f2bb', '#ffd6e8', '#e599f7'];
  for (let i = 0; i < 60; i++) {
    pieces.push({
      x: canvas.width / 2 + (Math.random() - .5) * 200,
      y: canvas.height / 2,
      vx: (Math.random() - .5) * 12,
      vy: Math.random() * -12 - 3,
      size: 4 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - .5) * .3,
      life: 90
    });
  }
}

function bigConfettiParty() {
  for (let r = 0; r < 3; r++) setTimeout(burstConfetti, r * 500);
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces = pieces.filter(p => p.life-- > 0 && p.y < canvas.height + 50);
  pieces.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.25;
    p.rot += p.vr;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * .6);
    ctx.restore();
  });
  requestAnimationFrame(animate);
}
animate();

function initChibis() {
  const crawlers = [
    document.getElementById('chibi-cecilion'),
    document.getElementById('chibi-carmilla')
  ].filter(Boolean);
  if (!crawlers.length || document.body.dataset.chibisInit) return;
  document.body.dataset.chibisInit = '1';

  crawlers.forEach((el, i) => {
    el.classList.add('shown');
    const state = {
      x: window.innerWidth * (i === 0 ? 0.18 : 0.72),
      y: window.innerHeight * 0.6,
      tx: 0, ty: 0,       
      paused: false
    };
    retarget(state, el);

    el.addEventListener('mouseenter', () => { state.paused = true; });
    el.addEventListener('mouseleave', () => { state.paused = false; });

    let dragging = false, offX = 0, offY = 0;
    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      state.paused = true;
      offX = e.clientX - state.x;
      offY = e.clientY - state.y;
      el.classList.add('dragging');
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      place(el, state, e.clientX - offX, e.clientY - offY);
    });
    const stop = (e) => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('dragging');
      setTimeout(() => {
        retarget(state, el);
        state.paused = false;
      }, 800);
    };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);

    let last = performance.now();
    (function step(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!state.paused) {
        const dx = state.tx - state.x, dy = state.ty - state.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 4) {
          retarget(state, el);
        } else {
          const speed = 46;                        
          place(el, state, state.x + dx / dist * speed * dt,
                       state.y + dy / dist * speed * dt);
        }
      }
      requestAnimationFrame(step);
    })(last);
  });

  function place(el, state, x, y) {
    const dir = x > state.x + 0.5 ? 1 : (x < state.x - 0.5 ? -1 : 0);
    if (dir) el.style.setProperty('--flip', dir);
    const w = el.offsetWidth, h = el.offsetHeight;
    state.x = Math.max(6, Math.min(window.innerWidth - w - 6, x));
    state.y = Math.max(6, Math.min(window.innerHeight - h - 6, y));
    el.style.left = state.x + 'px';
    el.style.top = state.y + 'px';
  }

  function retarget(state, el) {
    const w = el.offsetWidth, h = el.offsetHeight;
    state.tx = 20 + Math.random() * (window.innerWidth - w - 40);
    state.ty = 20 + Math.random() * (window.innerHeight - h - 40);
  }
}
