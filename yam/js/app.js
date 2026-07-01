import { listaDePoemas } from './poemas.js';
import { listaDeFrases } from './frases.js';
import { listaDeCanciones } from './canciones.js';
import { initGames } from './juegos.js';

const SECRET_KEY = 'TUNGTUNGSAUR';
let gamesInitialized = false;
let currentPoemIndex = 0;
let gameWinnerIndex = -1;
let isGameLocked = false;
let canClick = false;

const tabs = document.querySelectorAll('.tab-btn');
const panels = document.querySelectorAll('.tab-panel');
const poemsGrid = document.getElementById('poems-grid');
const gameBoard = document.getElementById('game-board');
const startGameBtn = document.getElementById('start-game-btn');
const poemModal = document.getElementById('poem-modal');
const closePoemModal = document.getElementById('close-poem-modal');
const poemNumber = document.getElementById('poem-number');
const poemTitle = document.getElementById('poem-title');
const poemBody = document.getElementById('poem-body');
const prevPoemBtn = document.getElementById('prev-poem-btn');
const nextPoemBtn = document.getElementById('next-poem-btn');
const winnerModal = document.getElementById('winner-modal');
const closeWinnerModal = document.getElementById('close-winner-modal');
const lockedSection = document.getElementById('locked-section');
const beautifulGrid = document.getElementById('beautiful-grid');
const secretInput = document.getElementById('secret-input');
const unlockBtn = document.getElementById('unlock-btn');
const unlockError = document.getElementById('unlock-error');
const songsGrid = document.getElementById('songs-grid');

function switchTab(index) {
  tabs.forEach((btn, i) => {
    btn.classList.toggle('active', i === index);
    btn.setAttribute('aria-selected', i === index);
  });
  panels.forEach((panel, i) => {
    panel.classList.toggle('hidden', i !== index);
  });
  if (index === 4 && !gamesInitialized) {
    initGames();
    gamesInitialized = true;
}
}

tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    const index = parseInt(btn.getAttribute('data-tab'));
    switchTab(index);
  });
});

function renderPoems() {
  poemsGrid.innerHTML = '';
  listaDePoemas.forEach((poema, idx) => {
    const card = document.createElement('div');
    card.className = 'envelope-card';
    card.setAttribute('data-index', idx);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', 'Abrir poema ' + poema.id);
    const numSpan = document.createElement('span');
    numSpan.textContent = poema.id;
    numSpan.style.position = 'relative';
    numSpan.style.zIndex = '1';
    card.appendChild(numSpan);
    card.addEventListener('click', () => openPoemModal(idx));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openPoemModal(idx); });
    poemsGrid.appendChild(card);
  });
}

function openPoemModal(index) {
  currentPoemIndex = index;
  updatePoemModalContent();
  poemModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function updatePoemModalContent() {
  const poema = listaDePoemas[currentPoemIndex];
  poemNumber.textContent = 'Poema ' + poema.id + ' de 100';
  poemTitle.textContent = poema.titulo;
  const contenido = poema.contenido || poema['-'] || '';
  poemBody.textContent = contenido;
}

function closePoemModalFn() {
  poemModal.classList.add('hidden');
  document.body.style.overflow = '';
}

closePoemModal.addEventListener('click', closePoemModalFn);
poemModal.addEventListener('click', (e) => {
  if (e.target === poemModal) closePoemModalFn();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !poemModal.classList.contains('hidden')) closePoemModalFn();
  if (e.key === 'Escape' && !winnerModal.classList.contains('hidden')) closeWinnerModalFn();
});

prevPoemBtn.addEventListener('click', () => {
  currentPoemIndex = (currentPoemIndex - 1 + listaDePoemas.length) % listaDePoemas.length;
  updatePoemModalContent();
});
nextPoemBtn.addEventListener('click', () => {
  currentPoemIndex = (currentPoemIndex + 1) % listaDePoemas.length;
  updatePoemModalContent();
});

function fisherYatesShuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildGameBoard() {
  gameWinnerIndex = Math.floor(Math.random() * 10);
  isGameLocked = false;
  canClick = false;
  gameBoard.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const card = document.createElement('div');
    card.className = 'game-card';
    card.setAttribute('data-card-index', i);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', 'Carta ' + (i + 1));
    card.textContent = '?';
    card.addEventListener('click', () => handleGameCardClick(i, card));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') handleGameCardClick(i, card); });
    gameBoard.appendChild(card);
  }
  startGameBtn.disabled = false;
  startGameBtn.textContent = '🌿 Empezar juego';
}

function resetBoardVisual() {
  const cards = document.querySelectorAll('.game-card');
  cards.forEach(c => {
    c.classList.remove('flipped', 'winner-card', 'reveal-winner');
    c.textContent = '?';
    c.style.background = '';
    c.style.borderColor = '';
    c.style.transform = '';
  });
}

