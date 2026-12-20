function cameFromProjects() {
  const KEY = 'cameFromProjects';
  const nav = performance.getEntriesByType('navigation')[0];

  if (nav && nav.type === 'reload') {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  let result = false;

  try {
    if (document.referrer) {
      const url = new URL(document.referrer);
      const domainOk =
        url.hostname === 'bamslam1.github.io' ||
        url.hostname === '127.0.0.1' ||
        url.hostname === 'localhost';
      const pathOk =
        url.pathname === '/my-projects' ||
        url.pathname.startsWith('/my-projects/');
      result = domainOk && pathOk;
    }
  } catch (e) {}

  if (!result) {
    result = new URLSearchParams(location.search).get('from') === 'my-projects';
  }

  try { sessionStorage.setItem(KEY, result ? '1' : '0'); } catch (e) {}

  return result;
}

function initialize() {
  if (cameFromProjects()) {
    document.getElementById('otherProjectsBtn').hidden = true;
    document.getElementById('bckOtherProjectsBtn').hidden = false;
  }
}

initialize();

let playerMove;

let result = '';

let computerMove = '';

let randomNumber;

let score = JSON.parse(localStorage.getItem('score')) || {
  wins: 0,
  losses: 0,
  ties: 0
};

/*
if (!score) {
  score = {
    wins: 0,
    losses: 0,
    ties: 0
  };
}
*/

function playGame(playerMove) {
  pickComputerMove();

  document.querySelectorAll('.move-button').forEach(button => {
    button.classList.remove('win', 'lose', 'tie');
  });
  if (playerMove === 'scissors') {
    if (computerMove === 'rock') {
      result = 'You lose.';
      document.getElementById('scissors').classList.add('lose');
    } else if (computerMove === 'paper') {
      result = 'You win.';
      document.getElementById('scissors').classList.add('win');
    } else if (computerMove === 'scissors') {
      result = 'Tie.';
      document.getElementById('scissors').classList.add('tie');
    }

  } else if (playerMove === 'paper') {
    if (computerMove === 'rock') {
      result = 'You win.';
      document.getElementById('paper').classList.add('win');
    } else if (computerMove === 'paper') {
      result = 'Tie.';
      document.getElementById('paper').classList.add('tie');
    } else if (computerMove === 'scissors') {
      result = 'You lose.';
      document.getElementById('paper').classList.add('lose');
    }
    
  } else if (playerMove === 'rock') {
    if (computerMove === 'rock') {
      result = 'Tie.';
      document.getElementById('rock').classList.add('tie');
    } else if (computerMove === 'paper') {
      result = 'You lose.';
      document.getElementById('rock').classList.add('lose');
    } else if (computerMove === 'scissors') {
      result = 'You win.';
      document.getElementById('rock').classList.add('win');
    }
  }
    
  if (result === 'You win.') {
    score.wins += 1;
  } else if (result === 'You lose.') {
    score.losses += 1;
  } else if (result === 'Tie.') {
    score.ties += 1;
  }

  // ***
  localStorage.setItem('score', JSON.stringify(score));

  updateScoreElement();

  document.querySelector('.js-result').innerHTML = result;

  document.querySelector('.js-moves').innerHTML = `      You
  <img src="images/${playerMove}-emoji.png" alt="Player Move Hand Emoji" class="move-icon">
  <img src="images/${computerMove}-emoji.png" alt="Computer Move Hand Emoji" class="move-icon">
  Computer`;
}

// ***
function pickComputerMove() {
  randomNumber = Math.random();

  if (randomNumber >= 0 && randomNumber < 1 / 3) {
    computerMove = 'rock';
  } else if (randomNumber >= 1 / 3 && randomNumber < 2 / 3) {
    computerMove = 'paper';
  } else if (randomNumber >= 2 / 3 && randomNumber < 1) {
    computerMove = 'scissors';
  }
}

function updateScoreElement() {
  document.querySelector('.js-score')
    .innerHTML = `Wins: ${score.wins}, Losses: ${score.losses}, Ties: ${score.ties} <br> <br> Rounds Played: ${score.wins + score.ties + score.losses}`;
}

updateScoreElement();

function rules() {
  document.getElementById('game').hidden = true;
  document.getElementById('rules').hidden = false;
}

function game() {
  document.getElementById('rules').hidden = true;
  document.getElementById('game').hidden = false;
}

let themeColor = null;

function applyTheme(color) {
  if (color) themeColor = color;
  const bg = themeColor || getComputedStyle(document.body).backgroundColor;
  const probe = document.createElement('div');
  probe.style.color = bg;
  document.body.appendChild(probe);
  const m = getComputedStyle(probe).color.match(/\d+/g);
  probe.remove();
  if (!m) return false;
  
  const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const [r, g, b] = m.map(Number);
  const bgL = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

  const vsWhite = 1.05 / (bgL + 0.05);
  const vsBlack = (bgL + 0.05) / 0.05;
  const useBlack = vsBlack > vsWhite;
  const best = Math.max(vsWhite, vsBlack);

  const root = document.documentElement;
  if (themeColor) root.style.setProperty('--bg-color', themeColor);
  root.style.setProperty('--text-color', useBlack ? '#000000' : '#ffffff');
  root.style.setProperty('--text-outline', useBlack ? '#ffffff' : '#000000');
  root.style.setProperty('--text-outline-width', best < 7 ? '0.08em' : '0');
  return true;
}

function resetTheme() {
  themeColor = null;
  ['--bg-color', '--text-color', '--text-outline', '--text-outline-width'].forEach(p => document.documentElement.style.removeProperty(p));
}

const themeSelect = document.querySelector('.select');
let lastTheme = themeSelect.selectedOptions[0] || document.getElementById('originalThemeOption');

themeSelect.addEventListener('change', () => {
  const chosen = themeSelect.selectedOptions[0];
  if (chosen.id !== 'customThemeOption') lastTheme = chosen;
});

function customTheme() {
  const prevSelected = lastTheme;

  document.getElementById('customThemeRow').hidden = false;
  document.getElementById('customThemeRgb1').focus();
  document.getElementById('customThemeOption').selected = true;

  function closeOnOutsideClick(e) {
    if (e.target.closest('.customTheme')) return;

    document.removeEventListener('mousedown', closeOnOutsideClick);
    document.getElementById('customThemeRow').hidden = true;
    prevSelected.selected = true;
  }

  document.addEventListener('mousedown', closeOnOutsideClick);
}

function setCustomTheme() {
  const rgb1 = document.getElementById('customThemeRgb1').value;
  const rgb2 = document.getElementById('customThemeRgb2').value;
  const rgb3 = document.getElementById('customThemeRgb3').value;
  applyTheme(`rgb(${Number(rgb1) || 0}, ${Number(rgb2) || 0}, ${Number(rgb3) || 0})`);
}

document.querySelectorAll('.customTheme').forEach(() => {
  addEventListener('paste', (event) => {
    const pastedText = (event.clipboardData || window.clipboardData).getData('text');
    
    const numbers = pastedText.match(/\d+/g);

    if (numbers && numbers.length >= 3) {
      event.preventDefault();
      
      document.getElementById('customThemeRgb1').value = Math.min(255, Number(numbers[0]));
      document.getElementById('customThemeRgb2').value = Math.min(255, Number(numbers[1]));
      document.getElementById('customThemeRgb3').value = Math.min(255, Number(numbers[2]));
      
      document.getElementById('customThemeRgb3').focus();
    }
  });
});

let lastValid = null;
addEventListener('click', e => {
  const option = e.target.closest ? e.target.closest('option') : null;
  if (!option || !option.hasAttribute('data-valid')) return;

  lastValid = option;
  if (option.value === 'none') resetTheme();
  else applyTheme(option.value);
});

document.querySelectorAll('input[type="number"]').forEach(input => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '');
    
    if (Number(input.value) > 255) {
      input.value = 255;
    }
  });
});

document.querySelector('.select').hidden = false;
document.querySelector('.select-temp').hidden = true;

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js');
  });
}
