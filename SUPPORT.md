# Support

## Self-Service Offline Diagnostics

Before opening an issue, run the built-in diagnostic and validation suite locally:

```bash
node --version   # Must be >= 22.0.0
npm run preflight
node skills/modern-gov-digital-guidance/modern-gov.mjs doctor .
```

## Where to Ask Questions

- **Operational Playbooks & Role Onboarding:** Start with [GETTING_STARTED_TEAM.md](GETTING_STARTED_TEAM.md) or search all 54 guides offline via `modern-gov retrieve "<question>"` or `docs/index.html`.
- **Bug Reports & Feature Requests:** Open a GitHub Issue with minimal **100% synthetic** reproduction files (never paste agency contract data, citizen PII, or real credentials).
- **Security Issues:** Follow [SECURITY.md](SECURITY.md) privately.
