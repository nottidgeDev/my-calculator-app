const resultEl = document.getElementById('result');
const expressionEl = document.getElementById('expression');

let currentValue = '0';
let previousValue = '';
let operator = null;
let shouldResetDisplay = false;
let justEvaluated = false;

function updateDisplay(value) {
  const len = value.length;
  resultEl.classList.remove('shrink', 'smaller');
  if (len > 12) resultEl.classList.add('smaller');
  else if (len > 8) resultEl.classList.add('shrink');
  resultEl.textContent = value;
}

function formatNumber(num) {
  const n = parseFloat(num);
  if (isNaN(n)) return 'Error';
  // Avoid floating point mess
  const str = parseFloat(n.toPrecision(12)).toString();
  return str;
}

function inputNumber(val) {
  if (justEvaluated && !operator) {
    currentValue = val;
    expressionEl.textContent = '';
    justEvaluated = false;
  } else if (shouldResetDisplay || currentValue === '0') {
    currentValue = val;
    shouldResetDisplay = false;
    justEvaluated = false;
  } else {
    if (currentValue.length >= 12) return;
    currentValue += val;
  }
  updateDisplay(currentValue);
}

function inputDecimal() {
  if (shouldResetDisplay) {
    currentValue = '0.';
    shouldResetDisplay = false;
    justEvaluated = false;
  } else if (!currentValue.includes('.')) {
    currentValue += '.';
  }
  updateDisplay(currentValue);
}

function inputOperator(op) {
  justEvaluated = false;

  if (operator && !shouldResetDisplay) {
    calculate();
  }

  previousValue = currentValue;
  operator = op;
  shouldResetDisplay = true;

  expressionEl.textContent = `${previousValue} ${op}`;

  // highlight active operator
  document.querySelectorAll('.btn-operator').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.value === op);
  });
}

function calculate() {
  if (!operator || !previousValue) return;

  const a = parseFloat(previousValue);
  const b = parseFloat(currentValue);
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '−': result = a - b; break;
    case '×': result = a * b; break;
    case '÷':
      if (b === 0) { resultEl.textContent = 'Error'; expressionEl.textContent = ''; reset(); return; }
      result = a / b; break;
    default: return;
  }

  expressionEl.textContent = `${previousValue} ${operator} ${currentValue} =`;
  currentValue = formatNumber(result);
  operator = null;
  previousValue = '';
  shouldResetDisplay = true;
  justEvaluated = true;

  document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
  updateDisplay(currentValue);
}

function reset() {
  currentValue = '0';
  previousValue = '';
  operator = null;
  shouldResetDisplay = false;
  justEvaluated = false;
  expressionEl.textContent = '';
  updateDisplay('0');
  document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
}

function toggleSign() {
  if (currentValue === '0') return;
  currentValue = currentValue.startsWith('-')
    ? currentValue.slice(1)
    : '-' + currentValue;
  updateDisplay(currentValue);
}

function percent() {
  currentValue = formatNumber(parseFloat(currentValue) / 100);
  updateDisplay(currentValue);
}

// Button clicks
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    const value = btn.dataset.value;

    switch (action) {
      case 'number': inputNumber(value); break;
      case 'decimal': inputDecimal(); break;
      case 'operator': inputOperator(value); break;
      case 'equals': calculate(); break;
      case 'clear': reset(); break;
      case 'sign': toggleSign(); break;
      case 'percent': percent(); break;
    }
  });
});

// Keyboard support
const keyMap = {
  '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
  '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
  '+': '+', '-': '−', '*': '×', '/': '÷',
  'Enter': '=', '=': '=', 'Backspace': 'back',
  '.': '.', ',': '.', 'Escape': 'AC', '%': '%'
};

document.addEventListener('keydown', e => {
  const mapped = keyMap[e.key];
  if (!mapped) return;
  e.preventDefault();

  // Flash effect
  let selector;
  if ('0123456789'.includes(mapped)) selector = `[data-value="${mapped}"]`;
  else if (['+', '−', '×', '÷'].includes(mapped)) selector = `[data-value="${mapped}"]`;
  else if (mapped === '=') selector = '.btn-equals';
  else if (mapped === 'AC') selector = '[data-action="clear"]';
  else if (mapped === '.') selector = '[data-action="decimal"]';
  else if (mapped === '%') selector = '[data-action="percent"]';

  if (selector) {
    const el = document.querySelector(selector);
    if (el) { el.classList.add('key-flash'); setTimeout(() => el.classList.remove('key-flash'), 100); }
  }

  if ('0123456789'.includes(mapped)) inputNumber(mapped);
  else if (['+', '−', '×', '÷'].includes(mapped)) inputOperator(mapped);
  else if (mapped === '=') calculate();
  else if (mapped === 'back') {
    if (currentValue.length > 1) currentValue = currentValue.slice(0, -1);
    else currentValue = '0';
    updateDisplay(currentValue);
  }
  else if (mapped === 'AC') reset();
  else if (mapped === '.') inputDecimal();
  else if (mapped === '%') percent();
});