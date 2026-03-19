/* ═══════════════════════════════════════════════════════
   FelizAniverNupa — script.js
   ═══════════════════════════════════════════════════════ */

/* ─────────────────────────────────────
   1) Ambient particles (envelope scene)
───────────────────────────────────── */
(function buildParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 5 + 2;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}%;
      animation-duration:${Math.random() * 14 + 10}s;
      animation-delay:${Math.random() * 14}s;
    `;
    container.appendChild(p);
  }
})();

/* ─────────────────────────────────────
   2) Envelope opening sequence
───────────────────────────────────── */
function openEnvelope() {
  const wrap = document.getElementById('envelope-wrap');
  const hint = document.getElementById('hint');
  if (wrap.classList.contains('opening')) return;

  hint.classList.add('hide');
  wrap.classList.add('opening');

  setTimeout(() => wrap.classList.add('departing'), 500);

  setTimeout(() => {
    document.getElementById('scene').style.display = 'none';
    const letterScene = document.getElementById('letter-scene');
    letterScene.style.display = 'flex';
    buildDots();
    spawnHearts('letter');
    playMusic();
  }, 1200);
}

/* ─────────────────────────────────────
   3) Pagination
───────────────────────────────────── */
const PAGES = () => Array.from(document.querySelectorAll('.pagina'));
let current      = 0;
let transitioning = false;

function buildDots() {
  const container = document.getElementById('dots');
  container.innerHTML = '';
  PAGES().forEach((_, i) => {
    const d = document.createElement('span');
    d.className = 'page-dot' + (i === 0 ? ' activo' : '');
    container.appendChild(d);
  });
}

function updateDots() {
  document.querySelectorAll('.page-dot').forEach((d, i) => {
    d.classList.toggle('activo', i === current);
  });
}

function nextPage(e) {
  if (transitioning) return;

  // Evitar cambiar de página si el usuario está interactuando con el scrollbar
  if (e) {
    const pag = e.target.closest('.pagina');
    if (pag && pag.scrollHeight > pag.clientHeight) {
      const rect = pag.getBoundingClientRect();
      // Si el clic ocurre en el borde derecho (área del scrollbar)
      if (e.clientX > rect.right - 20) {
        return;
      }
    }
  }

  const pages = PAGES();

  // Last page → show ending
  if (current >= pages.length - 1) {
    showEnding();
    return;
  }

  transitioning = true;
  const leaving  = pages[current];
  const entering = pages[current + 1];

  leaving.classList.remove('activa');
  leaving.classList.add('saliendo');

  leaving.addEventListener('animationend', () => {
    leaving.classList.remove('saliendo');
    leaving.style.display = 'none';

    current++;
    entering.classList.add('activa');
    updateDots();

    // Hide tap hint on last page
    if (current === pages.length - 1) {
      const th = document.getElementById('tap-hint');
      if (th) th.classList.add('oculto');
    }

    setTimeout(() => { transitioning = false; }, 500);
  }, { once: true });
}

/* ─────────────────────────────────────
   4) Ending screen
───────────────────────────────────── */
function showEnding() {
  document.getElementById('letter-scene').style.display = 'none';
  const ending = document.getElementById('ending-scene');
  ending.style.display = 'flex';
  spawnHearts('ending');
}

function restartExperience() {
  // Reset pagination state
  current       = 0;
  transitioning = false;

  // Hide ending
  document.getElementById('ending-scene').style.display = 'none';

  // Reset envelope
  const wrap = document.getElementById('envelope-wrap');
  wrap.classList.remove('opening', 'departing');
  // Force reflow so animation resets
  void wrap.offsetWidth;

  // Reset pages
  const pages = PAGES();
  pages.forEach((p, i) => {
    p.classList.remove('activa', 'saliendo');
    p.style.display = '';
    if (i === 0) p.classList.add('activa');
  });

  // Reset tap hint
  const th = document.getElementById('tap-hint');
  if (th) th.classList.remove('oculto');

  // Show envelope scene
  const hint = document.getElementById('hint');
  hint.classList.remove('hide');
  document.getElementById('scene').style.display = 'flex';

  // Reset letter scene for next open
  document.getElementById('letter-scene').style.display = 'none';
}

/* ─────────────────────────────────────
   5) Music
───────────────────────────────────── */
function playMusic() {
  const audio = document.getElementById('musica');
  if (!audio) return;
  audio.volume = 0;
  audio.play().then(() => {
    // Fade in volume over 2 seconds
    let vol = 0;
    const fade = setInterval(() => {
      vol = Math.min(vol + 0.04, 0.75);
      audio.volume = vol;
      if (vol >= 0.75) clearInterval(fade);
    }, 80);
    // Show mute button
    const btn = document.getElementById('btn-mute');
    if (btn) btn.classList.add('visible');
  }).catch(() => {
    // Autoplay blocked — show button so user can start manually
    const btn = document.getElementById('btn-mute');
    if (btn) { btn.classList.add('visible'); btn.textContent = '▶️'; }
    btn && btn.addEventListener('click', () => {
      audio.play();
      btn.textContent = '🔊';
    }, { once: true });
  });
}

function toggleMute() {
  const audio = document.getElementById('musica');
  const btn   = document.getElementById('btn-mute');
  if (!audio) return;
  if (audio.paused) {
    audio.play();
    btn.textContent = '🔊';
  } else {
    audio.pause();
    btn.textContent = '🔇';
  }
}

/* ─────────────────────────────────────
   6) Floating hearts / emoji rain
───────────────────────────────────── */
function spawnHearts(context) {
  const sets = {
    letter:  ['💕','🌸','✨','💗','🌷','🎀','💖','🩷'],
    ending:  ['💕','🎀','🌸','💖','✨','🩷','🎊','💝']
  };
  const emojis = sets[context] || sets.letter;

  for (let i = 0; i < 18; i++) {
    setTimeout(() => {
      const h = document.createElement('div');
      h.className = 'float-heart';
      h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      h.style.left   = Math.random() * 90 + 5 + 'vw';
      h.style.top    = '95vh';
      h.style.fontSize = (Math.random() * 1.4 + 0.9) + 'rem';
      h.style.animationDuration = (Math.random() * 2.5 + 3) + 's';
      document.body.appendChild(h);
      h.addEventListener('animationend', () => h.remove());
    }, i * 150);
  }
}
