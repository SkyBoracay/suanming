(function () {
  const $ = (sel) => document.querySelector(sel);
  const navToggle = $('#navToggle');
  const navList = $('#navList');
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  if (navToggle && navList) {
    navToggle.addEventListener('click', () => {
      const isOpen = navList.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // FX calculator mock
  const sendAmountInput = $('#sendAmount');
  const fromCurrencySelect = $('#fromCurrency');
  const toCurrencySelect = $('#toCurrency');
  const receiveAmountInput = $('#receiveAmount');
  const rateText = $('#rateText');
  const feeText = $('#feeText');
  const totalText = $('#totalText');
  const fxForm = $('#fxForm');
  const tabs = document.querySelectorAll('.calc-tabs .tab');

  const mockMidRates = {
    USD: { EUR: 0.92, GBP: 0.78, CNY: 7.10, USD: 1 },
    EUR: { USD: 1.09, GBP: 0.85, CNY: 7.70, EUR: 1 },
    GBP: { USD: 1.28, EUR: 1.18, CNY: 9.15, GBP: 1 },
    CNY: { USD: 0.14, EUR: 0.13, GBP: 0.11, CNY: 1 }
  };

  function calculateFee(amountMinor) {
    // fees: fixed 0.50 + 0.45% variable; min total 0.99; all in source currency units
    const fixed = 0.5;
    const variable = amountMinor * 0.0045;
    const total = Math.max(0.99, fixed + variable);
    return roundToCents(total);
  }

  function getRate(from, to) {
    return mockMidRates[from]?.[to] ?? 1;
  }

  function roundToCents(v) {
    return Math.round(v * 100) / 100;
  }

  function formatAmount(v, currency) {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(v);
    } catch {
      return `${v.toFixed(2)} ${currency}`;
    }
  }

  function updateQuote() {
    const from = fromCurrencySelect.value;
    const to = toCurrencySelect.value;
    const amount = Number(sendAmountInput.value || '0');
    const rate = getRate(from, to);
    if (!amount || rate <= 0) {
      rateText.textContent = '—';
      feeText.textContent = '—';
      totalText.textContent = '—';
      receiveAmountInput.value = '';
      return;
    }

    const fee = calculateFee(amount);
    const amountAfterFee = Math.max(0, amount - fee);
    const receive = amountAfterFee * rate;

    rateText.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
    feeText.textContent = formatAmount(fee, from);
    totalText.textContent = formatAmount(receive, to);
    receiveAmountInput.value = receive.toFixed(2);
  }

  [sendAmountInput, fromCurrencySelect, toCurrencySelect].forEach((el) => {
    if (el) el.addEventListener('input', updateQuote);
    if (el) el.addEventListener('change', updateQuote);
  });

  if (fxForm) {
    fxForm.addEventListener('submit', (e) => {
      e.preventDefault();
      updateQuote();
      alert('此为演示站点，未连接真实支付。');
    });
  }

  if (tabs && tabs.length) {
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        tabs.forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
      });
    });
  }

  // seed defaults
  if (sendAmountInput) sendAmountInput.value = '1000';
  updateQuote();
})();

