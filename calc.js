'use strict';

// Single-source-of-truth adapter delegating all Denmark 2026 Medicintilskud / CTR
// (Sundhedsloven §§ 145–151, BEK nr. 370 af 02/04/2023) exact BigInt øre calculations
// to calculator-kit v1.1.0 + calc-descriptor.js.
const DkMedicintilskudCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const DK_2026 = DESCRIPTOR.params.dk2026;

const LAW_META = Object.freeze({
  region: 'DK',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getCopenhagenTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getCopenhagenTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Copenhagen',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  const iso = getCopenhagenTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const TIER1_ADULT_OERE = Number(DK_2026.tier1AdultOere); // 113500 (1,135.00 kr.)
const TIER2_OERE = Number(DK_2026.tier2Oere); // 191000 (1,910.00 kr.)
const TIER3_OERE = Number(DK_2026.tier3Oere); // 415500 (4,155.00 kr.)
const ADULT_CAP_CTR_OERE = Number(DK_2026.adultCapCtrOere); // 2259600 (22,596.00 kr.)
const CHILD_CAP_CTR_OERE = Number(DK_2026.childCapCtrOere); // 2765300 (27,653.00 kr.)
const ADULT_TIER_MAX_OOP_OERE = Number(DK_2026.adultTierMaxOopOere); // 484990 (4,849.90 kr.)
const CHILD_TIER_MAX_OOP_OERE = Number(DK_2026.childTierMaxOopOere); // 484995 (4,849.95 kr.)
const PUBLISHED_CAP_OERE = Number(DK_2026.publishedCapOere); // 485000 (4,850.00 kr.)
const MAX_DKK_OERE = Number(DK_2026.maxDkkOere); // 50000000 (500,000.00 kr.)

const VALID_AGE_GROUPS = Object.freeze(['adult', 'child']);

const DEFAULT_STATE = Object.freeze({
  ageGroupAtStart: 'adult',
  periodStartDate: '2026-01-10',
  purchaseDate: '2026-06-15',
  priorCtrBalanceOere: 100000,
  tilskudsprisOere: 150000,
  retailPriceOere: 150000
});

const SCENARIO_PRESETS = Object.freeze({
  adultMidTier: Object.freeze({ ...DEFAULT_STATE }),
  brandDiffExample: Object.freeze({
    ...DEFAULT_STATE,
    ageGroupAtStart: 'adult',
    periodStartDate: '2026-01-10',
    purchaseDate: '2026-06-15',
    priorCtrBalanceOere: 113500,
    tilskudsprisOere: 20000,
    retailPriceOere: 60000
  }),
  adultChronicCap: Object.freeze({
    ...DEFAULT_STATE,
    ageGroupAtStart: 'adult',
    periodStartDate: '2026-01-10',
    purchaseDate: '2026-09-20',
    priorCtrBalanceOere: 2000000,
    tilskudsprisOere: 500000,
    retailPriceOere: 500000
  }),
  childUnder18: Object.freeze({
    ...DEFAULT_STATE,
    ageGroupAtStart: 'child',
    periodStartDate: '2026-02-01',
    purchaseDate: '2026-06-15',
    priorCtrBalanceOere: 150000,
    tilskudsprisOere: 350000,
    retailPriceOere: 350000
  })
});

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'periodStartDate',
  'purchaseDate',
  'priorCtrBalanceDkk',
  'tilskudsprisDkk',
  'retailPriceDkk'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const MONEY_FIELDS = Object.freeze([
  { dkkKey: 'priorCtrBalanceDkk', oereKey: 'priorCtrBalanceOere', max: MAX_DKK_OERE },
  { dkkKey: 'tilskudsprisDkk', oereKey: 'tilskudsprisOere', max: MAX_DKK_OERE },
  { dkkKey: 'retailPriceDkk', oereKey: 'retailPriceOere', max: MAX_DKK_OERE }
]);

const COMPUTE_INPUT_KEY_SET = new Set([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  ...MONEY_FIELDS.map(f => f.dkkKey),
  'evaluationDate'
]);

function formatOereForInput(oere) {
  const n = typeof oere === 'bigint' ? Number(oere) : Number(oere);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  return `${whole}.${frac}`;
}

function fmtDkkOere(oere, lang = 'da') {
  const bi = typeof oere === 'bigint' ? oere : BigInt(Math.round(Number(oere || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const sep = lang === 'en' ? ',' : '.';
  const dec = lang === 'en' ? '.' : ',';
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const sign = neg ? '−' : '';
  return lang === 'en' ? `${sign}DKK ${grouped}${dec}${frac}` : `${sign}${grouped}${dec}${frac} kr.`;
}

function parseDkkOereStrict(raw, maxOere = MAX_DKK_OERE) {
  if (typeof raw !== 'string') return { ok: false, oere: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, oere: null, reason: 'empty' };
  // Accept both dot (33.50) and Danish comma (33,50) decimal with 1-2 fractional digits; reject ambiguous thousands separators (e.g. 22,596 or 1.000,50).
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(trimmed)) {
    return { ok: false, oere: null, reason: 'invalid-format' };
  }
  const normalized = trimmed.replace(',', '.');
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: 0n,
    max: BigInt(maxOere)
  });
  if (parsed.status !== 'ok') return { ok: false, oere: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, oere: Number(parsed.value), reason: null };
}

function parseStrictIsoDateSimple(raw) {
  if (typeof raw !== 'string') return { ok: false, value: null, reason: 'not-string' };
  const t = raw.trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (!m) return { ok: false, value: null, reason: 'bad-iso-format' };
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1) return { ok: false, value: null, reason: 'out-of-calendar-bounds' };
  const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > maxDay) return { ok: false, value: null, reason: 'nonexistent-calendar-day' };
  const dt = new Date(Date.UTC(year, month - 1, day));
  const iso = dt.toISOString().slice(0, 10);
  if (iso !== t) return { ok: false, value: null, reason: 'utc-roundtrip-mismatch' };
  return { ok: true, value: { iso, year, month, day, dayIndex: Math.trunc(dt.getTime() / 86_400_000) }, reason: null };
}

