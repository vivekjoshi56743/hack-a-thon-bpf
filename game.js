(function () {
  'use strict';

  // ----- State -----
  let sequence = [];
  let playerInput = [];
  let round = 0;
  let isPlayingSequence = false;
  let gameOver = false;
  let playbackStepDuration = 400;
  let gapBetweenSteps = 120;
  let playerName = '';
  let sessionBestScore = 0;

  // ----- DOM -----
  const grid = document.getElementById('grid');
  const gridWrapper = document.getElementById('gridWrapper');
  const gameContainer = document.getElementById('gameContainer');
  const startScreen = document.getElementById('startScreen');
  const gameView = document.getElementById('gameView');
  const startBtn = document.getElementById('startBtn');
  const scoreEl = document.getElementById('score');
  const playerNameDisplay = document.getElementById('playerNameDisplay');
  const levelCompleteMessage = document.getElementById('levelCompleteMessage');
  const nameModal = document.getElementById('nameModal');
  const nameInput = document.getElementById('nameInput');
  const nameSubmitBtn = document.getElementById('nameSubmitBtn');
  const sessionBestDisplay = document.getElementById('sessionBestDisplay');
  const lastScoreDisplay = document.getElementById('lastScoreDisplay');
  const celebrationOverlay = document.getElementById('celebrationOverlay');
  const celebrationParticles = document.getElementById('celebrationParticles');
  const bgMusic = document.getElementById('bgMusic');
  const cells = document.querySelectorAll('.cell');

  const CELEBRATION_EMOJI = ['🎈', '❤️', '💜', '⭐', '🎉', '✨', '🌟'];

  // ----- Helpers -----
  function getRandomCellIndex() {
    return Math.floor(Math.random() * 9);
  }

  function getNeonTier() {
    if (round <= 5) return 'cyan';
    if (round <= 10) return 'magenta';
    return 'red';
  }

  function setNeonTier() {
    grid.setAttribute('data-neon-tier', getNeonTier());
  }

  function showScore(value) {
    scoreEl.textContent = value;
  }

  function setLocked(locked) {
    if (locked) {
      grid.classList.add('locked');
    } else {
      grid.classList.remove('locked');
    }
  }

  function shouldShowCelebration(roundNum) {
    return roundNum <= 4 || (roundNum >= 7 && (roundNum - 7) % 3 === 0);
  }

  function showCelebration() {
    if (!celebrationParticles || !celebrationOverlay) return;
    celebrationParticles.innerHTML = '';
    const count = 16;
    for (let i = 0; i < count; i++) {
      const span = document.createElement('span');
      span.className = 'celebration-particle';
      span.textContent = CELEBRATION_EMOJI[Math.floor(Math.random() * CELEBRATION_EMOJI.length)];
      span.style.left = Math.random() * 100 + '%';
      span.style.animationDelay = Math.random() * 600 + 'ms';
      span.style.setProperty('--drift', (Math.random() * 40 - 20) + 'px');
      celebrationParticles.appendChild(span);
    }
    celebrationOverlay.classList.remove('hidden');
    celebrationOverlay.setAttribute('aria-hidden', 'false');
  }

  function hideCelebration() {
    if (celebrationOverlay) {
      celebrationOverlay.classList.add('hidden');
      celebrationOverlay.setAttribute('aria-hidden', 'true');
    }
    if (celebrationParticles) {
      celebrationParticles.innerHTML = '';
    }
  }

  function lightCell(index, on) {
    const cell = cells[index];
    if (!cell) return;
    if (on) {
      cell.classList.add('lit');
    } else {
      cell.classList.remove('lit');
    }
  }

  function playSequence(callback) {
    if (sequence.length === 0) {
      if (callback) callback();
      return;
    }
    isPlayingSequence = true;
    setLocked(true);

    let i = 0;
    function showNext() {
      if (i >= sequence.length) {
        isPlayingSequence = false;
        setLocked(false);
        if (callback) callback();
        return;
      }
      const idx = sequence[i];
      lightCell(idx, true);
      setTimeout(function () {
        lightCell(idx, false);
        i += 1;
        setTimeout(showNext, gapBetweenSteps);
      }, playbackStepDuration);
    }
    setTimeout(showNext, gapBetweenSteps);
  }

  function startNewRound() {
    playerInput = [];
    const newIndex = getRandomCellIndex();
    sequence.push(newIndex);
    setNeonTier();
    showScore(round);
    playSequence(function () {
      // Playback finished; user can now input
    });
  }

  function checkInput() {
    const len = playerInput.length;
    for (let i = 0; i < len; i++) {
      if (playerInput[i] !== sequence[i]) {
        triggerGameOver();
        return;
      }
    }
    if (len === sequence.length) {
      round += 1;
      showScore(round);
      if (round >= 6) {
        playbackStepDuration = Math.max(200, playbackStepDuration - 20);
        gapBetweenSteps = Math.max(60, gapBetweenSteps - 10);
      }
      // Cheers + level-specific praise
      let message = 'Cheers, ' + playerName + '!';
      if (round === 3) {
        message += ' You are smart!';
      } else if (round === 5) {
        message += ' You are intelligent!';
      } else if (round === 7) {
        message += ' You are mind-boggling!';
      }
      levelCompleteMessage.textContent = message;
      levelCompleteMessage.classList.remove('hidden');
      setLocked(true);
      if (shouldShowCelebration(round)) {
        showCelebration();
      }
      setTimeout(function () {
        levelCompleteMessage.classList.add('hidden');
        levelCompleteMessage.textContent = '';
        hideCelebration();
        setLocked(false);
        startNewRound();
      }, 2000);
      return;
    }
  }

  function updateStartScreenStats() {
    if (sessionBestDisplay) {
      sessionBestDisplay.textContent = 'Best this session: ' + (sessionBestScore || '—');
    }
    if (lastScoreDisplay) {
      if (round > 0) {
        lastScoreDisplay.textContent = 'Last score: ' + round;
        lastScoreDisplay.classList.remove('hidden');
      } else {
        lastScoreDisplay.classList.add('hidden');
      }
    }
  }

  function showStartScreen() {
    if (startScreen) startScreen.classList.remove('hidden');
    if (gameView) gameView.classList.add('hidden');
    if (startBtn) startBtn.textContent = 'Start again';
    stopBackgroundMusic();
    updateStartScreenStats();
  }

  function triggerGameOver() {
    gameOver = true;
    gameContainer.classList.add('shake');
    sessionBestScore = Math.max(sessionBestScore, round);
    setTimeout(function () {
      gameContainer.classList.remove('shake');
      showStartScreen();
    }, 250);
  }

  function resetGame() {
    sequence = [];
    playerInput = [];
    round = 0;
    gameOver = false;
    isPlayingSequence = false;
    playbackStepDuration = 400;
    gapBetweenSteps = 120;
    levelCompleteMessage.classList.add('hidden');
    levelCompleteMessage.textContent = '';
    hideCelebration();
    setNeonTier();
    showScore(0);
    cells.forEach(function (c) {
      c.classList.remove('lit');
    });
    setLocked(false);
  }

  function startGame() {
    resetGame();
    round = 1;
    startNewRound();
  }

  function onCellClick(e) {
    if (isPlayingSequence || gameOver) return;
    const cell = e.currentTarget;
    const index = parseInt(cell.getAttribute('data-cell'), 10);
    if (isNaN(index) || index < 0 || index > 8) return;

    playerInput.push(index);
    lightCell(index, true);
    setTimeout(function () {
      lightCell(index, false);
    }, 150);
    checkInput();
  }

  function openNameModal() {
    if (nameModal) nameModal.classList.remove('hidden');
    if (nameInput) {
      nameInput.value = playerName || '';
      nameInput.focus();
    }
  }

  function closeNameModal() {
    if (nameModal) nameModal.classList.add('hidden');
  }

  function startBackgroundMusic() {
    if (bgMusic) {
      bgMusic.volume = 0.35;
      bgMusic.pause();
      bgMusic.currentTime = 0;
      bgMusic.play().catch(function () {});
    }
  }

  function stopBackgroundMusic() {
    if (bgMusic) {
      bgMusic.pause();
      bgMusic.currentTime = 0;
    }
  }

  function startGameWithCurrentName() {
    if (playerNameDisplay) {
      playerNameDisplay.textContent = playerName + ' — ';
    }
    closeNameModal();
    if (startScreen) startScreen.classList.add('hidden');
    if (gameView) gameView.classList.remove('hidden');
    startBackgroundMusic();
    startGame();
  }

  function submitNameAndStart() {
    const name = nameInput ? nameInput.value.trim() : '';
    playerName = name || 'Player';
    startGameWithCurrentName();
  }

  function onStartClick() {
    if (playerName) {
      startGameWithCurrentName();
    } else {
      openNameModal();
    }
  }

  function init() {
    if (startBtn) {
      startBtn.addEventListener('click', onStartClick);
    }
    if (nameSubmitBtn && nameInput) {
      nameSubmitBtn.addEventListener('click', submitNameAndStart);
      nameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') submitNameAndStart();
      });
    }
    if (nameModal && nameInput) {
      nameModal.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeNameModal();
      });
    }
    cells.forEach(function (cell) {
      cell.addEventListener('click', onCellClick);
    });
    showScore(0);
    setNeonTier();
    updateStartScreenStats();
  }

  init();
})();
