const validPasswords = ['baccarat2025', 'ai_predictor', 'lucky_bet888', 'win_bacc_123', 'pro_gambler99'];
const expiryDate = new Date('2025-09-10T23:59:59');

let historyArr = [];
const transitions = {
  B: { B: 0, P: 0, T: 0 },
  P: { B: 0, P: 0, T: 0 },
  T: { B: 0, P: 0, T: 0 }
};

function checkExpiry() {
  const now = new Date();
  if (now > expiryDate) {
    document.getElementById('expired-overlay').style.display = 'flex';
    document.getElementById('login-overlay').style.display = 'none';
    document.querySelector('.app-container').style.display = 'none';
    return true;
  }
  return false;
}

function handleLogin() {
  const password = document.getElementById('password-input').value;
  const errorDiv = document.getElementById('login-error');
  if (validPasswords.includes(password)) {
    document.getElementById('login-overlay').style.display = 'none';
    document.querySelector('.app-container').style.display = 'flex';
  } else {
    errorDiv.textContent = '密碼錯誤，請重試！';
  }
}

function detectPatterns() {
  if (historyArr.length < 2) return { single: false, double: false, oneTwo: false, dragon: false };
  const pat = { single: false, double: false, oneTwo: false, dragon: false };
  const len = historyArr.length;

  if (len >= 4) {
    pat.single = historyArr.slice(-4).every((v, i) => v === (i % 2 === 0 ? 'B' : 'P'));
  }

  if (len >= 4) {
    const pairs = [];
    for (let i = 0; i < len - 1; i += 2) {
      pairs.push(historyArr.slice(i, i + 2).join(''));
    }
    pat.double = pairs.length >= 2 && pairs.every(p => p === 'BB' || p === 'PP');
  }

  if (len >= 6) {
    const seq = historyArr.slice(-6).join('');
    pat.oneTwo = seq === 'BPPBPP' || seq === 'PBBPBB';
  }

  if (len >= 4) {
    pat.dragon = historyArr.slice(-4).every(v => v === historyArr[len - 1]);
  }

  return pat;
}

function updateHistory() {
  document.getElementById('history').textContent = historyArr.join(' ') || '—';
}

function updateProbabilities() {
  const last = historyArr[historyArr.length - 1];
  const cnt = transitions[last] || { B: 0, P: 0, T: 0 };
  const sum = cnt.B + cnt.P + cnt.T;
  const probs = {
    B: sum ? (cnt.B / sum * 100).toFixed(1) : '33.3',
    P: sum ? (cnt.P / sum * 100).toFixed(1) : '33.3',
    T: sum ? (cnt.T / sum * 100).toFixed(1) : '33.3'
  };
  document.getElementById('prob-B').textContent = probs.B;
  document.getElementById('prob-P').textContent = probs.P;
  document.getElementById('prob-T').textContent = probs.T;
}

function updatePatterns() {
  const pat = detectPatterns();
  document.getElementById('pattern-single').textContent = pat.single ? '是' : '否';
  document.getElementById('pattern-double').textContent = pat.double ? '是' : '否';
  document.getElementById('pattern-one-two').textContent = pat.oneTwo ? '是' : '否';
  document.getElementById('pattern-dragon').textContent = pat.dragon ? '是' : '否';
}

function renderBigRoad() {
  const canvas = document.getElementById('canvas-bigRoad');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cellSize = 20;
  const gridWidth = Math.floor(canvas.width / cellSize);
  const gridHeight = Math.floor(canvas.height / cellSize);

  let col = 0, row = 0;
  let lastResult = null;

  historyArr.forEach((result, i) => {
    if (i > 0 && result !== lastResult && result !== 'T') {
      col++;
      row = 0;
    }
    if (col >= gridWidth) {
      col = 0;
      row++;
    }
    if (row >= gridHeight) return;

    if (result !== 'T') {
      ctx.beginPath();
      ctx.arc(col * cellSize + cellSize / 2, row * cellSize + cellSize / 2, cellSize / 2 - 2, 0, Math.PI * 2);
      ctx.fillStyle = result === 'B' ? '#ff5252' : '#2196f3';
      ctx.fill();
      ctx.strokeStyle = '#e0e1dd';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#4caf50';
      ctx.fillText('T', col * cellSize + cellSize / 2 - 5, row * cellSize + cellSize / 2 + 5);
    }

    lastResult = result;
    if (result !== 'T') row++;
  });

  return getBigRoadGrid();
}

function getBigRoadGrid() {
  const cellSize = 20;
  const gridWidth = 27;
  const gridHeight = 10;
  const grid = Array(gridHeight).fill().map(() => Array(gridWidth).fill(null));

  let col = 0, row = 0;
  let lastResult = null;

  historyArr.forEach((result, i) => {
    if (i > 0 && result !== lastResult && result !== 'T') {
      col++;
      row = 0;
    }
    if (col >= gridWidth) {
      col = 0;
      row++;
    }
    if (row >= gridHeight) return;

    if (result !== 'T') {
      grid[row][col] = result;
    }
    lastResult = result;
    if (result !== 'T') row++;
  });

  return grid;
}

