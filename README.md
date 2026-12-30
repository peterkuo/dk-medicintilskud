# Medicintilskud & CTR-beregner 2026 (`dk-medicintilskud`)

Exact BigInt Danish øre calculator for **Denmark 2026 prescription medicine reimbursement (*Medicintilskud / CTR*)** under *Sundhedsloven* (`LBK nr. 896 af 05/10/2026`, `§§ 145–151`) and *Lægemiddelstyrelsen*'s 2026 *medicintilskudsgrænser*.

- **Adult (`≥ 18` at CTR period start)**: `0%` (`0–1,135 kr.`), `50%` (`1,135–1,910 kr.`), `75%` (`1,910–4,155 kr.`), `85%` (`4,155–22,596 kr.`), `100%` (`> 22,596 kr.`; tier sum `4,849.90 kr.`, published headline cap `4,850 kr.`).
- **Child (`< 18` at CTR period start)**: `60%` (`0–1,910 kr.`), `75%` (`1,910–4,155 kr.`), `85%` (`4,155–27,653 kr.`), `100%` (`> 27,653 kr.`; tier sum `4,849.95 kr.`, published headline cap `4,850 kr.`).
- **Tilskudspris vs Prisforskel (`§ 150`)**: Only *tilskudspris* enters CTR; voluntary brand difference is 100% out-of-pocket even past 100% cap.
- **Rolling 1-Year CTR Period (`§ 146`)**: Supports cross-year `2025 → 2026` periods and validates expiry & 2026 purchase window.
- **100% Offline**: Zero external network calls; strict SHA-256 CSP single-file `offline.html`.
