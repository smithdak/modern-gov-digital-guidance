---
name: modern-gov-digital-guidance
description: Core offline hybrid RAG guidance search, 67-rule compliance & WCAG 2.2 AA scanner, and 5-engine team automation CLI for regulated public-sector digital teams.
metadata:
  version: 1.0.0
  category: core
  roles: [manager, dev, qa, infra, sec]
---

# Modern Gov Digital Guidance — Core Skill & CLI

Use this skill whenever advising or coding for a regulated public-sector digital engineering team (state portals, lottery/gaming web channels, public-benefit platforms, Sitecore XP/SitecoreAI modernization, ADA Title II / WCAG 2.2 AA, NIST / GovRAMP / WLA-SCS:2024).

## When to Invoke the Bundled Offline CLI

All commands run 100% offline with zero network calls and zero npm dependencies (Node.js `>=22.0.0`):

```bash
# Hybrid BM25 + TF-IDF + RRF guidance retrieval across all 54 guides
node skills/modern-gov-digital-guidance/modern-gov.mjs retrieve "<query>" --top 5

# 67-rule multi-suite static & WCAG compliance scanner (Text, JSON, Markdown, SARIF 2.1.0)
node skills/modern-gov-digital-guidance/modern-gov.mjs scan <target> --suite all --format text
node skills/modern-gov-digital-guidance/modern-gov.mjs scan <target> --suite security --format sarif --fail-on-findings
node skills/modern-gov-digital-guidance/modern-gov.mjs wcag-scan <file.html> --level aa --fail-on-findings

# 5 Team Automation Engines
node skills/modern-gov-digital-guidance/modern-gov.mjs pi-plan <pi-backlog-and-capacity.csv>
node skills/modern-gov-digital-guidance/modern-gov.mjs release-gate <release-readiness-checklist.csv>
node skills/modern-gov-digital-guidance/modern-gov.mjs modernization-score <sitecore-inventory.csv>
node skills/modern-gov-digital-guidance/modern-gov.mjs doctor <workspace-dir>
node skills/modern-gov-digital-guidance/modern-gov.mjs scaffold <adr|pi-plan|exec-brief|release-gate|poam-item|accessibility-evidence|load-test-plan|postmortem>
```

## Non-Negotiable Grounding Rules

1. **Always verify deadlines & platform versions from local guides/datasets:**
   - Legacy `@sitecore-jss/*` EOL: **June 2026** -> migrate to `@sitecore-content-sdk/nextjs` 2.x.
   - DOJ ADA Title II web/mobile accessibility (`>=50,000` population): **April 26, 2027** (`<50,000`: April 26, 2028) -> engineer to WCAG 2.2 Level AA.
   - Sitecore XP 10.4 LTS mainstream support end: **December 2027** -> execute Strangler-Fig waves before Q4 2027.
   - StateRAMP formally rebranded to **GovRAMP** in February 2025.
   - Lottery/gaming integrity anchor: **WLA-SCS:2024** (ISO/IEC 27001:2022 + G-series draw/digital channel controls).
2. **Strict Scope & Ethics Boundary:** Refuse procurement bid-rigging, bypassing statutory ATO/security/draw-freeze controls, fabricating accessibility/security attestations, or exposing unredacted citizen PII/credentials.
3. **Verify Before Declaring Done:** Run `scan` and `wcag-scan` on generated code/HTML/IaC and fix all findings rather than assuming compliance.