function revealAndShuffle() {
  if (isGameLocked) return;
  isGameLocked = true;
  canClick = false;
  startGameBtn.disabled = true;
  startGameBtn.textContent = '⏳ Revelando...';

  const cards = document.querySelectorAll('.game-card');
  const winnerCard = cards[gameWinnerIndex];

  winnerCard.classList.add('reveal-winner');
  winnerCard.textContent = '💚';

  setTimeout(() => {
    resetBoardVisual();
    const allCards = Array.from(cards);
    const currentIndices = allCards.map((_, idx) => idx);
    const shuffled = fisherYatesShuffle(currentIndices);

    const rects = allCards.map(card => card.getBoundingClientRect());

    allCards.forEach((card, i) => {
      card.classList.add('shuffling');
      const targetIndex = shuffled.indexOf(i);
      const targetRect = rects[targetIndex];
      const currentRect = rects[i];
      const deltaX = targetRect.left - currentRect.left;
      const deltaY = targetRect.top - currentRect.top;
      card.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    });

    setTimeout(() => {
      gameBoard.innerHTML = '';
      const reordered = allCards.map((_, i) => allCards[shuffled[i]]);
      reordered.forEach(card => {
        card.classList.remove('shuffling');
        card.style.transform = '';
        gameBoard.appendChild(card);
      });

      const newWinnerPos = shuffled.indexOf(gameWinnerIndex);
      gameWinnerIndex = newWinnerPos;

      setTimeout(() => {
        isGameLocked = false;
        canClick = true;
        startGameBtn.disabled = false;
        startGameBtn.textContent = '🔄 Volver a intentar';
      }, 300);
    }, 500);
  }, 1500);
}

function handleGameCardClick(index, cardElement) {
  if (!canClick || isGameLocked) return;
  if (index === gameWinnerIndex) {
    isGameLocked = true;
    canClick = false;
    cardElement.classList.add('flipped', 'winner-card');
    cardElement.textContent = '💚';
    launchConfetti();
    setTimeout(() => {
      winnerModal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }, 600);
  } else {
    cardElement.classList.add('flipped');
    cardElement.textContent = '❌';
    cardElement.style.background = '#fef9f7';
    cardElement.style.borderColor = '#e8c8c0';
    canClick = false;
    setTimeout(() => {
      resetBoardVisual();
      shuffleWithAnimation();
    }, 700);
  }
}

function shuffleWithAnimation() {
  if (isGameLocked && gameWinnerIndex !== -1) return;
  isGameLocked = true;
  canClick = false;
  const cards = Array.from(document.querySelectorAll('.game-card'));
  const currentIndices = cards.map((_, idx) => idx);
  const shuffled = fisherYatesShuffle(currentIndices);
  const rects = cards.map(card => card.getBoundingClientRect());

  cards.forEach((card, i) => {
    card.classList.add('shuffling');
    const targetIndex = shuffled.indexOf(i);
    const targetRect = rects[targetIndex];
    const currentRect = rects[i];
    const deltaX = targetRect.left - currentRect.left;
    const deltaY = targetRect.top - currentRect.top;
    card.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
  });

  setTimeout(() => {
    gameBoard.innerHTML = '';
    const reordered = cards.map((_, i) => cards[shuffled[i]]);
    reordered.forEach(card => {
      card.classList.remove('shuffling');
      card.style.transform = '';
      gameBoard.appendChild(card);
    });

    const newWinnerPos = shuffled.indexOf(gameWinnerIndex);
    gameWinnerIndex = newWinnerPos;

    setTimeout(() => {
      isGameLocked = false;
      canClick = true;
      startGameBtn.textContent = '🔄 Volver a intentar';
    }, 300);
  }, 500);
}

startGameBtn.addEventListener('click', () => {
  if (!isGameLocked) {
    revealAndShuffle();
  }
});

function closeWinnerModalFn() {
  winnerModal.classList.add('hidden');
  document.body.style.overflow = '';
  buildGameBoard();
}
closeWinnerModal.addEventListener('click', closeWinnerModalFn);
winnerModal.addEventListener('click', (e) => {
  if (e.target === winnerModal) closeWinnerModalFn();
});

function launchConfetti() {
  const colors = ['#E8D0D5', '#D4A5A5', '#8FBC8F', '#7CB9A8', '#C9A96E', '#f9e4d0', '#f7d1cd', '#e0d5f0', '#fdf2d0', '#d4e8f0', '#fce4ec', '#e8f5e9'];
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 160; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const size = Math.random() * 10 + 6;
    piece.style.width = size + 'px';
    piece.style.height = size + 'px';
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.left = Math.random() * 100 + '%';
    piece.style.animationDuration = (Math.random() * 2.5 + 2) + 's';
    piece.style.animationDelay = Math.random() * 1.2 + 's';
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
    piece.style.opacity = '0.9';
    fragment.appendChild(piece);
  }
  document.body.appendChild(fragment);
  setTimeout(() => {
    document.querySelectorAll('.confetti-piece').forEach(p => p.remove());
  }, 4000);
}

function checkUnlockStatus() {
  if (sessionStorage.getItem('beautiful_unlocked') === 'true') {
    lockedSection.classList.add('hidden');
    beautifulGrid.classList.remove('hidden');
    renderBeautifulThings();
  } else {
    lockedSection.classList.remove('hidden');
    beautifulGrid.classList.add('hidden');
  }
}