function renderDerivedRoad(canvasId, offset, color) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cellSize = 10;
  const gridWidth = Math.floor(canvas.width / cellSize);
  const gridHeight = Math.floor(canvas.height / cellSize);

  const bigRoad = getBigRoadGrid();
  const derived = [];

  for (let col = 2; col < bigRoad[0].length; col++) {
    for (let row = 0; row < bigRoad.length; row++) {
      if (bigRoad[row][col] === null) continue;
      if (col < offset) continue;

      const c1 = bigRoad[row][col - offset];
      const c2 = bigRoad[row][col - offset + 1];
      const c3 = bigRoad[row + 1] && bigRoad[row + 1][col - offset] ? bigRoad[row + 1][col - offset] : null;

      let result = null;
      if (c1 && c2 && c1 === c2) {
        result = 'B';
      } else if (c1 && c3 && c1 === c3) {
        result = 'P';
      } else if (c1 && c2 && c3 && c1 !== c2 && c2 !== c3) {
        result = 'P';
      }

      if (result) derived.push({ col: col - offset, row, result });
    }
  }

  let col = 0, row = 0;
  let lastResult = null;

  derived.forEach(({ result }, i) => {
    if (i > 0 && result !== lastResult) {
      col++;
      row = 0;
    }
    if (col >= gridWidth) {
      col = 0;
      row++;
    }
    if (row >= gridHeight) return;

    ctx.beginPath();
    ctx.arc(col * cellSize + cellSize / 2, row * cellSize + cellSize / 2, cellSize / 2 - 2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#e0e1dd';
    ctx.stroke();

    lastResult = result;
    row++;
  });
}

function renderSuggestion() {
  const dispB = parseFloat(document.getElementById('prob-B').textContent);
  const dispP = parseFloat(document.getElementById('prob-P').textContent);

  if (dispB === dispP) {
    document.getElementById('suggestion').textContent = '保持觀察';
    return;
  }

  if (!historyArr.length) {
    document.getElementById('suggestion').textContent = '—';
    return;
  }

  const pat = detectPatterns();
  const last = historyArr[historyArr.length - 1];
  const op = last === 'B' ? 'P' : last === 'P' ? 'B' : 'T';
  let patternSuggest = null;
  if (pat.single) patternSuggest = op;
  else if (pat.double) patternSuggest = last;
  else if (pat.oneTwo) {
    const lens = []; let c = 1;
    for (let i = 1; i < historyArr.length; i++) {
      if (historyArr[i] === historyArr[i - 1]) c++;
      else { lens.push(c); c = 1; }
    }
    if (historyArr.length) lens.push(c);
    patternSuggest = lens[lens.length - 1] === 1 ? last : op;
  }
  else if (pat.dragon) patternSuggest = last;

  const cnt = transitions[last];
  const sum = cnt.B + cnt.P + cnt.T;
  const markovProbs = {
    B: sum ? cnt.B / sum : 1/3,
    P: sum ? cnt.P / sum : 1/3,
    T: sum ? cnt.T / sum : 1/3
  };

  const weights = { pattern: 0.5, markov: 0.5 };
  const score = {};
  ['B', 'P', 'T'].forEach(s => {
    const patScore = patternSuggest === s ? 1 : 0;
    score[s] = weights.pattern * patScore + weights.markov * markovProbs[s];
  });
  const sug = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];

  document.getElementById('suggestion').textContent =
    sug === 'B' ? '下注莊家' : sug === 'P' ? '下注閒家' : '下注和局';
}

function addResult(result) {
  if (historyArr.length > 0) {
    const last = historyArr[historyArr.length - 1];
    transitions[last][result]++;
  }
  historyArr.push(result);
  updateHistory();
  updateProbabilities();
  updatePatterns();
  renderBigRoad();
  renderDerivedRoad('canvas-bigEye', 1, '#ff5252');
  renderDerivedRoad('canvas-smallRoad', 2, '#2196f3');
  renderDerivedRoad('canvas-cockroach', 3, '#4caf50');
  renderSuggestion();
}

function undo() {
  if (historyArr.length > 0) {
    const last = historyArr.pop();
    if (historyArr.length > 0) {
      const prev = historyArr[historyArr.length - 1];
      transitions[prev][last]--;
    }
    updateHistory();
    updateProbabilities();
    updatePatterns();
    renderBigRoad();
    renderDerivedRoad('canvas-bigEye', 1, '#ff5252');
    renderDerivedRoad('canvas-smallRoad', 2, '#2196f3');
    renderDerivedRoad('canvas-cockroach', 3, '#4caf50');
    renderSuggestion();
  }
}

function reset() {
  historyArr = [];
  Object.keys(transitions).forEach(k => {
    transitions[k].B = 0;
    transitions[k].P = 0;
    transitions[k].T = 0;
  });
  updateHistory();
  updateProbabilities();
  updatePatterns();
  renderBigRoad();
  renderDerivedRoad('canvas-bigEye', 1, '#ff5252');
  renderDerivedRoad('canvas-smallRoad', 2, '#2196f3');
  renderDerivedRoad('canvas-cockroach', 3, '#4caf50');
  renderSuggestion();
}

document.getElementById('btn-login').addEventListener('click', handleLogin);
document.getElementById('btn-B').addEventListener('click', () => addResult('B'));
document.getElementById('btn-P').addEventListener('click', () => addResult('P'));
document.getElementById('btn-T').addEventListener('click', () => addResult('T'));
document.getElementById('btn-undo').addEventListener('click', undo);
document.getElementById('btn-reset').addEventListener('click', reset);

document.addEventListener('DOMContentLoaded', () => {
  if (!checkExpiry()) {
    document.getElementById('login-overlay').style.display = 'flex';
    document.querySelector('.app-container').style.display = 'none';
  }
});