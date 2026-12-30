# LAW-SPEC — `dk-medicintilskud` (`Denmark` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `dk-medicintilskud`
- **Primary Model / Region**: `M20` (L2) · `DK` (`timeZone`: `Europe/Copenhagen`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Single-Year Statutory Reference (`2026`)*: Evaluates the 2026 Danish statutory progressive prescription-medicine reimbursement (*behovsafhængigt medicintilskud*) and automatic 100% subsidy tier (*kronikertilskud* / *egenbetalingsloft*) recorded in the Central Reimbursement Register (*Det Centrale Tilskudsregister — CTR*) under *Sundhedsloven* (`LBK nr. 896 af 05/10/2026`, `§§ 144–151`, especially `§ 146`, `§ 149 a`, `§ 150`, and `§ 151`), *Bekendtgørelse om henstandsordning* (`BEK nr. 370 af 02/04/2023`, `§§ 2–9`), and Lægemiddelstyrelsen's 2026 *medicintilskudsgrænser*.
  - *Scheduled 2027 Indexation Note*: Lægemiddelstyrelsen's 2027 announcement PDF is dated `2026-12-02` and the *Medicintilskudsgrænser* webpage was updated `2026-12-08` (effective `2027-01-01`: `1,160 / 1,955 / 4,260 kr.`, 100% CTR thresholds `23,201 kr.` adult / `28,371 kr.` child, published annual own-payment ceiling `4,975 kr.`). Those 2027 rates are NOT yet in force during `2026-01-01`–`2026-12-31` and are tracked via `reviewDue: 2026-12-31`.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `dk-ctr-medicintilskud-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`, *Sundhedsloven* `§§ 146, 149 a, 150, 151`, `BEK nr. 370 af 02/04/2023`, Lægemiddelstyrelsen 2026 *Medicintilskudsgrænser*):
    - **2026 Adult (`≥ 18` at start of CTR period) Official Statutory CTR Tiers (*tilskudspris*, `§ 146, stk. 2`)**:
      - `0.00 – 1,135.00 kr.`: **`0%`** subsidy (`100%` out-of-pocket; max `1,135.00 kr.` OOP).
      - `1,135.00 – 1,910.00 kr.`: **`50%`** subsidy (`50%` out-of-pocket; max `387.50 kr.` OOP in tier; cumulative `1,522.50 kr.`).
      - `1,910.00 – 4,155.00 kr.`: **`75%`** subsidy (`25%` out-of-pocket; max `561.25 kr.` OOP in tier; cumulative `2,083.75 kr.`).
      - `4,155.00 – 22,596.00 kr.` (width `18,441.00 kr.`): **`85%`** subsidy (`15%` out-of-pocket; max `2,766.15 kr.` OOP in tier; exact tier sum = **`4,849.90 kr.`**).
      - `> 22,596.00 kr.`: **`100%`** subsidy (`0%` out-of-pocket).
      - *Published Cap Reference Separation*: Lægemiddelstyrelsen's published headline *egenbetalingsloft* is `DKK 4,850` (a `0.10 kr.` rounding artifact from `§ 149 a` whole-krone annual indexation of the `22,596 kr.` CTR cutoff). This model strictly follows the statutory integer CTR cutoff (`22,596.00 kr.`) for tier evaluation and reports the published `4,850.00 kr.` headline cap separately.
    - **2026 Child (`< 18` at start of CTR period) Official Statutory CTR Tiers (*tilskudspris*, `§ 146, stk. 3`)**:
      - `0.00 – 1,910.00 kr.` (combining `0 – 1,135 kr.` and `1,135 – 1,910 kr.`): **`60%`** subsidy (`40%` out-of-pocket; max `764.00 kr.` OOP).
      - `1,910.00 – 4,155.00 kr.`: **`75%`** subsidy (`25%` out-of-pocket; max `561.25 kr.` OOP in tier; cumulative `1,325.25 kr.`).
      - `4,155.00 – 27,653.00 kr.` (width `23,498.00 kr.`): **`85%`** subsidy (`15%` out-of-pocket; max `3,524.70 kr.` OOP in tier; exact tier sum = **`4,849.95 kr.`**).
      - `> 27,653.00 kr.`: **`100%`** subsidy (`0%` out-of-pocket).
      - *Published Cap Reference Separation*: Exact tier sum up to `27,653.00 kr.` is `4,849.95 kr.` (`0.05 kr.` below Lægemiddelstyrelsen's published `4,850 kr.` headline cap).
    - **Age Determination Rule (`§ 146, stk. 4`)**: Whether `< 18` or `≥ 18` applies is locked to the patient's age **on `periodStartDate`** (*ved starten af din tilskudsperiode*); turning 18 mid-period keeps the `< 18` schedule until `periodEndDate`.
    - **Reference Price (*Tilskudspris*, `§ 150`) vs Retail Price (*Udsalgspris*)**: Only *tilskudspris* enters CTR and qualifies for subsidy. Voluntary brand-name *prisforskel* (`retailPrice - tilskudspris`) is **100% out-of-pocket**, NEVER enters CTR, and STILL applies even after reaching the 100% tier (unless the doctor applies for and Lægemiddelstyrelsen approves *forhøjet tilskud* under `§ 151`; note *"Ej S"* on a prescription does NOT automatically grant *forhøjet tilskud*).
    - **Rolling 1-Year CTR Period & Cross-Year Purchase Date Semantics (`§ 146, stk. 1` & `§ 149 a`)**:
      - Each CTR period starts on `periodStartDate` (first subsidizable purchase after prior period expired) and ends inclusively on `periodEndDate = periodStartDate + 1 calendar year - 1 day` (e.g., `2026-01-10` → `2027-01-09`; leap-day `2024-02-29` → `2025-02-28`).
      - `purchaseDate` MUST fall within `2026-01-01`..`2026-12-31` AND within `[periodStartDate, periodEndDate]`. Valid cross-year periods starting in **2025** (e.g., `2025-06-01`..`2026-05-31`) are accepted for 2026 purchases; 2027 purchases or expired-period purchases are rejected. For cross-year periods (`periodStartDate < 2026-01-01`), cumulative OOP figures are explicitly labeled as 2026-schedule-equivalent estimates (historical 2025 purchases were settled at 2025 rates).
    - **Pharmacy Installment Plan (*Henstandsordning*, `BEK nr. 370 af 02/04/2023 §§ 2–9`)**: Voluntary written agreement with a single pharmacy (available to citizens who hit 100% subsidy in the prior period or are expected to reach high spend), `0%` interest and `DKK 0` fees, dividing the published `DKK 4,850` ceiling into 12 estimated monthly installments (`DKK 404.17/mo` rounded average; LMS reference `404 kr./mo`; `12 × 404.17 = 4,850.04 kr.`) subject to **end-of-period reconciliation (*slutafregning*)**.
  - **Scope Exclusions**: Medical cannabis pilot register (*CTR-C*, separate `50%` up to `20,000 kr.` / `0%` above `20,000 kr.`), municipal pensioner *helbredstillæg* (means-tested supplement up to 85% of eligible remaining OOP via `borger.dk`), individual doctor-applied grant eligibility decisions (*enkelttilskud* under `§ 145` — note approved drugs enter regular CTR and may be retroactive up to 180 days; *forhøjet tilskud* under `§ 151`; *terminaltilskud* under `§ 148`), non-subsidized OTC/prescription medicines, EU/EEA cross-border reimbursement claims, bidirectional (positive and negative) CTR *udligningsbeløb* and retroactive adjustments (`§ 149`), and post-`2026-12-31` purchases under 2027 thresholds.
  - **Input Validation**: Refuse calculation and retract outputs on negative/non-numeric amounts (`priorCtrBalance < 0`, `tilskudspris < 0`, `retailPrice < 0`), impossible pricing (`retailPrice < tilskudspris`), invalid ISO dates (`periodStartDate` or `purchaseDate`), `purchaseDate` outside `2026-01-01`..`2026-12-31`, `purchaseDate < periodStartDate`, or `purchaseDate > periodEndDate` (expired CTR period).
- **Review**: Independently audited against Lægemiddelstyrelsen (`laegemiddelstyrelsen.dk`), Retsinformation (`retsinformation.dk`), `borger.dk`, and `sundhed.dk` + Codex R0 dual-audit (`01a2c79d-0edd-7732-aaa7-e3526161a58c`). All P0/P1/P2 findings resolved.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Lægemiddelstyrelsen (`laegemiddelstyrelsen.dk`) — *Medicintilskudsgrænser* (Official 2026 & 2027 CTR bracket tables for adults `≥ 18` and children `< 18`, integer 100% CTR thresholds `22,596` / `27,653 kr.`, `4,850 kr.` published cap, *henstandsordning* `404 kr./mo` 0%-fee rule; webpage updated `2026-12-08`; 2027 announcement PDF dated `2026-12-02` at https://laegemiddelstyrelsen.dk/da/tilskud/tilskudsgraenser/~/media/7368886C20974C36945587E6D8BEE25C.ashx) | `2026-01-01` – `2026-12-31` | `in-force` | https://laegemiddelstyrelsen.dk/da/tilskud/tilskudsgraenser/ |
| S2 | Lægemiddelstyrelsen (`laegemiddelstyrelsen.dk`) — *Det Centrale Tilskuds Register (CTR)* (Rolling 1-year *tilskudsperiode* starting on first purchase, CTR balance tracking via pharmacy receipt / `fmk-online.dk`, separation of medical cannabis *CTR-C*, technical reporting specs at https://laegemiddelstyrelsen.dk/da/tilskud/det-centrale-tilskudsregister/tekniske-forskrifter-for-indberetning/) | `2026-01-01` – `2026-12-31` | `in-force` | https://laegemiddelstyrelsen.dk/da/tilskud/det-centrale-tilskudsregister/ |
| S3 | Lægemiddelstyrelsen (`laegemiddelstyrelsen.dk`) — *Tilskudspriser til medicin* (Reference-price *tilskudspris* vs retail price *udsalgspris*, 100% out-of-pocket brand-name *prisforskel* excluded from CTR and annual cap, official 200/300/600 kr. worked example) | `2026-01-01` – `2026-12-31` | `in-force` | https://laegemiddelstyrelsen.dk/da/tilskud/tilskudsgraenser/tilskudspriser/ |
| S4 | Retsinformation (`retsinformation.dk`) — *Bekendtgørelse af sundhedsloven*, **LBK nr. 896 af 05/10/2026** (Afsnit X *Tilskud til lægemidler*: **§ 145** *enkelttilskud*, **§ 146** progressive CTR tiers, 1-year period & `<18` lock, **§ 148** *terminaltilskud*, **§ 149** bidirectional CTR reconciliation, **§ 149 a** annual *satsregulering*, **§ 150** *tilskudspris*, **§ 151** *forhøjet tilskud*; prior consolidation LBK nr. 275 af 12/03/2025 at https://www.retsinformation.dk/eli/lta/2025/275) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.retsinformation.dk/eli/lta/2026/896 |
| S5 | Retsinformation (`retsinformation.dk`) — *Bekendtgørelse om henstandsordning*, **BEK nr. 370 af 02/04/2023**, `§§ 2–9` (Eligibility, single-pharmacy written agreement, 12 monthly installments, zero interest/fees, end-of-period settlement *slutafregning*) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.retsinformation.dk/eli/lta/2023/370 |
| S6 | Lægemiddelstyrelsen (`laegemiddelstyrelsen.dk`) — *Individuelle tilskud* (*Enkelttilskud* `§ 145`, *Forhøjet tilskud* `§ 151`, *Terminaltilskud* `§ 148`), plus `borger.dk` *Helbredstillæg* (https://www.borger.dk/pension-og-efterloen/tillaeg-til-folke--og-foertidspension/helbredstillaeg) and `sundhed.dk` *Tilskud til medicin* (https://www.sundhed.dk/borger/patienthaandbogen/sociale-ydelser/tilskuds-og-stoettemuligheder-efter-serviceloven-mv/tilskud-til-medicin/) | `2026-01-01` – `2026-12-31` | `in-force` | https://laegemiddelstyrelsen.dk/da/tilskud/individuelle-tilskud/ |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (`2026`)

| Parameter | `2026` Statutory Value | Exact `BigInt` Øre (`1 kr. = 100n`) | Statutory Basis |
|---|---|---|---|
| **Effective Calendar Year** | `2026-01-01` to `2026-12-31` | — | S1, S4 |
| **Adult (`≥ 18`) Tier 1 (`0%` subsidy / `100%` OOP)** | `DKK 0.00 – 1,135.00` | `0n` .. `113500n` | S1, S4 (`§ 146, stk. 2`) |
| **Adult (`≥ 18`) Tier 2 (`50%` subsidy / `50%` OOP)** | `DKK 1,135.00 – 1,910.00` | `113500n` .. `191000n` | S1, S4 (`§ 146, stk. 2`) |
| **Adult (`≥ 18`) Tier 3 (`75%` subsidy / `25%` OOP)** | `DKK 1,910.00 – 4,155.00` | `191000n` .. `415500n` | S1, S4 (`§ 146, stk. 2`) |
| **Adult (`≥ 18`) Tier 4 (`85%` subsidy / `15%` OOP)** | `DKK 4,155.00 – 22,596.00` | `415500n` .. `2259600n` | S1, S4 (`§ 146, stk. 2`) |
| **Adult (`≥ 18`) Tier 5 (`100%` subsidy / `0%` OOP)** | `> DKK 22,596.00` *(exact tier OOP sum: `4,849.90 kr.`)* | `> 2259600n` (`tierMaxOop: 484990n`) | S1, S4 (`§ 146, stk. 2`) |
| **Child (`< 18`) Tier 1 (`60%` subsidy / `40%` OOP)** | `DKK 0.00 – 1,910.00` *(0–1,135 & 1,135–1,910)* | `0n` .. `191000n` | S1, S4 (`§ 146, stk. 3`) |
| **Child (`< 18`) Tier 2 (`75%` subsidy / `25%` OOP)** | `DKK 1,910.00 – 4,155.00` | `191000n` .. `415500n` | S1, S4 (`§ 146, stk. 3`) |
| **Child (`< 18`) Tier 3 (`85%` subsidy / `15%` OOP)** | `DKK 4,155.00 – 27,653.00` | `415500n` .. `2765300n` | S1, S4 (`§ 146, stk. 3`) |
| **Child (`< 18`) Tier 4 (`100%` subsidy / `0%` OOP)** | `> DKK 27,653.00` *(exact tier OOP sum: `4,849.95 kr.`)* | `> 2765300n` (`tierMaxOop: 484995n`) | S1, S4 (`§ 146, stk. 3`) |
| **Published Annual Cap Reference (*Egenbetalingsloft*)** | **`DKK 4,850.00`** *(headline cap; `0.10`/`0.05 kr.` indexation rounding vs tier sum)* | `485000n` | S1, S4 (`§ 149 a`) |
| **Brand-Name Price Difference (*Prisforskel*)** | `100%` out-of-pocket; excluded from CTR & cap | `retailPriceOere - tilskudsprisOere` | S3, S4 (`§ 150`) |
| **Henstandsordning Monthly Estimate (`4,850 / 12`)** | **`DKK 404.17 / mo`** est. *(LMS headline `404 kr./mo`; `0%` interest/fees; year-end settlement)* | `40417n` | S1, S5 (`§§ 2–9`) |

### 3.2 Formula, Calculation Order & Exact BigInt Rational Rounding

All monetary arithmetic uses **exact `BigInt` integer Danish øre** (`DKK 1.00 = 100n`; zero IEEE-754 floats).

1. **Explicit Øre Rounding Policy (Modeling Assumption)**:
   - `roundHalfUpOere(num, den) = (num * 2n + den) / (den * 2n)` for `num >= 0n, den > 0n` (half-up to nearest øre).
   - *Model Policy*: Cumulative subsidizable OOP is rounded half-up to the nearest øre from the exact rational numerator over `100n`, and marginal purchase OOP is `oopAfter - oopBefore` with `subsidy = tilskudspris - subsidizableOop`. Because *Sundhedsloven* `§ 146` does not mandate OOP-first vs subsidy-first per-transaction øre rounding, pharmacy POS settlement on an exact `0.5 øre` boundary (e.g., `DKK 33.50 × 15% = 5.025 kr.`) may differ by `±0.01 kr.` (`5.03 / 28.47` vs `5.02 / 28.48`).
2. **Cumulative Subsidizable Out-of-Pocket Function `cumSubsidizableOopOere(ctrOere, isChild)`**:
   - Official statutory 100% CTR threshold: `ctrCapThresholdOere = isChild ? 2765300n : 2259600n`.
   - Clamp CTR input to the official 100% threshold: `c = ctrOere > ctrCapThresholdOere ? ctrCapThresholdOere : ctrOere`.
   - **Adult (`isChild === false`)**:
     - `b1 = min(c, 113500n)` (`100%` OOP)
     - `b2 = max(0n, min(c, 191000n) - 113500n)` (`50%` OOP)
     - `b3 = max(0n, min(c, 415500n) - 191000n)` (`25%` OOP)
     - `b4 = max(0n, c - 415500n)` (`15%` OOP; max `1844100n` → `276615n` øre)
     - Return `roundHalfUpOere(b1 * 100n + b2 * 50n + b3 * 25n + b4 * 15n, 100n)` (exact max = `484990n` = `DKK 4,849.90` at `ctrOere >= 2259600n`).
   - **Child (`isChild === true`)**:
     - `b1 = min(c, 191000n)` (`40%` OOP)
     - `b2 = max(0n, min(c, 415500n) - 191000n)` (`25%` OOP)
     - `b3 = max(0n, c - 415500n)` (`15%` OOP; max `2349800n` → `352470n` øre)
     - Return `roundHalfUpOere(b1 * 40n + b2 * 25n + b3 * 15n, 100n)` (exact max = `484995n` = `DKK 4,849.95` at `ctrOere >= 2765300n`).
3. **Marginal Purchase Calculation (`priorCtrOere`, `tilskudsprisOere`, `retailPriceOere`)**:
   - `newCtrOere = priorCtrOere + tilskudsprisOere` (only *tilskudspris* increments CTR!).
   - `oopBeforeOere = cumSubsidizableOopOere(priorCtrOere, isChild)`.
   - `oopAfterOere = cumSubsidizableOopOere(newCtrOere, isChild)`.
   - `subsidizableOopOere = oopAfterOere - oopBeforeOere`.
   - `subsidyOere = tilskudsprisOere - subsidizableOopOere`.
   - `brandDiffOere = retailPriceOere - tilskudsprisOere` (validated `>= 0n`; 100% OOP, excluded from CTR & 100% tier).
   - `totalPurchaseOopOere = subsidizableOopOere + brandDiffOere`.
   - `capReached = newCtrOere >= ctrCapThresholdOere` (unified single source of truth!).
   - `tierMaxOopOere = isChild ? 484995n : 484990n`.
   - `remainingCtrToCapOere = capReached ? 0n : ctrCapThresholdOere - newCtrOere`.
   - `remainingOopToCapOere = capReached ? 0n : tierMaxOopOere - oopAfterOere`.
4. **Rolling 1-Year CTR Period & Purchase Date Validation (`periodStartDate`, `purchaseDate`)**:
   - Inclusive end date `periodEndDate = periodStartDate + 1 calendar year - 1 day` (leap-day `2024-02-29` → `2025-02-28`).
   - Require `2026-01-01 <= purchaseDate <= 2026-12-31` AND `periodStartDate <= purchaseDate <= periodEndDate`.
   - `isCrossYearPeriod = periodStartDate < '2026-01-01'` (flags that prior-year CTR spend occurred under 2025 thresholds; cumulative OOP is reported as a 2026-schedule-equivalent estimate).
5. **Henstandsordning Estimate (`BEK nr. 370 af 02/04/2023`)**:
   - `publishedEgenbetalingsloftOere = 485000n` (`DKK 4,850.00`).
   - `henstandMonthlyEstOere = roundHalfUpOere(485000n, 12n)` = `40417n` (`DKK 404.17/mo` estimate; `12 × 404.17 = 4,850.04 kr.`, reconciled at year-end *slutafregning*; LMS headline `404 kr./mo`).

### 3.3 Eligibility, Exceptions & Exclusions

- **Age Group Lock (`§ 146, stk. 4`)**: Locked to patient age on `periodStartDate`. Turning 18 mid-period retains `< 18` tiers until `periodEndDate`; being 18 on `periodStartDate` uses `≥ 18` tiers.
- **Generic Substitution & *Forhøjet tilskud* (`§§ 150–151`)**: Pharmacies offer the cheapest synonymous product; declining incurs 100% OOP *prisforskel*. Only an approved `§ 151` *forhøjet tilskud* grant (doctor-applied, Lægemiddelstyrelsen-approved) raises the subsidizable basis; *"Ej S"* alone does not.
- **Exclusions**: Medical cannabis (*CTR-C*), municipal *helbredstillæg* (`borger.dk`), individual grant eligibility decisions (*enkelttilskud* `§ 145` [approved drugs enter CTR, up to 180d retroactive], *forhøjet tilskud* `§ 151`, *terminaltilskud* `§ 148`), non-subsidized drugs, EU/EEA foreign claims, bidirectional CTR *udligningsbeløb* (`§ 149`), and post-`2026-12-31` purchases under 2027 thresholds.
- **Evidence Discrepancy Note**: Lægemiddelstyrelsen's webpage S1 worked example contains an editorial typo printing `755,00` in the `27.02.2026` *Tilskudspris* column while `Saldo før = 1.135,00`, `Saldo efter = 1.910,00` (`Δ = 775,00`), and `Egenbetaling = 387,50` (`775 × 50%`); the true tier width is `775.00 kr.`.

---

## 4. Independent Ground-Truth Spot Checks（12 筆獨立推導算例，含官方價格對照與全邊界）

> Independently derived from Section 2–3 primary statutory tables (Case 3 mirrors LMS's official *Tilskudspriser* example C):

1. **Case 1 (Adult, Fresh CTR Period `0 kr.`, Within 0% Tier)**: `isChild = false`, `periodStartDate = 2026-01-10`, `purchaseDate = 2026-01-10`, `priorCtrBalance = DKK 0.00`, `tilskudspris = DKK 800.00`, `retailPrice = DKK 800.00` → `newCtrBalance = DKK 800.00`, `subsidizableOop = DKK 800.00`, `subsidy = DKK 0.00`, `totalPurchaseOop = DKK 800.00`, `capReached = false`, `remainingCtrToCap = DKK 21,796.00`, `remainingOopToCap = DKK 4,049.90`, `periodEndDate = 2027-01-09`.
2. **Case 2 (Adult, Single Purchase Spanning 0% → 50% → 75% Tiers)**: `isChild = false`, `priorCtrBalance = DKK 1,000.00`, `tilskudspris = DKK 1,500.00`, `retailPrice = DKK 1,500.00` → `newCtrBalance = DKK 2,500.00`, `oopBefore = DKK 1,000.00`, `oopAfter = 1,135.00 + 387.50 + 147.50 = DKK 1,670.00` → `subsidizableOop = DKK 670.00`, `subsidy = DKK 830.00`, `totalPurchaseOop = DKK 670.00`, `remainingCtrToCap = DKK 20,096.00`.
3. **Case 3 (Adult, Brand-Name Prisforskel — Mirrors LMS Official Tilskudspriser Example C)**: `isChild = false`, `priorCtrBalance = DKK 1,135.00`, `tilskudspris = DKK 200.00`, `retailPrice = DKK 600.00` → `newCtrBalance = DKK 1,335.00` (NOT `1,735.00`), `subsidizableOop = DKK 100.00`, `subsidy = DKK 100.00`, `brandDiff = DKK 400.00`, `totalPurchaseOop = DKK 500.00`.
4. **Case 4 (Adult, Crossing Statutory 22,596 kr. 100% Cap)**: `isChild = false`, `priorCtrBalance = DKK 20,000.00`, `tilskudspris = DKK 5,000.00`, `retailPrice = DKK 5,000.00` → `newCtrBalance = DKK 25,000.00`, `oopBefore = 2,083.75 + 15,845×15% = DKK 4,460.50`, `oopAfter = DKK 4,849.90` (capped at statutory `22,596.00 kr.` CTR) → `subsidizableOop = DKK 389.40`, `subsidy = DKK 4,610.60`, `capReached = true`, `remainingCtrToCap = DKK 0.00`, `remainingOopToCap = DKK 0.00`.
5. **Case 5 (Adult, Already Above 22,596 kr. Cap + Brand-Name Prisforskel Still Paid OOP)**: `isChild = false`, `priorCtrBalance = DKK 25,000.00`, `tilskudspris = DKK 1,200.00`, `retailPrice = DKK 1,450.00` → `newCtrBalance = DKK 26,200.00`, `subsidizableOop = DKK 0.00`, `subsidy = DKK 1,200.00`, `brandDiff = DKK 250.00`, `totalPurchaseOop = DKK 250.00`, `capReached = true`.
6. **Case 6 (Child Under 18 at Period Start, Fresh CTR `0 kr.`, 60% Tier)**: `isChild = true`, `priorCtrBalance = DKK 0.00`, `tilskudspris = DKK 1,000.00`, `retailPrice = DKK 1,000.00` → `newCtrBalance = DKK 1,000.00`, `subsidizableOop = DKK 400.00`, `subsidy = DKK 600.00`, `capReached = false`, `remainingCtrToCap = DKK 26,653.00`, `remainingOopToCap = DKK 4,449.95`.
7. **Case 7 (Child Under 18, Spanning 60% → 75% → 85% Tiers)**: `isChild = true`, `priorCtrBalance = DKK 1,500.00`, `tilskudspris = DKK 3,500.00`, `retailPrice = DKK 3,500.00` → `newCtrBalance = DKK 5,000.00`, `oopBefore = DKK 600.00`, `oopAfter = 764.00 + 561.25 + 126.75 = DKK 1,452.00` → `subsidizableOop = DKK 852.00`, `subsidy = DKK 2,648.00`.
8. **Case 8 (Child Under 18, Crossing Statutory 27,653 kr. 100% Cap)**: `isChild = true`, `priorCtrBalance = DKK 27,000.00`, `tilskudspris = DKK 1,000.00`, `retailPrice = DKK 1,000.00` → `newCtrBalance = DKK 28,000.00`, `oopBefore = 1,325.25 + 22,845×15% = DKK 4,752.00`, `oopAfter = DKK 4,849.95` (capped at statutory `27,653.00 kr.` CTR) → `subsidizableOop = DKK 97.95`, `subsidy = DKK 902.05`, `capReached = true`, `remainingCtrToCap = DKK 0.00`.
9. **Case 9 (Adult Exact Boundary Minus/At/Plus 1 Øre Around 22,596.00 kr.)**: `isChild = false`, `priorCtrBalance = DKK 22,595.00` (`oopBefore = DKK 4,849.75`), purchase `+0.99 kr.` → `newCtr = 22,595.99`, `capReached = false`, `remainingCtrToCap = DKK 0.01`, `oopAfter = DKK 4,849.90` (`subsidizableOop = 0.15 kr.`); at `priorCtr = 22,595.99`, purchase `+0.01 kr.` → `newCtr = 22,596.00`, `capReached = true`, `remainingCtrToCap = DKK 0.00`, `subsidizableOop = 0.00 kr.`; at `priorCtr = 22,596.00`, purchase `+0.01 kr.` → `newCtr = 22,596.01`, `capReached = true`, `subsidizableOop = 0.00 kr.`, `subsidy = 0.01 kr.`.
10. **Case 10 (Child Exact Boundary Minus/At/Plus 1 Øre Around 27,653.00 kr.)**: `isChild = true`, `priorCtrBalance = DKK 27,652.00` (`oopBefore = DKK 4,849.80`), purchase `+0.99 kr.` → `newCtr = 27,652.99`, `capReached = false`, `remainingCtrToCap = DKK 0.01`, `oopAfter = DKK 4,849.95` (`subsidizableOop = 0.15 kr.`); purchase to `27,653.00` → `capReached = true`, `remainingCtrToCap = DKK 0.00`; purchase `+0.01 kr.` to `27,653.01` → `subsidizableOop = 0.00 kr.`, `subsidy = 0.01 kr.`.
11. **Case 11 (Cross-Year 2025→2026 Active CTR Period)**: `isChild = false`, `periodStartDate = 2025-06-01`, `purchaseDate = 2026-03-15` (`periodEndDate = 2026-05-31`, `isCrossYearPeriod = true`), `priorCtrBalance = DKK 3,000.00`, `tilskudspris = DKK 1,500.00`, `retailPrice = DKK 1,500.00` → `newCtrBalance = DKK 4,500.00`, `oopBefore (2026-equiv) = DKK 1,795.00`, `oopAfter (2026-equiv) = DKK 2,135.50` → `subsidizableOop = DKK 340.50` (`1,155×25% = 288.75` + `345×15% = 51.75`), `subsidy = DKK 1,159.50`.
12. **Case 12 (Half-Øre Model Policy Boundary + Henstandsordning Settlement Note)**: `isChild = false`, `priorCtrBalance = DKK 4,155.00` (`oopBefore = DKK 2,083.75`), `tilskudspris = DKK 33.50`, `retailPrice = DKK 33.50` → under OOP-first half-up policy, `roundHalfUp(3350×15, 100) = 503n` øre → `subsidizableOop = DKK 5.03`, `subsidy = DKK 28.47` (noting `±0.01 kr.` POS sensitivity vs subsidy-first rounding `5.02 / 28.48`); *henstandsordning* estimate = `DKK 404.17/mo` (`12 × 404.17 = DKK 4,850.04` reconciled at year-end *slutafregning*).

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research + Codex R0 dual-audit (`01a2c79d-0edd-7732-aaa7-e3526161a58c`) fixes: aligned 100% CTR cutoff to official integer statutory thresholds (`22,596 kr.` adult / `27,653 kr.` child) separating published `4,850 kr.` cap reference (`4,849.90` / `4,849.95 kr.` exact tier sums), documented øre half-up rounding as explicit model policy with `±0.01 kr.` POS note, added `purchaseDate` & 2025→2026 cross-year period semantics, reclassified *henstandsordning* as estimate with `BEK nr. 370` settlement/eligibility rules, added `§ 151` / `§ 145` / bidirectional `§ 149` *udligningsbeløb* & LMS `2026-12-02` PDF vs `2026-12-08` web dates, expanded to 12 boundary spot checks | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6 | Updated `docs/LAW-SPEC.md`, promoted to `R0-VERIFIED`; cleared for build |
| `2026-12-30` | Lægemiddelstyrelsen published 2027 *Medicintilskudsgrænser* (PDF `2026-12-02`, web `2026-12-08`: `1,160 / 1,955 / 4,260 kr.`, 100% CTR `23,201` / `28,371 kr.`, published cap `4,975 kr.`, effective `2027-01-01`) | `enacted-future-scheduled` | S1 | Documented in Section 1; pinned `Active Law Window` to `2026-01-01`–`2026-12-31` with `reviewDue: 2026-12-31` |
