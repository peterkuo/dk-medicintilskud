# `dk-medicintilskud` Project Notes

- **Truth-First**: Always update [docs/LAW-SPEC.md](docs/LAW-SPEC.md) first before modifying any statutory threshold or calculation rule.
- **Single Source of Truth**: `tools/calculator-kit/descriptor.json` == `calc-descriptor.js`, delegated by `calc.js` via `calc-kit.js`.
- **Verification**: Run `node tools/verify.mjs`, `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs dk-medicintilskud --smoke --require-law-spec`, `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs . --strict`, and `node tools/test-profile.mjs . --require-confirmed`.
