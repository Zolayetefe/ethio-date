async function loadEthioDate() {
  const candidates = ['../dist/index.js', './dist/index.js'];
  let lastErr;
  for (const path of candidates) {
    try {
      return await import(path);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

const el = (id) => document.getElementById(id);

function showError(target, err) {
  target.textContent = err instanceof Error ? err.message : String(err);
  target.classList.remove('hidden');
}

function hideError(target) {
  target.textContent = '';
  target.classList.add('hidden');
}

async function init() {
  let api;
  try {
    api = await loadEthioDate();
  } catch (err) {
    showError(
      el('load-error'),
      `Could not load ethio-date ESM build (../dist/index.js). Run "npm run build" and serve from the repository root. (${err instanceof Error ? err.message : String(err)})`
    );
    return;
  }

  const {
    toEthiopian,
    toGregorian,
    nowEthiopian,
    nowGregorian,
    formatEthiopian,
    formatGregorianText,
    getEthiopianMonthName,
    getEthiopianWeekdayName,
    getEthiopianDaysInMonth,
    isEthiopianLeapYear,
    toGeezNumerals,
    ETHIOPIAN_LOCALES,
    formatDate,
    parseEthiopian,
    toGregorianISO,
    addDays,
    addMonths,
    diffDays,
    getMonthInfo,
  } = api;

  const tzSelect = el('timezone-select');
  const localeSelect = el('locale-select');
  const styleSelect = el('style-select');
  const geezToggle = el('geez-toggle');
  const localeNote = el('locale-note');

  const gregPicker = el('greg-picker');
  const gregYear = el('greg-year');
  const gregMonth = el('greg-month');
  const gregDay = el('greg-day');

  const ethYear = el('eth-year');
  const ethMonth = el('eth-month');
  const ethDay = el('eth-day');

  const arithDays = el('arith-days');
  const arithMonths = el('arith-months');
  const parseInput = el('parse-input');

  function getOptions() {
    const rawTz = tzSelect.value;
    const timeZone =
      rawTz === 'local'
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
        : rawTz;

    return {
      timeZone,
      lang: localeSelect.value,
      style: styleSelect.value,
      geez: geezToggle.checked,
    };
  }

  function populateEthiopianMonths(lang) {
    const selected = Number(ethMonth.value) || 2;
    ethMonth.innerHTML = '';
    for (let m = 1; m <= 13; m++) {
      const opt = document.createElement('option');
      opt.value = String(m);
      opt.textContent = `${m} — ${getEthiopianMonthName(m, { lang })}`;
      if (m === selected) opt.selected = true;
      ethMonth.appendChild(opt);
    }
  }

  function renderLocaleNote(lang) {
    const info = ETHIOPIAN_LOCALES[lang];
    if (info && !info.complete && info.notes) {
      localeNote.textContent = `${info.name} note: ${info.notes}`;
      localeNote.classList.remove('hidden');
    } else {
      localeNote.textContent = '';
      localeNote.classList.add('hidden');
    }
  }

  function renderToday() {
    const { timeZone, lang, style, geez } = getOptions();
    const eth = nowEthiopian({ timeZone });
    const greg = nowGregorian({ timeZone });

    el('today-primary').textContent = formatEthiopian(eth, { lang, style, geez });
    el('today-secondary').textContent =
      `ISO: ${formatDate(eth)} | Ge'ez: ${toGeezNumerals(eth.day)} ${getEthiopianMonthName(eth.month, { lang })} ${toGeezNumerals(eth.year)}`;
    el('today-gregorian').textContent =
      `Gregorian (${timeZone}): ${formatGregorianText(greg)} (${formatDate(greg)})`;
  }

  function renderGregorianToEthiopian() {
    const { lang, style, geez } = getOptions();
    const y = Number(gregYear.value);
    const m = Number(gregMonth.value);
    const d = Number(gregDay.value);
    const errorEl = el('g2e-error');
    const outputEl = el('g2e-output');

    try {
      const eth = toEthiopian(y, m, d);
      hideError(errorEl);
      outputEl.classList.remove('hidden');
      el('g2e-formatted').textContent = formatEthiopian(eth, { lang, style, geez });
      el('g2e-object').textContent = JSON.stringify(eth);
      el('g2e-geez').textContent = `${toGeezNumerals(eth.year)} / ${toGeezNumerals(eth.day)}`;
      el('g2e-weekday').textContent = getEthiopianWeekdayName(eth, { lang });
      el('g2e-leap').textContent = isEthiopianLeapYear(eth.year)
        ? 'Yes (6 Pagume days)'
        : 'No (5 Pagume days)';
    } catch (err) {
      outputEl.classList.add('hidden');
      showError(errorEl, err);
    }
  }

  function renderEthiopianToGregorian() {
    const { lang } = getOptions();
    const y = Number(ethYear.value);
    const m = Number(ethMonth.value);
    const d = Number(ethDay.value);
    const errorEl = el('e2g-error');
    const outputEl = el('e2g-output');

    try {
      const greg = toGregorian(y, m, d);
      hideError(errorEl);
      outputEl.classList.remove('hidden');
      el('e2g-formatted').textContent = formatGregorianText(greg);
      el('e2g-object').textContent = JSON.stringify(greg);
      el('e2g-iso').textContent = formatDate(greg);
      el('e2g-weekday').textContent = getEthiopianWeekdayName(y, m, d, { lang });
      el('e2g-pagume').textContent = `${getEthiopianDaysInMonth(y, 13)} days`;
    } catch (err) {
      outputEl.classList.add('hidden');
      showError(errorEl, err);
    }
  }

  function renderCodePreview() {
    const { timeZone, lang, style, geez } = getOptions();
    const gy = Number(gregYear.value);
    const gm = Number(gregMonth.value);
    const gd = Number(gregDay.value);
    const ey = Number(ethYear.value);
    const em = Number(ethMonth.value);
    const ed = Number(ethDay.value);

    el('code-preview').textContent = [
      "import { toEthiopian, toGregorian, nowEthiopian, formatEthiopian } from 'ethio-date';",
      '',
      `const today = nowEthiopian({ timeZone: '${timeZone}' });`,
      `const eth = toEthiopian(${gy}, ${gm}, ${gd});`,
      `const formatted = formatEthiopian(eth, { lang: '${lang}', style: '${style}', geez: ${geez} });`,
      `const greg = toGregorian(${ey}, ${em}, ${ed});`,
    ].join('\n');
  }

  function renderV12Utilities() {
    const { timeZone, lang } = getOptions();
    const errorEl = el('v12-error');
    const outputEl = el('v12-output');
    const y = Number(ethYear.value);
    const m = Number(ethMonth.value);
    const d = Number(ethDay.value);
    const dayOffset = Number(arithDays.value);
    const monthOffset = Number(arithMonths.value);
    const ethOpts = { calendar: 'ethiopian' };

    try {
      const base = { year: y, month: m, day: d };
      const plusDays = addDays(base, dayOffset, ethOpts);
      const plusMonths = addMonths(base, monthOffset, ethOpts);
      const todayEth = nowEthiopian({ timeZone });
      const delta = diffDays(todayEth, base, ethOpts);
      const info = getMonthInfo(y, m, ethOpts);
      const parsed = parseEthiopian(parseInput.value, 'DD/MM/YYYY');

      hideError(errorEl);
      outputEl.classList.remove('hidden');
      el('v12-add-days').textContent = formatEthiopian(plusDays, { lang });
      el('v12-add-months').textContent = formatEthiopian(plusMonths, { lang });
      el('v12-diff-days').textContent = `${delta} day(s)`;
      el('v12-month-info').textContent =
        `${info.daysInMonth} days (${getEthiopianWeekdayName(info.firstWeekday, { lang })} – ${getEthiopianWeekdayName(info.lastWeekday, { lang })})`;
      el('v12-parsed').textContent = formatEthiopian(parsed, { lang });
      el('v12-greg-iso').textContent = toGregorianISO(base);
    } catch (err) {
      outputEl.classList.add('hidden');
      showError(errorEl, err);
    }
  }

  function renderAll() {
    const { lang } = getOptions();
    populateEthiopianMonths(lang);
    renderLocaleNote(lang);
    renderToday();
    renderGregorianToEthiopian();
    renderEthiopianToGregorian();
    renderV12Utilities();
    renderCodePreview();
  }

  gregPicker.addEventListener('input', () => {
    const parts = gregPicker.value.split('-');
    if (parts.length === 3) {
      gregYear.value = String(Number(parts[0]));
      gregMonth.value = String(Number(parts[1]));
      gregDay.value = String(Number(parts[2]));
      renderGregorianToEthiopian();
      renderCodePreview();
    }
  });

  for (const input of [gregYear, gregMonth, gregDay]) {
    input.addEventListener('input', () => {
      renderGregorianToEthiopian();
      renderCodePreview();
    });
  }

  for (const input of [ethYear, ethMonth, ethDay]) {
    input.addEventListener('input', () => {
      renderEthiopianToGregorian();
      renderV12Utilities();
      renderCodePreview();
    });
    input.addEventListener('change', () => {
      renderEthiopianToGregorian();
      renderV12Utilities();
      renderCodePreview();
    });
  }

  for (const input of [arithDays, arithMonths, parseInput]) {
    input.addEventListener('input', renderV12Utilities);
  }

  for (const control of [tzSelect, localeSelect, styleSelect, geezToggle]) {
    control.addEventListener('change', renderAll);
  }

  el('btn-sync-today').addEventListener('click', () => {
    const { timeZone } = getOptions();
    const todayEth = nowEthiopian({ timeZone });
    const todayGreg = nowGregorian({ timeZone });

    ethYear.value = String(todayEth.year);
    ethMonth.value = String(todayEth.month);
    ethDay.value = String(todayEth.day);

    gregYear.value = String(todayGreg.year);
    gregMonth.value = String(todayGreg.month);
    gregDay.value = String(todayGreg.day);
    gregPicker.value = formatDate(todayGreg);

    renderAll();
  });

  el('btn-pagume-leap').addEventListener('click', () => {
    ethYear.value = '2015';
    ethMonth.value = '13';
    ethDay.value = '6';
    renderEthiopianToGregorian();
    renderCodePreview();
  });

  el('btn-pagume-invalid').addEventListener('click', () => {
    ethYear.value = '2016';
    ethMonth.value = '13';
    ethDay.value = '6';
    renderEthiopianToGregorian();
    renderCodePreview();
  });

  ethMonth.value = '2';
  renderAll();
}

init();
