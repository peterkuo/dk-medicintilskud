'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof DkMedicintilskudCalc !== 'undefined' ? DkMedicintilskudCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('DkMedicintilskudCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  LAW_META,
  getCopenhagenTodayIso,
  isLawReviewDue,
  VALID_AGE_GROUPS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  MAX_DKK_OERE,
  fmtDkkOere,
  formatOereForInput,
  parseDkkOereStrict,
  parseStrictIsoDateSimple,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeDkMedicintilskud,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'dk-medicintilskud.storageOptIn';
  const OPTIN_GEN_KEY = 'dk-medicintilskud.storageOptInGen';
  const STORAGE_V2_KEY = 'dk-medicintilskud.state.v2';
  const STORAGE_V1_KEY = 'dk-medicintilskud.state.v1';
  const STORAGE_MIRROR_KEY = 'dk-medicintilskud.state.v2.mirror';
  const LANG_KEY = 'dk-medicintilskud.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barOopVal', 'barSubsidyVal', 'barNewCtrVal', 'barRemainVal',
    'subsidyOut', 'subsidySub',
    'newCtrOut', 'newCtrSub',
    'brandDiffOut', 'brandDiffSub',
    'remainOut', 'remainSub',
    'rowPeriodOut', 'rowOopBeforeOut', 'rowOopAfterOut', 'rowNextRateOut', 'rowHenstandOut',
    'traceRuleVal'
  ]);

  const coreStateSchema = CK.createStrictStateSchema({
    ageGroupAtStart: { type: 'enum', options: [...VALID_AGE_GROUPS], default: DEFAULT_STATE.ageGroupAtStart },
    priorCtrBalanceOere: { type: 'int', min: 0, max: MAX_DKK_OERE, default: DEFAULT_STATE.priorCtrBalanceOere, v2String: true },
    tilskudsprisOere: { type: 'int', min: 0, max: MAX_DKK_OERE, default: DEFAULT_STATE.tilskudsprisOere, v2String: true },
    retailPriceOere: { type: 'int', min: 0, max: MAX_DKK_OERE, default: DEFAULT_STATE.retailPriceOere, v2String: true }
  });

  const V2_ALLOWED_KEYS = Object.freeze([
    'schemaVersion',
    'ageGroupAtStart',
    'periodStartDate',
    'purchaseDate',
    'priorCtrBalanceOere',
    'tilskudsprisOere',
    'retailPriceOere'
  ]);

  function serializeStateV2(s) {
    const core = coreStateSchema.runtimeToV2({
      ageGroupAtStart: s.ageGroupAtStart,
      priorCtrBalanceOere: s.priorCtrBalanceOere,
      tilskudsprisOere: s.tilskudsprisOere,
      retailPriceOere: s.retailPriceOere
    });
    return {
      ...core,
      periodStartDate: s.periodStartDate,
      purchaseDate: s.purchaseDate
    };
  }

  function parseStateV2(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const keys = Object.keys(parsed);
    if (keys.length !== V2_ALLOWED_KEYS.length || !V2_ALLOWED_KEYS.every(k => Object.prototype.hasOwnProperty.call(parsed, k))) {
      return null;
    }
    if (parsed.schemaVersion !== 2) return null;
    const coreObj = {
      schemaVersion: 2,
      ageGroupAtStart: parsed.ageGroupAtStart,
      priorCtrBalanceOere: parsed.priorCtrBalanceOere,
      tilskudsprisOere: parsed.tilskudsprisOere,
      retailPriceOere: parsed.retailPriceOere
    };
    if (!coreStateSchema.isValidV2(coreObj)) return null;
    if (!parseStrictIsoDateSimple(parsed.periodStartDate).ok || !parseStrictIsoDateSimple(parsed.purchaseDate).ok) {
      return null;
    }
    const candidate = {
      ...coreStateSchema.v2ToRuntime(coreObj),
      periodStartDate: parsed.periodStartDate,
      purchaseDate: parsed.purchaseDate
    };
    return computeDkMedicintilskud(candidate, { evaluationDate: '2026-06-15' }).ok ? candidate : null;
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['da'])
    : 'da';
  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none'; // 'none' | 'corrupt' | 'conflict'
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let lastRenderedCopenhagenDate = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.da)) || {};
    return dict[key] ?? key;
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang;
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  // Guardrail #3: safeGetStorageItem(key) returning { ok, value }
  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Guardrail #4: clearAllAppStorage checks removeItem() success and returns boolean; NEVER touches .state.v2.lock
  function clearAllAppStorage() {
    let ok = true;
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        ok = false;
      }
    }
    return ok;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen) return { ok: false, reason: 'no-gen' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        try {
          localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(v2Obj));
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  // Guardrail #6: Subsequent save QuotaExceededError keeps optInGen intact, pauses storageOptIn, shows toastSaveFailed
  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(serializeStateV2(state));
    if (!res.ok && res.reason === 'stale-gen') {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      storageCorruptError = true;
      corruptSeenGen = null;
      updateStorageBanner('corrupt');
    } else if (optRes.value === '1') {
      // Guardrail #7: Capture corruptSeenGen BEFORE JSON.parse() on boot
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const bootGen = genRes.ok ? genRes.value : null;
      storageOptIn = true;
      optInGen = bootGen || newGenToken();

      const langRes = safeGetStorageItem(LANG_KEY);
      if (langRes.ok && (langRes.value === 'da' || langRes.value === 'en')) {
        currentLang = langRes.value;
      }

      const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!rawRes.ok) {
        storageCorruptError = true;
        corruptSeenGen = bootGen;
        updateStorageBanner('corrupt');
      } else if (rawRes.value !== null) {
        try {
          const parsed = JSON.parse(rawRes.value);
          const candidate = parseStateV2(parsed);
          if (candidate) {
            state = candidate;
          } else {
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            updateStorageBanner('corrupt');
          }
        } catch {
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          updateStorageBanner('corrupt');
        }
      }
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['adultMidTier', 'presetMidBtn'],
    ['brandDiffExample', 'presetBrandBtn'],
    ['adultChronicCap', 'presetCapBtn'],
    ['childUnder18', 'presetChildBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    if (el('ageGroupAtStartIn')) el('ageGroupAtStartIn').value = state.ageGroupAtStart;

    const syncDate = (domId, draftKey, valStr) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = valStr;
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };
    const syncMoney = (domId, draftKey, valOere) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatOereForInput(valOere);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncDate('periodStartDateIn', 'periodStartDate', state.periodStartDate);
    syncDate('purchaseDateIn', 'purchaseDate', state.purchaseDate);
    syncMoney('priorCtrBalanceIn', 'priorCtrBalanceDkk', state.priorCtrBalanceOere);
    syncMoney('tilskudsprisIn', 'tilskudsprisDkk', state.tilskudsprisOere);
    syncMoney('retailPriceIn', 'retailPriceDkk', state.retailPriceOere);

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barOopFill', 'barSubsidyFill', 'barNewCtrFill', 'barRemainFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'retail-below-tilskudspris': return t('errRetailBelowTilskud');
      case 'purchase-date-out-of-2026': return t('errPurchaseOut2026');
      case 'purchase-before-period-start':
      case 'end-before-start': return t('errPurchaseBeforeStart');
      case 'ctr-period-expired': return t('errPeriodExpired');
      case 'invalid-period-start': return t('errInvalidPeriodStart');
      case 'out-of-effective-window':
      case 'no-matching-rule-set': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    syncControlsFromState();

    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    // Guardrail #9: Live Europe/Copenhagen evaluationDate passed into evaluateRuntimeWithDrafts
    const liveDate = getCopenhagenTodayIso(new Date());
    lastRenderedCopenhagenDate = liveDate;
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason));
      return false;
    }

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = o => fmtDkkOere(o, currentLang);

    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.totalPurchaseOopOere);
    if (el('heroSubOut')) {
      el('heroSubOut').textContent = currentLang === 'da'
        ? `Tilskudspris ${f(state.tilskudsprisOere)} · Offentligt tilskud ${f(res.subsidyOere)}`
        : `Tilskudspris ${f(state.tilskudsprisOere)} · Public subsidy ${f(res.subsidyOere)}`;
    }

    const pill = el('statusPill');
    if (pill) {
      if (res.capReached) {
        pill.textContent = t('statusCapReached');
        pill.dataset.status = 'ok';
      } else {
        pill.textContent = t('statusBelow');
        pill.dataset.status = 'info';
      }
    }

    const maxPurchase = Math.max(state.retailPriceOere, 1);
    const pctP = v => `${Math.min(100, Math.round((v / maxPurchase) * 100))}%`;
    const pctCtr = v => `${Math.min(100, Math.round((v / Math.max(res.ctrCapThresholdOere, 1)) * 100))}%`;
    if (el('barOopFill')) el('barOopFill').style.width = pctP(res.totalPurchaseOopOere);
    if (el('barSubsidyFill')) el('barSubsidyFill').style.width = pctP(res.subsidyOere);
    if (el('barNewCtrFill')) el('barNewCtrFill').style.width = pctCtr(res.newCtrOere);
    if (el('barRemainFill')) el('barRemainFill').style.width = pctCtr(res.remainingCtrToCapOere);

    if (el('barOopVal')) el('barOopVal').textContent = f(res.totalPurchaseOopOere);
    if (el('barSubsidyVal')) el('barSubsidyVal').textContent = f(res.subsidyOere);
    if (el('barNewCtrVal')) el('barNewCtrVal').textContent = f(res.newCtrOere);
    if (el('barRemainVal')) el('barRemainVal').textContent = f(res.remainingCtrToCapOere);

    if (el('subsidyOut')) el('subsidyOut').textContent = f(res.subsidyOere);
    if (el('subsidySub')) {
      el('subsidySub').textContent = currentLang === 'da'
        ? `Af ${f(state.tilskudsprisOere)} tilskudspris`
        : `On ${f(state.tilskudsprisOere)} tilskudspris`;
    }

    if (el('newCtrOut')) el('newCtrOut').textContent = f(res.newCtrOere);
    if (el('newCtrSub')) {
      el('newCtrSub').textContent = currentLang === 'da'
        ? `Før køb: ${f(state.priorCtrBalanceOere)}`
        : `Prior: ${f(state.priorCtrBalanceOere)}`;
    }

    if (el('brandDiffOut')) el('brandDiffOut').textContent = f(res.brandDiffOere);
    if (el('brandDiffSub')) {
      el('brandDiffSub').textContent = currentLang === 'da'
        ? (res.brandDiffOere > 0 ? 'Indgår ikke i CTR / loft' : 'Billigste synonym valgt')
        : (res.brandDiffOere > 0 ? 'Excluded from CTR & cap' : 'Cheapest generic selected');
    }

    if (el('remainOut')) el('remainOut').textContent = f(res.remainingCtrToCapOere);
    if (el('remainSub')) {
      el('remainSub').textContent = currentLang === 'da'
        ? `100 %-grænse: ${f(res.ctrCapThresholdOere)}`
        : `100% cutoff: ${f(res.ctrCapThresholdOere)}`;
    }

    if (el('rowPeriodOut')) el('rowPeriodOut').textContent = `${state.periodStartDate} – ${res.periodEndDate}`;
    const equivTag = res.isCrossYearPeriod
      ? (currentLang === 'da' ? ' (2026-est.)' : ' (2026 est.)')
      : '';
    if (el('rowOopBeforeOut')) el('rowOopBeforeOut').textContent = `${f(res.oopBeforeOere)}${equivTag}`;
    if (el('rowOopAfterOut')) el('rowOopAfterOut').textContent = `${f(res.oopAfterOere)}${equivTag}`;
    if (el('rowNextRateOut')) el('rowNextRateOut').textContent = `${res.nextKroneSubsidyPct} %`;
    if (el('rowHenstandOut')) {
      el('rowHenstandOut').textContent = currentLang === 'da'
        ? `${f(res.henstandMonthlyEstOere)}/md. (loft ${f(res.publishedCapOere)})`
        : `${f(res.henstandMonthlyEstOere)}/mo (cap ${f(res.publishedCapOere)})`;
    }
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (res.isCrossYearPeriod) {
        pNotice.textContent = t('crossYearNotice');
        pNotice.hidden = false;
      } else {
        pNotice.hidden = true;
      }
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  // Bind age group select
  el('ageGroupAtStartIn')?.addEventListener('change', e => {
    clearHashErrorOnUserAction();
    commitState({ ...state, ageGroupAtStart: e.target.value });
  });

  // Bind ISO dates
  const bindDate = (domId, key) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, key)) {
        inp.value = state[key];
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value.trim();
      const p = parseStrictIsoDateSimple(raw);
      if (p.ok) {
        delete drafts[key];
        commitState({ ...state, [key]: p.value.iso });
      } else {
        drafts[key] = raw;
        render();
      }
    });
  };
  bindDate('periodStartDateIn', 'periodStartDate');
  bindDate('purchaseDateIn', 'purchaseDate');

  // Bind money inputs
  const bindMoney = (domId, draftKey, oereKey, onValidExtra) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatOereForInput(state[oereKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseDkkOereStrict(raw, MAX_DKK_OERE);
      if (parsed.ok) {
        delete drafts[draftKey];
        const next = { ...state, [oereKey]: parsed.oere };
        if (typeof onValidExtra === 'function') onValidExtra(next, state);
        commitState(next);
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };
  bindMoney('priorCtrBalanceIn', 'priorCtrBalanceDkk', 'priorCtrBalanceOere');
  bindMoney('tilskudsprisIn', 'tilskudsprisDkk', 'tilskudsprisOere', (next, prev) => {
    // If retailPrice previously matched tilskudspris and has no invalid draft, keep retail synced so user typing tilskudspris doesn't hit spurious retail < tilskudspris
    if (prev.retailPriceOere === prev.tilskudsprisOere && !Object.prototype.hasOwnProperty.call(drafts, 'retailPriceDkk')) {
      next.retailPriceOere = next.tilskudsprisOere;
    }
  });
  bindMoney('retailPriceIn', 'retailPriceDkk', 'retailPriceOere');

  // Presets
  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearHashErrorOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  // Guardrail #6: #resetBtn never overwrites toastSaveFailed with toastReset
  function performReset() {
    clearHashErrorOnUserAction();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) {
      showToast(t('toastReset'), { withUndo: true });
    }
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    state = { ...toastUndoSnapshot.state };
    drafts = { ...toastUndoSnapshot.drafts };
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = { ...prev.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = { ...next.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  // Bilingual language toggle
  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'da' ? 'en' : 'da';
    applyLocaleTexts();
    render();
    if (storageOptIn && optInGen) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  // Mobile tabs
  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab || 'result';
      const grid = document.querySelector('.workbench-grid');
      if (grid) grid.dataset.activeTab = tab;
      for (const b of document.querySelectorAll('.tab-btn')) {
        b.classList.toggle('is-active', b === btn);
      }
    });
  }

  // Guardrail #9: Re-evaluate live Copenhagen date at the start of EVERY action handler
  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = o => fmtDkkOere(o, currentLang);
    return [
      `${t('appTitle')} (2026 · Sundhedsloven § 146 & § 150)`,
      `Rule: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('rowPeriodLabel')}: ${state.periodStartDate} – ${r.periodEndDate}`,
      `${t('heroLabel')}: ${f(r.totalPurchaseOopOere)}`,
      `${t('kpiSubsidyLabel')}: ${f(r.subsidyOere)}`,
      `${t('kpiBrandDiffLabel')}: ${f(r.brandDiffOere)}`,
      `${t('kpiNewCtrLabel')}: ${f(r.newCtrOere)}`,
      `${t('kpiRemainLabel')}: ${f(r.remainingCtrToCapOere)} (${f(r.ctrCapThresholdOere)})`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_DKK', 'RuleSet', 'EvaluationDate'],
      ['Total_Purchase_OOP', formatOereForInput(r.totalPurchaseOopOere), r.ruleSetId, r.evaluationDate],
      ['Subsidizable_OOP', formatOereForInput(r.subsidizableOopOere), r.ruleSetId, r.evaluationDate],
      ['Public_Subsidy', formatOereForInput(r.subsidyOere), r.ruleSetId, r.evaluationDate],
      ['Brand_Price_Diff', formatOereForInput(r.brandDiffOere), r.ruleSetId, r.evaluationDate],
      ['Prior_CTR_Balance', formatOereForInput(state.priorCtrBalanceOere), r.ruleSetId, r.evaluationDate],
      ['New_CTR_Balance', formatOereForInput(r.newCtrOere), r.ruleSetId, r.evaluationDate],
      ['Cum_OOP_Before', formatOereForInput(r.oopBeforeOere), r.ruleSetId, r.evaluationDate],
      ['Cum_OOP_After', formatOereForInput(r.oopAfterOere), r.ruleSetId, r.evaluationDate],
      ['CTR_Cap_Threshold', formatOereForInput(r.ctrCapThresholdOere), r.ruleSetId, r.evaluationDate],
      ['Remaining_CTR_To_Cap', formatOereForInput(r.remainingCtrToCapOere), r.ruleSetId, r.evaluationDate],
      ['Henstandsordning_Est_Monthly', formatOereForInput(r.henstandMonthlyEstOere), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dk-medicintilskud-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  // Help dialog
  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  // Guardrail #4, #5, P1-01, P1-02, P1-03: Initial opt-in & opt-out with ownership-preserving failure handling + live date check
  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!liveGenRes.ok) {
        showToast(t('toastClearFailed'));
        return; // P1-01: Transient read error keeps optInGen & storageOptIn intact for retry
      }
      const isOwned = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
      if (!isOwned) {
        handleCrossTabRevoke();
        return;
      }
      const deleted = clearAllAppStorage();
      if (!deleted) {
        showToast(t('toastClearFailed'));
        return; // Keep storageOptIn & optInGen intact so retry succeeds!
      }
      storageOptIn = false;
      optInGen = null;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastSavedClear'));
      return;
    }

    // P1-03: Re-validate live Copenhagen date BEFORE writing anything on initial opt-in
    const freshOk = render();
    if (!freshOk || Object.keys(drafts).length > 0 || !lastValidResult?.actionsAllowed || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }

    // Pre-check if another tab already owns storage
    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }

    const nextGen = newGenToken();
    try {
      // Strict 4-stage order: OPTIN_GEN_KEY -> OPTIN_KEY -> STORAGE_V2_KEY -> LANG_KEY
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(OPTIN_KEY, '1');
      localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(serializeStateV2(state)));
      localStorage.setItem(LANG_KEY, currentLang);
      storageOptIn = true;
      optInGen = nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      let rolledBack = false;
      if (rbGenRes.ok && (rbGenRes.value === nextGen || rbGenRes.value === null)) {
        rolledBack = clearAllAppStorage();
      }
      storageOptIn = false;
      // P1-02: If rollback failed (read error or removeItem error), retain optInGen = nextGen so Clear Saved can clean leftover keys
      optInGen = rolledBack ? null : nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastQuotaFail'));
    }
  });

  // Guardrail #4 & #7, P1-01, P2-02: clearSaved() retains ownership on transient read/delete failure and re-renders after clearing corrupt state
  el('clearSavedBtn')?.addEventListener('click', () => {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveGenRes.ok) {
      showToast(t('toastClearFailed'));
      return; // P1-01: Never drop ownership on transient getItem() throw
    }
    const isOwned = !liveGenRes.value
      || (optInGen !== null && liveGenRes.value === optInGen)
      || (storageCorruptError && corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    if (!isOwned) {
      handleCrossTabRevoke();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      showToast(t('toastClearFailed'));
      return;
    }
    storageOptIn = false;
    optInGen = null;
    storageCorruptError = false;
    corruptSeenGen = null;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    render(); // P2-02: Restore live calculation & actions if previously retracted due to corrupt storage
    showToast(t('toastSavedClear'));
  });

  // P1-02: Corrupt recovery distinguishes read failure, cross-tab conflict, and delete failure
  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveGenRes.ok) {
      showToast(t('toastClearFailed'));
      return; // Never dismiss corrupt banner or show normal results when storage read fails
    }
    const isOwned = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    if (!isOwned) {
      storageCorruptError = false;
      corruptSeenGen = null;
      handleCrossTabRevoke();
      render();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      showToast(t('toastClearFailed'));
      return;
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    storageOptIn = false;
    optInGen = null;
    updateStorageBanner('none');
    render();
  });

  // Cross-tab storage listener
  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (storageOptIn && (!liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== optInGen)) {
        handleCrossTabRevoke();
      }
    }
  });

  // Guardrail #9 & P1-03: Re-evaluate live Copenhagen date on visibilitychange, focus, beforeprint, and foreground midnight rollover
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());
  window.addEventListener('beforeprint', () => render());
  if (typeof setInterval === 'function' && typeof clearInterval === 'function') {
    let midnightTimer = setInterval(() => {
      try {
        const nowIso = getCopenhagenTodayIso(new Date());
        if (nowIso !== lastRenderedCopenhagenDate) render();
      } catch { /* ignore */ }
    }, 30_000);
    if (midnightTimer && typeof midnightTimer.unref === 'function') midnightTimer.unref();
    window.addEventListener('pagehide', () => {
      if (midnightTimer !== null) {
        clearInterval(midnightTimer);
        midnightTimer = null;
      }
    });
  }

  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      state = { ...h.state };
    } else {
      activeHashError = null;
    }
    render();
  });

  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
