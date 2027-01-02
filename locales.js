'use strict';

const messages = {
  da: {
    appTitle: 'Medicintilskud & CTR-beregner',
    regionBadge: 'DK · 2026 § 146',
    langToggleLabel: 'EN',
    lawReviewText: 'Bemærk: 2026-tilskudsgrænserne (01.01.–31.12.2026) udløber eller er udløbet. Fra 01.01.2027 gælder nye satser fra Lægemiddelstyrelsen (loft 4.975 kr.).',
    storageRecoveryMsg: 'Gemte data kunne ikke læses eller var ugyldige. Standardværdier er indlæst.',
    storageRecoverBtn: 'Nulstil gemte data',
    storageConflictMsg: 'Lokal lagring ejes nu af en anden fane. Lagring i denne fane er sat på pause.',
    storageDismissBtn: 'Luk',
    errorRecovery: 'Der opstod en fejl. Nulstil indtastninger eller genindlæs siden.',
    reset: 'Nulstil',
    tabResult: 'Resultat',
    tabInput: 'Indtastning',
    tabDetail: 'Detaljer',
    heroLabel: 'Din egenbetaling ved dette køb (2026)',
    statusBelow: 'Under 100 %-grænsen',
    statusCapReached: '100 %-grænse nået',
    statusInvalid: 'Ugyldig indtastning',
    barOopLabel: 'Egenbetaling nu',
    barSubsidyLabel: 'Offentligt tilskud',
    barNewCtrLabel: 'Ny CTR-saldo',
    barRemainLabel: 'Rest til 100 %',
    kpiSubsidyLabel: 'Offentligt tilskud',
    kpiNewCtrLabel: 'Ny CTR-saldo',
    kpiBrandDiffLabel: 'Prisforskel (100 % selv)',
    kpiRemainLabel: 'Rest til 100 %-grænse',
    compareTitle: 'CTR-opgørelse (Sundhedsloven § 146 & § 150)',
    traceLabel: 'Aktiv regel',
    rowPeriodLabel: '1-årig CTR-tilskudsperiode',
    rowOopBeforeLabel: 'Akk. egenbetaling før køb',
    rowOopAfterLabel: 'Akk. egenbetaling efter køb',
    rowNextRateLabel: 'Tilskud på næste krone',
    rowHenstandLabel: 'Henstandsordning (est./md.)',
    copySummary: 'Kopiér oversigt',
    exportCsv: 'Eksportér CSV',
    printBtn: 'Udskriv A4',
    shareBtn: 'Del',
    shareIncludeLabel: 'Medtag scenarie',
    inputsTitle: 'CTR-periode, saldo & medicinkøb',
    presetMid: 'Voksen · trin',
    presetBrand: 'Prisforskel',
    presetCap: '100 % loft',
    presetChild: 'Barn < 18 år',
    ageGroupLabel: 'Alder ved start af CTR-periode (§ 146, stk. 4)',
    ageAdultOption: '18 år eller derover (0 % start)',
    ageChildOption: 'Under 18 år (60 % start)',
    periodStartLabel: 'Startdato for CTR-periode (ÅÅÅÅ-MM-DD)',
    purchaseDateLabel: 'Købsdato i 2026 (ÅÅÅÅ-MM-DD)',
    priorCtrLabel: 'CTR-saldo før køb (kr.)',
    tilskudsprisLabel: 'Tilskudspris — billigste (kr.)',
    retailPriceLabel: 'Apotekets udsalgspris (kr.)',
    tiersSummaryTitle: '2026-tilskudsgrænser (Lægemiddelstyrelsen)',
    tierAdultNote: 'Voksen ≥ 18: 0–1.135 kr. (0 %) · 1.135–1.910 kr. (50 %) · 1.910–4.155 kr. (75 %) · 4.155–22.596 kr. (85 %) · >22.596 kr. (100 %; trinsum 4.849,90 kr., annonceret loft 4.850 kr.).',
    tierChildNote: 'Barn < 18: 0–1.910 kr. (60 %) · 1.910–4.155 kr. (75 %) · 4.155–27.653 kr. (85 %) · >27.653 kr. (100 %; trinsum 4.849,95 kr., annonceret loft 4.850 kr.).',
    legalNote: 'Vejledende beregning for 2026 (Sundhedsloven §§ 146 & 150). Kun tilskudsprisen tæller i CTR; frivillig prisforskel betales altid 100 % selv. Omfatter ikke CTR-C (medicinsk cannabis), kommunalt helbredstillæg, enkelttilskud (§ 145), forhøjet tilskud (§ 151), terminaltilskud (§ 148) eller udligningsbeløb (§ 149).',
    crossYearNotice: 'Tværgående CTR-periode (startet i 2025): Akkumuleret egenbetaling før/efter vises som 2026-skalaækvivalent estimat, da køb i 2025 blev afregnet efter 2025-grænser.',
    henstandNotice: 'Henstandsordning (BEK nr. 370/2023): Ca. 404,17 kr./md. (404 kr. afrundet; 0 % rente/gebyr, ét apotek, slutafregning ved periodens udløb).',
    errInvalidInput: 'Ret venligst ugyldige felter (kun tal med op til 2 decimaler og gyldige datoer).',
    errRetailBelowTilskud: 'Udsalgsprisen kan ikke være lavere end tilskudsprisen.',
    errPurchaseOut2026: 'Købsdatoen skal ligge i 2026 (2026-01-01 til 2026-12-31).',
    errPurchaseBeforeStart: 'Købsdatoen kan ikke ligge før startdatoen for CTR-perioden.',
    errPeriodExpired: 'CTR-perioden på 1 år er udløbet på denne købsdato. Start en ny periode med 0 kr. i saldo.',
    errInvalidPeriodStart: 'Startdatoen skal være gyldig (2025-01-02 til 2026-12-31).',
    errOutOfWindow: 'Denne beregner gælder kun for kalenderåret 2026 (01.01.–31.12.2026).',
    errCorruptStorage: 'Gemte lokale data er ugyldige. Klik på "Nulstil gemte data" for at fortsætte.',
    errInvalidHash: 'Delingslinket indeholder ugyldige parametre. Ret et felt eller klik på Nulstil.',
    toastReset: 'Standardværdier gendannet',
    undoBtn: 'Fortryd',
    copied: 'Oversigt kopieret',
    csvDownloaded: 'CSV-fil downloadet',
    shareCopied: 'Link kopieret',
    shareFailed: 'Kunne ikke kopiere',
    toastSavedClear: 'Gemte lokale data slettet',
    toastQuotaFail: 'Kunne ikke gemme lokalt (lager fuldt eller blokeret)',
    toastSaveFailed: 'Lokal lagring fejlede — automatisk lagring sat på pause',
    toastClearFailed: 'Kunne ikke slette lokale data — prøv igen',
    helpTitle: 'Hjælp, officielle kilder (DK 2026) & privatliv',
    sourcesHeading: 'Officielle retskilder 2026',
    sourcesBody: 'Lægemiddelstyrelsen: Medicintilskudsgrænser 2026 (opdateret 08.12.2026; 2027-satser i PDF 02.12.2026), Det Centrale Tilskuds Register (CTR) og Tilskudspriser til medicin. Retsinformation: Bekendtgørelse af sundhedsloven (LBK nr. 896 af 05/10/2026, §§ 145–151) og Bekendtgørelse om henstandsordning (BEK nr. 370 af 02/04/2023, §§ 2–9).',
    assumptionsHeading: 'Beregningsmodel & afgrænsning',
    assumptionsBody: 'Eksakt BigInt-øre-aritmetik efter officielle heltals-CTR-grænser (22.596 kr. voksen / 27.653 kr. barn <18; trinsummer 4.849,90 / 4.849,95 kr. mod annonceret loft 4.850 kr.). Akkumuleret egenbetaling afrundes half-up til øre (apotekets kassesystem kan afvige ±0,01 kr. ved halve øre). Henstandsordning er et estimat med slutafregning.',
    saveLocalLabel: 'Gem indtastninger lokalt på denne enhed (standard: fra)',
    saveLocalBtn: 'Gem lokalt',
    clearSavedBtn: 'Slet gemte data',
    updates: 'Opdateringer & offline',
    updateBtn: 'Opdatér app',
    browserUpdates: 'Appen tjekker automatisk for opdateringer, når du er online.',
    downloadOffline: 'Download offline-HTML',
    downloadHelp: 'Gem én samlet HTML-fil, der virker 100 % uden internet.',
    fixedVersion: 'Offline-enkeltfil · ingen eksterne forbindelser.',
    author: "TaiOne lyder som Taiwan. Hvis disse små værktøjer gør din dag lidt lettere, håber jeg, de bringer Taiwan lidt tættere på dit hjerte.",
    shareApp: "Del denne app"
  },
  en: {
    appTitle: 'Denmark Medicine Subsidy & CTR',
    regionBadge: 'DK · 2026 § 146',
    langToggleLabel: 'DA',
    lawReviewText: 'Notice: The 2026 statutory window (2026-01-01 to 2026-12-31) is ending or has passed. New 2027 Lægemiddelstyrelsen thresholds (DKK 4,975 cap) apply from 2027-01-01.',
    storageRecoveryMsg: 'Saved local data was unreadable or invalid. Defaults are active.',
    storageRecoverBtn: 'Reset saved data',
    storageConflictMsg: 'Local storage is now owned by another tab. Saving in this tab is paused.',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    reset: 'Reset',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Your Out-of-Pocket for This Purchase (2026)',
    statusBelow: 'Below 100% Cap',
    statusCapReached: '100% Cap Reached',
    statusInvalid: 'Invalid Input',
    barOopLabel: 'Pay today',
    barSubsidyLabel: 'Public subsidy',
    barNewCtrLabel: 'New CTR balance',
    barRemainLabel: 'Left to 100%',
    kpiSubsidyLabel: 'Public Subsidy',
    kpiNewCtrLabel: 'New CTR Balance',
    kpiBrandDiffLabel: 'Brand Diff (100% OOP)',
    kpiRemainLabel: 'CTR Left to 100% Cap',
    compareTitle: 'CTR Breakdown (Sundhedsloven § 146 & § 150)',
    traceLabel: 'Active rule',
    rowPeriodLabel: '1-Year CTR Period',
    rowOopBeforeLabel: 'Cum. OOP Before Purchase',
    rowOopAfterLabel: 'Cum. OOP After Purchase',
    rowNextRateLabel: 'Next-Krone Subsidy Rate',
    rowHenstandLabel: 'Henstandsordning (est./mo)',
    copySummary: 'Copy Summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    inputsTitle: 'CTR Period, Balance & Purchase',
    presetMid: 'Adult · Mid',
    presetBrand: 'Brand Diff',
    presetCap: '100% Cap',
    presetChild: 'Child < 18',
    ageGroupLabel: 'Age at Start of CTR Period (§ 146(4))',
    ageAdultOption: '18 or older (0% start)',
    ageChildOption: 'Under 18 (60% start)',
    periodStartLabel: 'CTR Period Start Date (YYYY-MM-DD)',
    purchaseDateLabel: 'Purchase Date in 2026 (YYYY-MM-DD)',
    priorCtrLabel: 'Prior CTR Balance (DKK)',
    tilskudsprisLabel: 'Tilskudspris — Reference (DKK)',
    retailPriceLabel: 'Pharmacy Retail Price (DKK)',
    tiersSummaryTitle: '2026 Statutory CTR Tiers (Lægemiddelstyrelsen)',
    tierAdultNote: 'Adult ≥ 18: 0–1,135 (0%) · 1,135–1,910 (50%) · 1,910–4,155 (75%) · 4,155–22,596 (85%) · >22,596 kr. (100%; tier sum 4,849.90 kr., published cap 4,850 kr.).',
    tierChildNote: 'Child < 18: 0–1,910 (60%) · 1,910–4,155 (75%) · 4,155–27,653 (85%) · >27,653 kr. (100%; tier sum 4,849.95 kr., published cap 4,850 kr.).',
    legalNote: '2026 reference estimate (Sundhedsloven §§ 146 & 150). Only tilskudspris enters CTR; voluntary brand price difference is always 100% OOP. Excludes CTR-C medical cannabis, municipal helbredstillæg, individual grants (§ 145/§ 151/§ 148), and bidirectional CTR adjustments (§ 149).',
    crossYearNotice: 'Cross-year CTR period (started in 2025): Cumulative OOP before/after is shown as a 2026-schedule-equivalent estimate because 2025 purchases were settled under 2025 tiers.',
    henstandNotice: 'Henstandsordning (BEK 370/2023): Est. DKK 404.17/mo (DKK 404 headline; 0% interest/fees, single-pharmacy agreement, end-of-period settlement).',
    errInvalidInput: 'Please fix invalid inputs (numbers with up to 2 decimals and valid ISO dates).',
    errRetailBelowTilskud: 'Retail price cannot be lower than reference price (tilskudspris).',
    errPurchaseOut2026: 'Purchase date must fall within 2026 (2026-01-01 to 2026-12-31).',
    errPurchaseBeforeStart: 'Purchase date cannot be earlier than the CTR period start date.',
    errPeriodExpired: 'The 1-year CTR period has expired by this purchase date. Start a new period with DKK 0.00 balance.',
    errInvalidPeriodStart: 'CTR period start date must be valid (2025-01-02 to 2026-12-31).',
    errOutOfWindow: 'This calculator is valid only for calendar year 2026 (2026-01-01 to 2026-12-31).',
    errCorruptStorage: 'Saved local data is invalid. Click "Reset saved data" to continue.',
    errInvalidHash: 'The shared link contains invalid parameters. Edit any field or click Reset.',
    toastReset: 'Defaults restored',
    undoBtn: 'Undo',
    copied: 'Summary copied',
    csvDownloaded: 'CSV downloaded',
    shareCopied: 'Link copied',
    shareFailed: 'Copy failed',
    toastSavedClear: 'Saved local data cleared',
    toastQuotaFail: 'Could not save locally (storage full or blocked)',
    toastSaveFailed: 'Local save failed — auto-save paused',
    toastClearFailed: 'Could not clear local data — please retry',
    helpTitle: 'Help, Official Sources (DK 2026) & Privacy',
    sourcesHeading: 'Official 2026 Statutory Sources',
    sourcesBody: 'Lægemiddelstyrelsen: Medicintilskudsgrænser 2026 (webpage updated 2026-12-08; 2027 PDF dated 2026-12-02), Det Centrale Tilskuds Register (CTR), and Tilskudspriser. Retsinformation: Sundhedsloven (LBK nr. 896 af 05/10/2026, §§ 145–151) and BEK nr. 370 af 02/04/2023 (Henstandsordning, §§ 2–9).',
    assumptionsHeading: 'Calculation Policy & Scope',
    assumptionsBody: 'Exact BigInt Danish øre arithmetic following official statutory integer CTR cutoffs (22,596 kr. adult / 27,653 kr. child <18; exact tier OOP sums 4,849.90 / 4,849.95 kr. vs published 4,850 kr. headline cap). Cumulative OOP rounds half-up to nearest øre (pharmacy POS rounding subsidy first may differ by ±0.01 kr. on half-øre boundaries). Henstandsordning is an estimate with end-of-period settlement.',
    saveLocalLabel: 'Save inputs locally on this device (default: off)',
    saveLocalBtn: 'Save locally',
    clearSavedBtn: 'Clear saved data',
    updates: 'Updates & Offline',
    updateBtn: 'Update app',
    browserUpdates: 'The app checks for updates automatically when online.',
    downloadOffline: 'Download offline HTML',
    downloadHelp: 'Save a single self-contained HTML file that works 100% offline.',
    fixedVersion: 'Single-file offline edition · zero external network calls.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  }
};

function matchLanguage(code) {
  const s = String(code || '').toLowerCase();
  if (s.startsWith('en')) return 'en';
  if (s.startsWith('da')) return 'da';
  return null;
}

function detectLanguage(list) {
  const arr = Array.isArray(list) ? list : [list];
  for (const item of arr) {
    const m = matchLanguage(item);
    if (m) return m;
  }
  return 'da';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}
