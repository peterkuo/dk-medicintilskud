import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getCopenhagenTodayIso,
  isLawReviewDue,
  computePeriodEndDate,
  DEFAULT_STATE,
  fmtDkkOere,
  formatOereForInput,
  parseDkkOereStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeDkMedicintilskud
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, static traceRuleVal = —, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="da"[^>]*\bdata-region="DK"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes for strict CSP');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual da + en dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['da', 'en']);
  const daKeys = Object.keys(messages.da).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(enKeys, daKeys);
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of daKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
  }
  assert.equal(matchLanguage('da-DK'), 'da');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['sv-SE']), 'da');
});

test('All 32 independent-hand-calculation Oracles match BOTH computeDkMedicintilskud AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 30, 'Must have 30+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeDkMedicintilskud(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeDkMedicintilskud failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('Dual-layer contradiction rejection in BOTH calc.js AND native descriptor engine', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const contradictions = [
    { name: 'retailPrice < tilskudspris', patch: { tilskudsprisDkk: '500.00', retailPriceDkk: '499.99' }, errField: 'retailPriceDkk' },
    { name: 'purchaseDate < periodStartDate', patch: { periodStartDate: '2026-03-01', purchaseDate: '2026-02-28' }, errField: 'purchaseDate' },
    { name: 'CTR period expired (>= 1 year)', patch: { periodStartDate: '2025-06-01', purchaseDate: '2026-06-01' }, errField: 'purchaseDate' },
    { name: 'purchaseDate in 2027', patch: { periodStartDate: '2026-06-01', purchaseDate: '2027-01-01' }, errField: 'purchaseDate' },
    { name: 'purchaseDate in 2025', patch: { periodStartDate: '2025-06-01', purchaseDate: '2025-12-31' }, errField: 'purchaseDate' }
  ];

  for (const c of contradictions) {
    const r = computeDkMedicintilskud(c.patch, { evaluationDate: '2026-06-15' });
    assert.equal(r.ok, false, `calc.js must reject: ${c.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, c.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.patch }, { evaluationDate: '2026-06-15' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${c.name}`);
  }

  // Out-of-window 2027-01-01 retracts immediately
  const oow = computeDkMedicintilskud({}, { evaluationDate: '2027-01-01' });
  assert.equal(oow.ok, false);
  assert.equal(oow.actionsAllowed, false);

  // Conflicting Dkk + Oere rejected
  assert.equal(computeDkMedicintilskud({ tilskudsprisDkk: '100.00', tilskudsprisOere: 10000 }, { evaluationDate: '2026-06-15' }).ok, false);

  // Unknown key, Symbol key, non-enumerable key rejected
  assert.equal(computeDkMedicintilskud({ unknownField: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeDkMedicintilskud({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'ageGroupAtStart', { value: 'adult', enumerable: false });
  assert.equal(computeDkMedicintilskud(nonEnum, { evaluationDate: '2026-06-15' }).ok, false);
});

test('Scenario hash round-trip, invalid hash rejection, formatters, rolling period & directory names', () => {
  const hash = encodeScenarioHash(DEFAULT_STATE);
  const parsed = parseScenarioHash(hash);
  assert.deepEqual(parsed, DEFAULT_STATE);
  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#tp=500.00&rp=400.00').status, 'invalid');

  assert.equal(computePeriodEndDate('2026-01-10'), '2027-01-09');
  assert.equal(computePeriodEndDate('2025-06-01'), '2026-05-31');
  assert.equal(computePeriodEndDate('2024-02-29'), '2025-02-27');

  assert.equal(fmtDkkOere(67000, 'da'), '670,00 kr.');
  assert.equal(fmtDkkOere(67000, 'en'), 'DKK 670.00');
  assert.equal(formatOereForInput(484990), '4849.90');
  assert.equal(parseDkkOereStrict('22596.00').oere, 2259600);
  // P2-01: Danish decimal comma accepted; ambiguous thousands separators rejected
  assert.equal(parseDkkOereStrict('33,50').oere, 3350);
  assert.equal(parseDkkOereStrict('33,5').oere, 3350);
  assert.equal(parseDkkOereStrict('22,596.00').ok, false);
  assert.equal(parseDkkOereStrict('22,596').ok, false);
  assert.equal(parseDkkOereStrict('1.000,50').ok, false);

  assert.equal(typeof getCopenhagenTodayIso(new Date('2026-06-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-06-15T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-01-01T12:00:00Z')), true);

  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { tilskudsprisDkk: 'abc' }, { evaluationDate: '2026-06-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

// Helper: boot app.js in an isolated in-memory DOM + controllable localStorage + controllable clock
function bootAppInMemory({ storageMap = new Map(), hooks = {}, nowIso = '2026-06-15T12:00:00Z' } = {}) {
  const elements = new Map();
  const initiallyHidden = new Set(['storageBanner', 'lawReview', 'errorBanner', 'validationMsg', 'policyNotice', 'undoBtn']);
  const makeEl = id => {
    const listeners = {};
    const attrs = {};
    const classes = new Set();
    return {
      id,
      value: '',
      textContent: '',
      hidden: initiallyHidden.has(id),
      disabled: false,
      dataset: {},
      style: {},
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, f) => (f === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (f ? classes.add(c) : classes.delete(c))),
        contains: c => classes.has(c)
      },
      setAttribute: (k, v) => { attrs[k] = String(v); },
      getAttribute: k => attrs[k] ?? null,
      addEventListener: (ev, fn) => { (listeners[ev] ||= []).push(fn); },
      dispatch: (ev, payload = {}) => { for (const fn of listeners[ev] || []) fn({ target: elements.get(id), ...payload }); }
    };
  };
  const ids = [
    'ageGroupAtStartIn', 'periodStartDateIn', 'purchaseDateIn', 'priorCtrBalanceIn', 'tilskudsprisIn', 'retailPriceIn',
    'heroTotalOut', 'heroSubOut', 'statusPill', 'barOopFill', 'barSubsidyFill', 'barNewCtrFill', 'barRemainFill',
    'barOopVal', 'barSubsidyVal', 'barNewCtrVal', 'barRemainVal', 'subsidyOut', 'subsidySub', 'newCtrOut', 'newCtrSub',
    'brandDiffOut', 'brandDiffSub', 'remainOut', 'remainSub', 'rowPeriodOut', 'rowOopBeforeOut', 'rowOopAfterOut',
    'rowNextRateOut', 'rowHenstandOut', 'traceRuleVal', 'validationMsg', 'policyNotice', 'lawReview',
    'storageBanner', 'storageBannerText', 'recoverStorageBtn', 'errorBanner', 'errorReset',
    'copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn', 'shareIncludeScenarioBtn', 'share',
    'presetMidBtn', 'presetBrandBtn', 'presetCapBtn', 'presetChildBtn', 'resetBtn', 'undoBtn', 'undoStepBtn', 'redoStepBtn',
    'langToggleBtn', 'help', 'helpDialog', 'closeHelpBtn', 'saveLocalBtn', 'clearSavedBtn', 'toast', 'toastText'
  ];
  for (const id of ids) elements.set(id, makeEl(id));

  let currentNowMs = Date.parse(nowIso);
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...args) {
      super(...(args.length === 0 ? [currentNowMs] : args));
    }
    static now() { return currentNowMs; }
  }

  const winListeners = {};
  const docListeners = {};
  const localStorage = {
    getItem(k) {
      if (hooks.getItem) return hooks.getItem(k, storageMap);
      return storageMap.has(k) ? storageMap.get(k) : null;
    },
    setItem(k, v) {
      if (hooks.setItem) return hooks.setItem(k, String(v), storageMap);
      storageMap.set(k, String(v));
    },
    removeItem(k) {
      if (hooks.removeItem) return hooks.removeItem(k, storageMap);
      storageMap.delete(k);
    }
  };

  const sandbox = {
    console,
    Date: FakeDate,
    Intl,
    URLSearchParams,
    Blob,
    crypto: globalThis.crypto,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => ({ unref() {} }),
    clearInterval: () => {},
    navigator: { languages: ['da-DK'], language: 'da-DK' },
    location: { hash: '', origin: 'https://example.test', pathname: '/', search: '' },
    history: { state: null, replaceState: () => {} },
    localStorage,
    document: {
      documentElement: { lang: 'da' },
      visibilityState: 'visible',
      getElementById: id => elements.get(id) || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: (ev, fn) => { (docListeners[ev] ||= []).push(fn); }
    },
    window: {
      addEventListener: (ev, fn) => { (winListeners[ev] ||= []).push(fn); },
      print: () => {}
    }
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    vm.runInContext(read(file), sandbox, { filename: file });
  }
  return {
    elements,
    storageMap,
    setNowIso: iso => { currentNowMs = Date.parse(iso); },
    fireWindow: (ev, payload = {}) => { for (const fn of winListeners[ev] || []) fn(payload); }
  };
}

test('P0-01: Full V2 save -> reload -> restore -> recompute preserves custom dates & øre amounts', () => {
  const storageMap = new Map();
  const app1 = bootAppInMemory({ storageMap });
  assert.equal(storageMap.size, 0, 'Default boot must write 0 localStorage keys');

  // Set custom cross-year dates and custom øre amounts
  app1.elements.get('periodStartDateIn').value = '2025-07-15';
  app1.elements.get('periodStartDateIn').dispatch('input');
  app1.elements.get('purchaseDateIn').value = '2026-04-20';
  app1.elements.get('purchaseDateIn').dispatch('input');
  app1.elements.get('priorCtrBalanceIn').value = '1234,56';
  app1.elements.get('priorCtrBalanceIn').dispatch('input');
  app1.elements.get('tilskudsprisIn').value = '500,00';
  app1.elements.get('tilskudsprisIn').dispatch('input');
  app1.elements.get('retailPriceIn').value = '650,00';
  app1.elements.get('retailPriceIn').dispatch('input');

  const expectedHero = app1.elements.get('heroTotalOut').textContent;
  assert.notEqual(expectedHero, '—');

  // Opt in to local storage
  app1.elements.get('saveLocalBtn').dispatch('click');
  assert.equal(storageMap.get('dk-medicintilskud.storageOptIn'), '1');
  assert.equal(storageMap.size, 4);

  // Reload from the exact same storageMap
  const app2 = bootAppInMemory({ storageMap });
  assert.equal(app2.elements.get('storageBanner').hidden, true, 'Reloaded valid V2 state must NOT trigger corrupt banner');
  assert.equal(app2.elements.get('periodStartDateIn').value, '2025-07-15');
  assert.equal(app2.elements.get('purchaseDateIn').value, '2026-04-20');
  assert.equal(app2.elements.get('priorCtrBalanceIn').value, '1234.56');
  assert.equal(app2.elements.get('tilskudsprisIn').value, '500.00');
  assert.equal(app2.elements.get('retailPriceIn').value, '650.00');
  assert.equal(app2.elements.get('heroTotalOut').textContent, expectedHero);
  assert.equal(app2.elements.get('copySummaryBtn').disabled, false);
});

test('P1-01, P1-02, P1-03, P2-02: Storage fault injection, rollback ownership, corrupt recovery & R266 midnight rollover', () => {
  // P1-01: Transient getItem(OPTIN_GEN_KEY) throw during Clear Saved retains ownership so retry clears all 4 keys
  const map1 = new Map();
  let failGenRead = false;
  const app1 = bootAppInMemory({
    storageMap: map1,
    hooks: {
      getItem: (k, m) => {
        if (failGenRead && k === 'dk-medicintilskud.storageOptInGen') throw new Error('transient-read-err');
        return m.has(k) ? m.get(k) : null;
      }
    }
  });
  app1.elements.get('saveLocalBtn').dispatch('click');
  assert.equal(map1.size, 4);

  failGenRead = true;
  app1.elements.get('clearSavedBtn').dispatch('click');
  assert.equal(map1.size, 4, 'Failed read must not delete or drop ownership');
  assert.equal(app1.elements.get('storageBanner').hidden, true, 'Transient read error must NOT enter conflict banner');

  failGenRead = false;
  app1.elements.get('clearSavedBtn').dispatch('click');
  assert.equal(map1.size, 0, 'Retrying Clear Saved after read recovers must delete all 4 keys');

  // P1-02 (a): Initial opt-in QuotaExceededError + removeItem() failure retains optInGen so Clear Saved can clean up leftover keys
  const map2 = new Map();
  let failRemove = true;
  const app2 = bootAppInMemory({
    storageMap: map2,
    hooks: {
      setItem: (k, v, m) => {
        if (k === 'dk-medicintilskud.state.v2') throw new Error('QuotaExceededError');
        m.set(k, v);
      },
      removeItem: (k, m) => {
        if (failRemove) throw new Error('remove-err');
        m.delete(k);
      }
    }
  });
  app2.elements.get('saveLocalBtn').dispatch('click');
  assert.ok(map2.has('dk-medicintilskud.storageOptInGen'), 'Leftover generation token remains when rollback removeItem fails');
  failRemove = false;
  app2.elements.get('clearSavedBtn').dispatch('click');
  assert.equal(map2.size, 0, 'Clear Saved must clean up leftover keys after failed rollback');

  // P1-02 (b) & P2-02: Corrupt recovery read failure must NOT dismiss corrupt banner; Clear Saved in corrupt state re-renders valid results
  const map3 = new Map([
    ['dk-medicintilskud.storageOptIn', '1'],
    ['dk-medicintilskud.storageOptInGen', 'gen-corrupt-1'],
    ['dk-medicintilskud.state.v2', '{corrupt']
  ]);
  let failCorruptRead = false;
  const app3 = bootAppInMemory({
    storageMap: map3,
    hooks: {
      getItem: (k, m) => {
        if (failCorruptRead && k === 'dk-medicintilskud.storageOptInGen') throw new Error('read-err');
        return m.has(k) ? m.get(k) : null;
      }
    }
  });
  assert.equal(app3.elements.get('storageBanner').hidden, false);
  assert.equal(app3.elements.get('heroTotalOut').textContent, '—');

  failCorruptRead = true;
  app3.elements.get('recoverStorageBtn').dispatch('click');
  assert.equal(app3.elements.get('storageBanner').hidden, false, 'Read failure must NOT dismiss corrupt banner');
  assert.equal(app3.elements.get('heroTotalOut').textContent, '—', 'Read failure must keep outputs retracted');

  failCorruptRead = false;
  app3.elements.get('clearSavedBtn').dispatch('click');
  assert.equal(map3.size, 0);
  assert.equal(app3.elements.get('storageBanner').hidden, true);
  assert.notEqual(app3.elements.get('heroTotalOut').textContent, '—', 'P2-02: Clear Saved in corrupt state must re-render live results');
  assert.equal(app3.elements.get('copySummaryBtn').disabled, false);

  // P1-03: Crossing Copenhagen midnight into 2027-01-01 while staying in foreground must abort initial opt-in with 0 writes & retract on beforeprint
  const map4 = new Map();
  const app4 = bootAppInMemory({ storageMap: map4, nowIso: '2026-12-31T22:59:00Z' });
  assert.notEqual(app4.elements.get('heroTotalOut').textContent, '—');
  // 2026-12-31T23:01:00Z is 2027-01-01 00:01 CET in Europe/Copenhagen!
  app4.setNowIso('2026-12-31T23:01:00Z');
  app4.elements.get('saveLocalBtn').dispatch('click');
  assert.equal(map4.size, 0, 'Initial opt-in after crossing into 2027 must write 0 keys');
  assert.equal(app4.elements.get('heroTotalOut').textContent, '—', 'Outputs must retract on 2027 rollover');
  app4.fireWindow('beforeprint');
  assert.equal(app4.elements.get('heroTotalOut').textContent, '—');
});