function computePeriodEndDate(periodStartIso) {
  const p = parseStrictIsoDateSimple(periodStartIso);
  if (!p.ok) return null;
  const { year, month, day } = p.value;
  const nextYear = year + 1;
  const maxDayNext = new Date(Date.UTC(nextYear, month, 0)).getUTCDate();
  const annivDay = Math.min(day, maxDayNext);
  const annivMs = Date.UTC(nextYear, month - 1, annivDay);
  const endMs = annivMs - 86_400_000;
  return new Date(endMs).toISOString().slice(0, 10);
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) {
      return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    }
    if (!allowedSet.has(k)) {
      return { ok: false, errorField: k, reason: 'unknown-field' };
    }
    if (obj[k] === undefined) {
      return { ok: false, errorField: k, reason: 'undefined-field' };
    }
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField,
    ruleSetId: null
  };
}

function validateCrossField(s) {
  if (s.retailPriceOere < s.tilskudsprisOere) {
    return rejectResult('retail-below-tilskudspris', 'retailPriceDkk');
  }
  const pStart = parseStrictIsoDateSimple(s.periodStartDate);
  if (!pStart.ok || s.periodStartDate < '2025-01-02' || s.periodStartDate > '2026-12-31') {
    return rejectResult('invalid-period-start', 'periodStartDate');
  }
  const pPurch = parseStrictIsoDateSimple(s.purchaseDate);
  if (!pPurch.ok || s.purchaseDate < '2026-01-01' || s.purchaseDate > '2026-12-31') {
    return rejectResult('purchase-date-out-of-2026', 'purchaseDate');
  }
  if (s.purchaseDate < s.periodStartDate) {
    return rejectResult('purchase-before-period-start', 'purchaseDate');
  }
  const periodEndDate = computePeriodEndDate(s.periodStartDate);
  if (!periodEndDate || s.purchaseDate > periodEndDate) {
    return rejectResult('ctr-period-expired', 'purchaseDate');
  }
  return null;
}