function renderBeautifulThings() {
  beautifulGrid.innerHTML = '';
  listaDeFrases.forEach(item => {
    const card = document.createElement('div');
    card.className = 'beautiful-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', 'Frase ' + item.id);

    const front = document.createElement('div');
    front.className = 'card-front';
    // 👇 Ruta ajustada a assets/imagenes/
    front.style.backgroundImage = `url('assets/imagenes/fondo${item.fondo}.PNG')`;
    front.textContent = '✨';

    const back = document.createElement('div');
    back.className = 'card-back';
    back.textContent = '“' + item.frase + '”';

    card.appendChild(front);
    card.appendChild(back);

    card.addEventListener('click', () => {
      card.classList.toggle('open');
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('open');
      }
    });

    beautifulGrid.appendChild(card);
  });
}

unlockBtn.addEventListener('click', () => {
  const inputVal = secretInput.value.trim();
  if (inputVal.toUpperCase() === SECRET_KEY.toUpperCase()) {
    sessionStorage.setItem('beautiful_unlocked', 'true');
    unlockError.classList.add('hidden');
    lockedSection.classList.add('hidden');
    beautifulGrid.classList.remove('hidden');
    renderBeautifulThings();
    secretInput.value = '';
    setTimeout(() => {
      const colors = ['#E8D0D5', '#8FBC8F', '#7CB9A8', '#C9A96E', '#f9e4d0'];
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < 60; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        const size = Math.random() * 8 + 5;
        piece.style.width = size + 'px';
        piece.style.height = size + 'px';
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.left = Math.random() * 100 + '%';
        piece.style.animationDuration = (Math.random() * 2 + 1.8) + 's';
        piece.style.animationDelay = Math.random() * 0.6 + 's';
        piece.style.borderRadius = '50%';
        piece.style.opacity = '0.85';
        fragment.appendChild(piece);
      }
      document.body.appendChild(fragment);
      setTimeout(() => {
        document.querySelectorAll('.confetti-piece').forEach(p => p.remove());
      }, 3500);
    }, 150);
  } else {
    unlockError.classList.remove('hidden');
    secretInput.classList.add('animate-shake');
    setTimeout(() => secretInput.classList.remove('animate-shake'), 500);
  }
});

secretInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') unlockBtn.click();
  if (!unlockError.classList.contains('hidden')) unlockError.classList.add('hidden');
});

function renderSongs() {
  songsGrid.innerHTML = '';
  listaDeCanciones.forEach(song => {
    const card = document.createElement('div');
    card.className = 'song-card bg-white/70 border border-blush/30 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300';

    const info = document.createElement('div');
    info.className = 'mb-3 text-center sm:text-left';
    info.innerHTML = '<h4 class="font-serif text-lg font-semibold text-charcoal italic">' + song.titulo + '</h4><p class="text-xs text-charcoal/50 font-light">' + song.artista + '</p>';

    const actionArea = document.createElement('div');
    actionArea.className = 'w-full';

    // Botón inicial
    const playBtn = document.createElement('button');
    playBtn.className = 'w-full py-3 bg-sage/20 hover:bg-sage/40 text-sage-dark rounded-xl font-medium text-sm transition-all duration-300 flex items-center justify-center gap-2';
    playBtn.innerHTML = '▶️ <span>Reproducir</span>';
    playBtn.setAttribute('aria-label', 'Reproducir ' + song.titulo);

    playBtn.addEventListener('click', () => {
      // Reemplazar el botón por el iframe
      const iframe = document.createElement('iframe');
      iframe.src = 'https://open.spotify.com/embed/track/' + song.spotifyId;
      iframe.width = '100%';
      iframe.height = '152';
      iframe.allow = 'encrypted-media';
      iframe.loading = 'lazy';
      iframe.style.borderRadius = '10px';
      iframe.style.border = 'none';
      actionArea.innerHTML = '';
      actionArea.appendChild(iframe);
    });

    actionArea.appendChild(playBtn);
    card.appendChild(info);
    card.appendChild(actionArea);
    songsGrid.appendChild(card);
  });
}
// --- Toggle claro/oscuro ---
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

function setTheme(isDark) {
    if (isDark) {
        body.classList.add('dark');
        themeToggle.textContent = '☀️';
        themeToggle.setAttribute('aria-label', 'Cambiar modo claro');
    } else {
        body.classList.remove('dark');
        themeToggle.textContent = '🌙';
        themeToggle.setAttribute('aria-label', 'Cambiar modo oscuro');
    }
    sessionStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Inicializar tema guardado
const savedTheme = sessionStorage.getItem('theme');
if (savedTheme === 'dark') {
    setTheme(true);
} else {
    setTheme(false);
}

themeToggle.addEventListener('click', () => {
    const isDark = body.classList.contains('dark');
    setTheme(!isDark);
});
renderPoems();
buildGameBoard();
checkUnlockStatus();
renderSongs();
switchTab(0);