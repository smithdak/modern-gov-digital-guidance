# Contributing to Modern Gov Digital Guidance

Thank you for helping improve open-source engineering guidance and compliance tooling for regulated public-sector digital teams.

## Non-Negotiable Contribution Rules

1. **Zero Dependencies:** Never add `"dependencies"` or `"devDependencies"` to `package.json`. Use Node.js `>=22.0.0` built-in modules exclusively.
2. **Erasable TypeScript Only:** All `.ts` files must comply with `"strict": true`, `"erasableSyntaxOnly": true`, and `"allowImportingTsExtensions": true`. Never introduce `enum`, `namespace`, or constructor parameter properties.
3. **Never Hand-Edit `skills/`:** Edit canonical sources under `guides/`, `skills-src/`, `standards-data/`, `templates/`, `examples/`, and `src/`, then run `npm run build` and `npm run build:docs`.
4. **100% Open-Source Neutrality:** Never include consulting firm names, client agency contract numbers, internal URLs, real employee names, real secrets, or personal file paths. All examples and fixtures must be 100% synthetic.
5. **Test Both True Positives & `dropWhen` False-Positive Suppression:** Any new scanner rule must include `keepWhen`, `dropWhen`, crosswalk mapping in `standards-data/control-crosswalk.json`, and unit tests in `tests/`.

## Pull Request Verification Gate

Before opening a pull request, run and pass all local gates:

```bash
npm run preflight
npm run build:docs
npm run scan:self
npm run scan:wcag-docs
```

All pull requests are licensed under Apache-2.0 (see [LICENSE](LICENSE)).