function computeDkMedicintilskud(rawInput = {}, options = {}) {
  const keyCheck = checkPlainKeysOnly(rawInput, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return rejectResult(keyCheck.reason, keyCheck.errorField);

  if (options && typeof options !== 'object') {
    return rejectResult('invalid-options', null);
  }
  if (Object.prototype.hasOwnProperty.call(rawInput, 'evaluationDate') && options && options.evaluationDate !== undefined) {
    if (rawInput.evaluationDate !== options.evaluationDate) {
      return rejectResult('conflicting-evaluation-date', 'evaluationDate');
    }
  }
  const evalDate = options?.evaluationDate ?? rawInput.evaluationDate ?? getCopenhagenTodayIso();
  if (!parseStrictIsoDateSimple(evalDate).ok) {
    return rejectResult('invalid-evaluation-date', 'evaluationDate');
  }

  const s = { ...DEFAULT_STATE };

  if (Object.prototype.hasOwnProperty.call(rawInput, 'ageGroupAtStart')) {
    const v = rawInput.ageGroupAtStart;
    if (typeof v !== 'string' || !VALID_AGE_GROUPS.includes(v)) {
      return rejectResult('invalid-enum', 'ageGroupAtStart');
    }
    s.ageGroupAtStart = v;
  }

  for (const dk of ['periodStartDate', 'purchaseDate']) {
    if (Object.prototype.hasOwnProperty.call(rawInput, dk)) {
      const v = rawInput[dk];
      if (typeof v !== 'string' || !parseStrictIsoDateSimple(v).ok) {
        return rejectResult('invalid-date', dk);
      }
      s[dk] = v.trim();
    }
  }

  for (const { dkkKey, oereKey, max } of MONEY_FIELDS) {
    const hasDkk = Object.prototype.hasOwnProperty.call(rawInput, dkkKey);
    const hasOere = Object.prototype.hasOwnProperty.call(rawInput, oereKey);
    if (hasDkk && hasOere) {
      return rejectResult('conflicting-dkk-and-oere', dkkKey);
    }
    if (hasDkk) {
      const p = parseDkkOereStrict(rawInput[dkkKey], max);
      if (!p.ok) return rejectResult(p.reason, dkkKey);
      s[oereKey] = p.oere;
    } else if (hasOere) {
      const v = rawInput[oereKey];
      if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > max) {
        return rejectResult('invalid-oere', oereKey);
      }
      s[oereKey] = v;
    }
  }

  const crossErr = validateCrossField(s);
  if (crossErr) return crossErr;

  const kitInputs = {
    ageGroupAtStart: s.ageGroupAtStart,
    periodStartDate: s.periodStartDate,
    purchaseDate: s.purchaseDate,
    priorCtrBalanceDkk: formatOereForInput(s.priorCtrBalanceOere),
    tilskudsprisDkk: formatOereForInput(s.tilskudsprisOere),
    retailPriceDkk: formatOereForInput(s.retailPriceOere)
  };

  const res = kitEngine.evaluate(kitInputs, { evaluationDate: evalDate });
  if (!res.actionsAllowed || !res.snapshot) {
    return rejectResult(res.reason || 'engine-retracted', res.errorField || null);
  }

  const out = res.snapshot.outputs;
  const toNum = v => (typeof v === 'bigint' ? Number(v) : v);

  return {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: evalDate,
    state: s,
    periodEndDate: computePeriodEndDate(s.periodStartDate),
    newCtrOere: toNum(out.newCtrOere),
    oopBeforeOere: toNum(out.oopBeforeOere),
    oopAfterOere: toNum(out.oopAfterOere),
    subsidizableOopOere: toNum(out.subsidizableOopOere),
    subsidyOere: toNum(out.subsidyOere),
    brandDiffOere: toNum(out.brandDiffOere),
    totalPurchaseOopOere: toNum(out.totalPurchaseOopOere),
    ctrCapThresholdOere: toNum(out.ctrCapThresholdOere),
    tierMaxOopOere: toNum(out.tierMaxOopOere),
    publishedCapOere: PUBLISHED_CAP_OERE,
    capReached: Boolean(out.capReached),
    remainingCtrToCapOere: toNum(out.remainingCtrToCapOere),
    remainingOopToCapOere: toNum(out.remainingOopToCapOere),
    henstandMonthlyEstOere: toNum(out.henstandMonthlyEstOere),
    nextKroneSubsidyPct: toNum(out.nextKroneSubsidyPct),
    isCrossYearPeriod: Boolean(out.isCrossYearPeriod)
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
  const stCheck = checkPlainKeysOnly(stateObj, RUNTIME_STATE_KEY_SET);
  if (!stCheck.ok) return rejectResult(stCheck.reason, stCheck.errorField);
  const drCheck = checkPlainKeysOnly(draftsObj, RUNTIME_DRAFT_KEY_SET);
  if (!drCheck.ok) return rejectResult(drCheck.reason, drCheck.errorField);

  if (Object.keys(draftsObj).length > 0) {
    const firstKey = Object.keys(draftsObj)[0];
    return rejectResult('invalid-draft', firstKey);
  }
  const evalDate = options?.evaluationDate ?? getCopenhagenTodayIso();
  return computeDkMedicintilskud(stateObj, { evaluationDate: evalDate });
}

function normalizeStateRuntime(candidate) {
  const r = computeDkMedicintilskud(candidate, { evaluationDate: '2026-06-15' });
  return r.ok ? { ...r.state } : { ...DEFAULT_STATE };
}

function encodeScenarioHash(s) {
  const p = new URLSearchParams();
  p.set('ag', s.ageGroupAtStart);
  p.set('ps', s.periodStartDate);
  p.set('pd', s.purchaseDate);
  p.set('ctr', formatOereForInput(s.priorCtrBalanceOere));
  p.set('tp', formatOereForInput(s.tilskudsprisOere));
  p.set('rp', formatOereForInput(s.retailPriceOere));
  return '#' + p.toString();
}

const HASH_KEY_MAP = Object.freeze({
  ag: 'ageGroupAtStart',
  ps: 'periodStartDate',
  pd: 'purchaseDate',
  ctr: 'priorCtrBalanceDkk',
  tp: 'tilskudsprisDkk',
  rp: 'retailPriceDkk'
});

function parseScenarioHashStatus(hashStr) {
  if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return { status: 'empty', state: null, reason: null };
  const params = new URLSearchParams(raw);
  const input = {};
  const seen = new Set();
  for (const [k, v] of params.entries()) {
    if (!Object.prototype.hasOwnProperty.call(HASH_KEY_MAP, k) || seen.has(k)) {
      return { status: 'invalid', state: null, reason: 'unknown-or-duplicate-hash-param' };
    }
    seen.add(k);
    input[HASH_KEY_MAP[k]] = v;
  }
  const check = computeDkMedicintilskud(input, { evaluationDate: '2026-06-15' });
  if (!check.ok) {
    return { status: 'invalid', state: null, reason: check.reason || 'invalid-hash' };
  }
  return { status: 'valid', state: check.state, reason: null };
}

function parseScenarioHash(hashStr) {
  const r = parseScenarioHashStatus(hashStr);
  return r.status === 'valid' ? r.state : null;
}

const api = Object.freeze({
  LAW_META,
  getCopenhagenTodayIso,
  isLawReviewDue,
  computePeriodEndDate,
  TIER1_ADULT_OERE,
  TIER2_OERE,
  TIER3_OERE,
  ADULT_CAP_CTR_OERE,
  CHILD_CAP_CTR_OERE,
  ADULT_TIER_MAX_OOP_OERE,
  CHILD_TIER_MAX_OOP_OERE,
  PUBLISHED_CAP_OERE,
  MAX_DKK_OERE,
  VALID_AGE_GROUPS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtDkkOere,
  formatOereForInput,
  parseDkkOereStrict,
  parseStrictIsoDateSimple,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeDkMedicintilskud,
  evaluateRuntimeWithDrafts
});

if (isNodeCjs) {
  module.exports = api;
}
return api;
})();
