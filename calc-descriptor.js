'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "dk-medicintilskud",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "DK",
    "jurisdiction": "Denmark",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Lægemiddelstyrelsen & Indenrigs- og Sundhedsministeriet — Sundhedsloven (LBK nr. 896 af 05/10/2026) §§ 145–151, BEK nr. 370 af 02/04/2023 (Henstandsordning)",
    "officialUrl": "https://laegemiddelstyrelsen.dk/da/tilskud/tilskudsgraenser/",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Copenhagen",
    "sources": [
      "laegemiddelstyrelsen.dk — Medicintilskudsgrænser 2026 (0–1.135 / 1.135–1.910 / 1.910–4.155 / >4.155 kr.; 100 % ved >22.596 kr. voksen / >27.653 kr. barn <18; offentliggjort egenbetalingsloft 4.850 kr.; opdateret 2026-12-08; 2027-PDF dateret 2026-12-02).",
      "retsinformation.dk — Bekendtgørelse af sundhedsloven, LBK nr. 896 af 05/10/2026 (§ 146 tilskudstrappe, 1-årig tilskudsperiode og alderslås ved periodestart; § 149 udligning; § 149 a satsregulering; § 150 tilskudspris; § 151 forhøjet tilskud).",
      "laegemiddelstyrelsen.dk — Det Centrale Tilskuds Register (CTR) og Tilskudspriser til medicin (kun tilskudsprisen tæller i CTR; frivillig prisforskel betales 100 % selv).",
      "retsinformation.dk — Bekendtgørelse om henstandsordning, BEK nr. 370 af 02/04/2023 §§ 2–9 (12 månedlige rater uden renter eller gebyrer med slutafregning)."
    ],
    "exclusions": [
      "Excludes medical cannabis pilot register (CTR-C, separate 50% up to 20,000 kr. / 0% above), municipal pensioner helbredstillæg (borger.dk), individual grant eligibility decisions (enkelttilskud § 145, forhøjet tilskud § 151, terminaltilskud § 148), non-subsidized drugs, EU/EEA claims, and bidirectional CTR reconciliation adjustments (udligningsbeløb § 149).",
      "Excludes post-2026-12-31 purchases under scheduled 2027 thresholds (1,160 / 1,955 / 4,260 kr.; 23,201 / 28,371 kr.; 4,975 kr. cap effective 2027-01-01).",
      "For cross-year CTR periods starting in 2025, cumulative OOP before/after is reported as a 2026-schedule-equivalent estimate because 2025 purchases were settled under 2025 thresholds."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt integer Danish øre (1 kr. = 100n; zero IEEE-754 floats) following official statutory integer CTR cutoffs (22,596.00 kr. adult / 27,653.00 kr. child; exact tier OOP sums 4,849.90 / 4,849.95 kr. vs published 4,850 kr. headline cap).",
      "Cumulative subsidizable OOP is rounded half-up to the nearest øre (OOP-first policy); pharmacy POS systems rounding subsidy first may differ by ±0.01 kr. on exact 0.5 øre boundaries.",
      "Henstandsordning monthly figure (404.17 kr./mo; LMS headline 404 kr./mo) is an estimate subject to eligibility, single-pharmacy agreement, and year-end settlement (slutafregning)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "dk-ctr-medicintilskud-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "dk2026"
    }
  ],
  "format": {
    "currency": "DKK",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "ageGroupAtStart",
      "type": "enum",
      "options": [
        "adult",
        "child"
      ],
      "default": "adult",
      "privacy": "public",
      "required": true
    },
    {
      "id": "periodStartDate",
      "type": "date",
      "min": "2025-01-02",
      "max": "2026-12-31",
      "default": "2026-01-10",
      "privacy": "private",
      "required": true
    },
    {
      "id": "purchaseDate",
      "type": "date",
      "min": "2026-01-01",
      "max": "2026-12-31",
      "default": "2026-06-15",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorCtrBalanceDkk",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "1000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "tilskudsprisDkk",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "1500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "retailPriceDkk",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "1500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "adultMidTier",
      "kind": "official",
      "values": {
        "ageGroupAtStart": "adult",
        "periodStartDate": "2026-01-10",
        "purchaseDate": "2026-06-15",
        "priorCtrBalanceDkk": "1000.00",
        "tilskudsprisDkk": "1500.00",
        "retailPriceDkk": "1500.00"
      }
    },
    {
      "id": "brandDiffExample",
      "kind": "official",
      "values": {
        "ageGroupAtStart": "adult",
        "periodStartDate": "2026-01-10",
        "purchaseDate": "2026-06-15",
        "priorCtrBalanceDkk": "1135.00",
        "tilskudsprisDkk": "200.00",
        "retailPriceDkk": "600.00"
      }
    },
    {
      "id": "adultChronicCap",
      "kind": "official",
      "values": {
        "ageGroupAtStart": "adult",
        "periodStartDate": "2026-01-10",
        "purchaseDate": "2026-09-20",
        "priorCtrBalanceDkk": "20000.00",
        "tilskudsprisDkk": "5000.00",
        "retailPriceDkk": "5000.00"
      }
    },
    {
      "id": "childUnder18",
      "kind": "official",
      "values": {
        "ageGroupAtStart": "child",
        "periodStartDate": "2026-02-01",
        "purchaseDate": "2026-06-15",
        "priorCtrBalanceDkk": "1500.00",
        "tilskudsprisDkk": "3500.00",
        "retailPriceDkk": "3500.00"
      }
    }
  ],
  "params": {
    "dk2026": {
      "tier1AdultOere": "113500",
      "tier2Oere": "191000",
      "tier3Oere": "415500",
      "adultCapCtrOere": "2259600",
      "childCapCtrOere": "2765300",
      "adultTierMaxOopOere": "484990",
      "childTierMaxOopOere": "484995",
      "publishedCapOere": "485000",
      "maxDkkOere": "50000000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "twelve",
      "op": "const",
      "value": {
        "int": "12"
      }
    },
    {
      "id": "fifteen",
      "op": "const",
      "value": {
        "int": "15"
      }
    },
    {
      "id": "twentyFive",
      "op": "const",
      "value": {
        "int": "25"
      }
    },
    {
      "id": "forty",
      "op": "const",
      "value": {
        "int": "40"
      }
    },
    {
      "id": "fifty",
      "op": "const",
      "value": {
        "int": "50"
      }
    },
    {
      "id": "sixty",
      "op": "const",
      "value": {
        "int": "60"
      }
    },
    {
      "id": "seventyFive",
      "op": "const",
      "value": {
        "int": "75"
      }
    },
    {
      "id": "eightyFive",
      "op": "const",
      "value": {
        "int": "85"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "daysIn2025",
      "op": "const",
      "value": {
        "int": "365"
      }
    },
    {
      "id": "anchor2025Jan1",
      "op": "const",
      "value": {
        "literal": "2025-01-01"
      }
    },
    {
      "id": "anchor2025Dec31",
      "op": "const",
      "value": {
        "literal": "2025-12-31"
      }
    },
    {
      "id": "spanFrom2025",
      "op": "date.days",
      "args": [
        "$n.anchor2025Jan1",
        "$in.periodStartDate"
      ],
      "includeStart": true,
      "includeEnd": false,
      "errorField": "periodStartDate"
    },
    {
      "id": "guardPeriodStartBounds",
      "op": "round.clamp",
      "args": [
        "$n.spanFrom2025.calendarDays"
      ],
      "hardMin": "1",
      "hardMax": "729",
      "errorField": "periodStartDate"
    },
    {
      "id": "isCrossYearPeriod",
      "op": "logic.lt",
      "args": [
        "$n.spanFrom2025.calendarDays",
        "$n.daysIn2025"
      ]
    },
    {
      "id": "periodTenure",
      "op": "date.tenure",
      "args": [
        "$in.periodStartDate",
        "$in.purchaseDate"
      ],
      "feb29Policy": "feb28",
      "errorField": "purchaseDate"
    },
    {
      "id": "guardPeriodActive",
      "op": "round.clamp",
      "args": [
        "$n.periodTenure.fullYears"
      ],
      "hardMin": "0",
      "hardMax": "0",
      "errorField": "purchaseDate"
    },
    {
      "id": "spanPurchaseFrom2025",
      "op": "date.days",
      "args": [
        "$n.anchor2025Dec31",
        "$in.purchaseDate"
      ],
      "includeStart": true,
      "includeEnd": false,
      "errorField": "purchaseDate"
    },
    {
      "id": "guardPurchaseIn2026",
      "op": "round.clamp",
      "args": [
        "$n.spanPurchaseFrom2025.calendarDays"
      ],
      "hardMin": "1",
      "hardMax": "365",
      "errorField": "purchaseDate"
    },
    {
      "id": "rawBrandDiffOere",
      "op": "math.sub",
      "args": [
        "$in.retailPriceDkk",
        "$in.tilskudsprisDkk"
      ]
    },
    {
      "id": "brandDiffOere",
      "op": "round.clamp",
      "args": [
        "$n.rawBrandDiffOere"
      ],
      "hardMin": "0",
      "errorField": "retailPriceDkk"
    },
    {
      "id": "isChild",
      "op": "logic.eq",
      "args": [
        "$in.ageGroupAtStart",
        "child"
      ]
    },
    {
      "id": "ctrCapThresholdRaw",
      "op": "logic.if",
      "args": [
        "$n.isChild",
        "$p.childCapCtrOere",
        "$p.adultCapCtrOere"
      ]
    },
    {
      "id": "ctrCapThresholdOere",
      "op": "math.add",
      "args": [
        "$n.ctrCapThresholdRaw",
        "$n.zero"
      ]
    },
    {
      "id": "tierMaxOopRaw",
      "op": "logic.if",
      "args": [
        "$n.isChild",
        "$p.childTierMaxOopOere",
        "$p.adultTierMaxOopOere"
      ]
    },
    {
      "id": "tierMaxOopOere",
      "op": "math.add",
      "args": [
        "$n.tierMaxOopRaw",
        "$n.zero"
      ]
    },
    {
      "id": "newCtrOere",
      "op": "math.add",
      "args": [
        "$in.priorCtrBalanceDkk",
        "$in.tilskudsprisDkk"
      ],
      "requires": [
        "$n.guardPeriodStartBounds",
        "$n.guardPurchaseIn2026",
        "$n.guardPeriodActive",
        "$n.brandDiffOere"
      ]
    },
    {
      "id": "cBefore",
      "op": "math.min",
      "args": [
        "$in.priorCtrBalanceDkk",
        "$n.ctrCapThresholdOere"
      ]
    },
    {
      "id": "aBeforeB1",
      "op": "math.min",
      "args": [
        "$n.cBefore",
        "$p.tier1AdultOere"
      ]
    },
    {
      "id": "aBeforeT2Cap",
      "op": "math.min",
      "args": [
        "$n.cBefore",
        "$p.tier2Oere"
      ]
    },
    {
      "id": "aBeforeB2Raw",
      "op": "math.sub",
      "args": [
        "$n.aBeforeT2Cap",
        "$p.tier1AdultOere"
      ]
    },
    {
      "id": "aBeforeB2",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.aBeforeB2Raw"
      ]
    },
    {
      "id": "aBeforeT3Cap",
      "op": "math.min",
      "args": [
        "$n.cBefore",
        "$p.tier3Oere"
      ]
    },
    {
      "id": "aBeforeB3Raw",
      "op": "math.sub",
      "args": [
        "$n.aBeforeT3Cap",
        "$p.tier2Oere"
      ]
    },
    {
      "id": "aBeforeB3",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.aBeforeB3Raw"
      ]
    },
    {
      "id": "aBeforeB4Raw",
      "op": "math.sub",
      "args": [
        "$n.cBefore",
        "$p.tier3Oere"
      ]
    },
    {
      "id": "aBeforeB4",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.aBeforeB4Raw"
      ]
    },
    {
      "id": "aBeforeN1",
      "op": "math.mul",
      "args": [
        "$n.aBeforeB1",
        "$n.hundred"
      ]
    },
    {
      "id": "aBeforeN2",
      "op": "math.mul",
      "args": [
        "$n.aBeforeB2",
        "$n.fifty"
      ]
    },
    {
      "id": "aBeforeN3",
      "op": "math.mul",
      "args": [
        "$n.aBeforeB3",
        "$n.twentyFive"
      ]
    },
    {
      "id": "aBeforeN4",
      "op": "math.mul",
      "args": [
        "$n.aBeforeB4",
        "$n.fifteen"
      ]
    },
    {
      "id": "aBeforeS12",
      "op": "math.add",
      "args": [
        "$n.aBeforeN1",
        "$n.aBeforeN2"
      ]
    },
    {
      "id": "aBeforeS34",
      "op": "math.add",
      "args": [
        "$n.aBeforeN3",
        "$n.aBeforeN4"
      ]
    },
    {
      "id": "aBeforeNum",
      "op": "math.add",
      "args": [
        "$n.aBeforeS12",
        "$n.aBeforeS34"
      ]
    },
    {
      "id": "adultOopBefore",
      "op": "math.divRound",
      "args": [
        "$n.aBeforeNum",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "cBeforeB1",
      "op": "math.min",
      "args": [
        "$n.cBefore",
        "$p.tier2Oere"
      ]
    },
    {
      "id": "cBeforeN1",
      "op": "math.mul",
      "args": [
        "$n.cBeforeB1",
        "$n.forty"
      ]
    },
    {
      "id": "cBeforeS12",
      "op": "math.add",
      "args": [
        "$n.cBeforeN1",
        "$n.aBeforeN3"
      ]
    },
    {
      "id": "cBeforeNum",
      "op": "math.add",
      "args": [
        "$n.cBeforeS12",
        "$n.aBeforeN4"
      ]
    },
    {
      "id": "childOopBefore",
      "op": "math.divRound",
      "args": [
        "$n.cBeforeNum",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oopBeforeOere",
      "op": "logic.if",
      "args": [
        "$n.isChild",
        "$n.childOopBefore",
        "$n.adultOopBefore"
      ]
    },
    {
      "id": "cAfter",
      "op": "math.min",
      "args": [
        "$n.newCtrOere",
        "$n.ctrCapThresholdOere"
      ]
    },
    {
      "id": "aAfterB1",
      "op": "math.min",
      "args": [
        "$n.cAfter",
        "$p.tier1AdultOere"
      ]
    },
    {
      "id": "aAfterT2Cap",
      "op": "math.min",
      "args": [
        "$n.cAfter",
        "$p.tier2Oere"
      ]
    },
    {
      "id": "aAfterB2Raw",
      "op": "math.sub",
      "args": [
        "$n.aAfterT2Cap",
        "$p.tier1AdultOere"
      ]
    },
    {
      "id": "aAfterB2",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.aAfterB2Raw"
      ]
    },
    {
      "id": "aAfterT3Cap",
      "op": "math.min",
      "args": [
        "$n.cAfter",
        "$p.tier3Oere"
      ]
    },
    {
      "id": "aAfterB3Raw",
      "op": "math.sub",
      "args": [
        "$n.aAfterT3Cap",
        "$p.tier2Oere"
      ]
    },
    {
      "id": "aAfterB3",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.aAfterB3Raw"
      ]
    },
    {
      "id": "aAfterB4Raw",
      "op": "math.sub",
      "args": [
        "$n.cAfter",
        "$p.tier3Oere"
      ]
    },
    {
      "id": "aAfterB4",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.aAfterB4Raw"
      ]
    },
    {
      "id": "aAfterN1",
      "op": "math.mul",
      "args": [
        "$n.aAfterB1",
        "$n.hundred"
      ]
    },
    {
      "id": "aAfterN2",
      "op": "math.mul",
      "args": [
        "$n.aAfterB2",
        "$n.fifty"
      ]
    },
    {
      "id": "aAfterN3",
      "op": "math.mul",
      "args": [
        "$n.aAfterB3",
        "$n.twentyFive"
      ]
    },
    {
      "id": "aAfterN4",
      "op": "math.mul",
      "args": [
        "$n.aAfterB4",
        "$n.fifteen"
      ]
    },
    {
      "id": "aAfterS12",
      "op": "math.add",
      "args": [
        "$n.aAfterN1",
        "$n.aAfterN2"
      ]
    },
    {
      "id": "aAfterS34",
      "op": "math.add",
      "args": [
        "$n.aAfterN3",
        "$n.aAfterN4"
      ]
    },
    {
      "id": "aAfterNum",
      "op": "math.add",
      "args": [
        "$n.aAfterS12",
        "$n.aAfterS34"
      ]
    },
    {
      "id": "adultOopAfter",
      "op": "math.divRound",
      "args": [
        "$n.aAfterNum",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "cAfterB1",
      "op": "math.min",
      "args": [
        "$n.cAfter",
        "$p.tier2Oere"
      ]
    },
    {
      "id": "cAfterN1",
      "op": "math.mul",
      "args": [
        "$n.cAfterB1",
        "$n.forty"
      ]
    },
    {
      "id": "cAfterS12",
      "op": "math.add",
      "args": [
        "$n.cAfterN1",
        "$n.aAfterN3"
      ]
    },
    {
      "id": "cAfterNum",
      "op": "math.add",
      "args": [
        "$n.cAfterS12",
        "$n.aAfterN4"
      ]
    },
    {
      "id": "childOopAfter",
      "op": "math.divRound",
      "args": [
        "$n.cAfterNum",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oopAfterOere",
      "op": "logic.if",
      "args": [
        "$n.isChild",
        "$n.childOopAfter",
        "$n.adultOopAfter"
      ]
    },
    {
      "id": "subsidizableOopOere",
      "op": "math.sub",
      "args": [
        "$n.oopAfterOere",
        "$n.oopBeforeOere"
      ]
    },
    {
      "id": "subsidyOere",
      "op": "math.sub",
      "args": [
        "$in.tilskudsprisDkk",
        "$n.subsidizableOopOere"
      ]
    },
    {
      "id": "totalPurchaseOopOere",
      "op": "math.add",
      "args": [
        "$n.subsidizableOopOere",
        "$n.brandDiffOere"
      ]
    },
    {
      "id": "capReached",
      "op": "logic.gte",
      "args": [
        "$n.newCtrOere",
        "$n.ctrCapThresholdOere"
      ]
    },
    {
      "id": "rawRemCtr",
      "op": "math.sub",
      "args": [
        "$n.ctrCapThresholdOere",
        "$n.newCtrOere"
      ]
    },
    {
      "id": "remainingCtrToCapOere",
      "op": "logic.if",
      "args": [
        "$n.capReached",
        "$n.zero",
        "$n.rawRemCtr"
      ]
    },
    {
      "id": "rawRemOop",
      "op": "math.sub",
      "args": [
        "$n.tierMaxOopOere",
        "$n.oopAfterOere"
      ]
    },
    {
      "id": "remainingOopToCapOere",
      "op": "logic.if",
      "args": [
        "$n.capReached",
        "$n.zero",
        "$n.rawRemOop"
      ]
    },
    {
      "id": "henstandMonthlyEstOere",
      "op": "math.divRound",
      "args": [
        "$p.publishedCapOere",
        "$n.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gtTier3",
      "op": "logic.gte",
      "args": [
        "$n.newCtrOere",
        "$p.tier3Oere"
      ]
    },
    {
      "id": "gtTier2",
      "op": "logic.gte",
      "args": [
        "$n.newCtrOere",
        "$p.tier2Oere"
      ]
    },
    {
      "id": "gtTier1",
      "op": "logic.gte",
      "args": [
        "$n.newCtrOere",
        "$p.tier1AdultOere"
      ]
    },
    {
      "id": "adultLowRate",
      "op": "logic.if",
      "args": [
        "$n.gtTier1",
        "$n.fifty",
        "$n.zero"
      ]
    },
    {
      "id": "baseLowRate",
      "op": "logic.if",
      "args": [
        "$n.isChild",
        "$n.sixty",
        "$n.adultLowRate"
      ]
    },
    {
      "id": "rateMid",
      "op": "logic.if",
      "args": [
        "$n.gtTier2",
        "$n.seventyFive",
        "$n.baseLowRate"
      ]
    },
    {
      "id": "rateHigh",
      "op": "logic.if",
      "args": [
        "$n.gtTier3",
        "$n.eightyFive",
        "$n.rateMid"
      ]
    },
    {
      "id": "nextKroneSubsidyPct",
      "op": "logic.if",
      "args": [
        "$n.capReached",
        "$n.hundred",
        "$n.rateHigh"
      ]
    }
  ],
  "outputs": [
    {
      "id": "newCtrOere",
      "ref": "$n.newCtrOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "oopBeforeOere",
      "ref": "$n.oopBeforeOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "oopAfterOere",
      "ref": "$n.oopAfterOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "subsidizableOopOere",
      "ref": "$n.subsidizableOopOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "subsidyOere",
      "ref": "$n.subsidyOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "brandDiffOere",
      "ref": "$n.brandDiffOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalPurchaseOopOere",
      "ref": "$n.totalPurchaseOopOere",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "ctrCapThresholdOere",
      "ref": "$n.ctrCapThresholdOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "tierMaxOopOere",
      "ref": "$n.tierMaxOopOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "capReached",
      "ref": "$n.capReached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "remainingCtrToCapOere",
      "ref": "$n.remainingCtrToCapOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "remainingOopToCapOere",
      "ref": "$n.remainingOopToCapOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "henstandMonthlyEstOere",
      "ref": "$n.henstandMonthlyEstOere",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "nextKroneSubsidyPct",
      "ref": "$n.nextKroneSubsidyPct",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "isCrossYearPeriod",
      "ref": "$n.isCrossYearPeriod",
      "type": "boolean",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalPurchaseOopOere",
          "subsidyOere",
          "newCtrOere",
          "remainingCtrToCapOere"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "dk-01-adult-fresh-tier1-0pct",
      "dk-02-adult-exact-tier1-boundary-1135",
      "dk-03-adult-tier2-full-775-50pct",
      "dk-04-adult-span-0-50-75-default",
      "dk-05-adult-tier3-full-2245-75pct",
      "dk-06-adult-tier4-85pct-1000",
      "dk-07-adult-brand-diff-lms-example-c",
      "dk-08-adult-brand-diff-lms-example-b",
      "dk-09-adult-crossing-22596-cap",
      "dk-10-adult-above-cap-with-brand-diff",
      "dk-11-adult-cap-minus-1-oere",
      "dk-12-adult-cap-exact-at-22596",
      "dk-13-adult-cap-plus-1-oere",
      "dk-14-child-fresh-60pct",
      "dk-15-child-exact-tier1-1910",
      "dk-16-child-span-60-75-85",
      "dk-17-child-exact-tier2-4155",
      "dk-18-child-crossing-27653-cap",
      "dk-19-child-cap-minus-1-oere",
      "dk-20-child-cap-exact-at-27653",
      "dk-21-child-cap-plus-1-oere",
      "dk-22-child-above-cap-with-brand-diff",
      "dk-23-cross-year-2025-to-2026-active",
      "dk-24-cross-year-last-valid-day",
      "dk-25-cross-year-earliest-2025-01-02",
      "dk-26-same-year-2026-01-01-not-cross-year",
      "dk-27-half-oere-rounding-policy-3350",
      "dk-28-consecutive-small-purchases-step1",
      "dk-29-consecutive-small-purchases-step2",
      "dk-30-combined-single-purchase-2006",
      "dk-31-zero-purchase-noop",
      "dk-32-adult-single-massive-purchase-0-to-30000"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
