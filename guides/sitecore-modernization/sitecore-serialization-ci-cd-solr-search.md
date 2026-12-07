---
name: sitecore-serialization-ci-cd-solr-search
description: Reproducible Sitecore Content Serialization (SCS) CI/CD workflows, automated template governance, and migrating legacy Solr search to resilient composable search.
category: sitecore-modernization
guide-type: operational
roles: [dev, infra, qa, sec]
standards: [NIST SP 800-53 CM-2/CM-3, WLA-SCS:2024 A.8.32, SLSA]
systems: [Sitecore CLI, SCS, Solr, Composable Search, GitHub Actions]
experimentalGuide: false
last-verified: 2026-04-01
---

# Sitecore Serialization CI/CD & Composable Search Modernization

## When to Use

Use this operational guide to eliminate error-prone manual Sitecore package installations, standardize Git-tracked Sitecore Content Serialization (SCS) across Dev/QA/Stage/Prod, and decouple legacy self-hosted Solr clusters during SitecoreAI modernization.

## Recommended Operating Model & Implementation

1. **Standardize on Sitecore Content Serialization (SCS) in Git:** Retire legacy `.update` packages, TDS, and Unicorn in favor of declarative `.module.json` definitions using the Sitecore CLI (`dotnet sitecore ser pull/push/validate`):
   - Serialize **code-owned schema** only: templates, renderings, placeholder settings, workflows, core system layouts, and accessibility field validation rules.
   - Exclude editor-authored production content items from automated `push` overwrites so deployments never clobber live public notices or draw schedules.
2. **Enforce Immutable CI/CD Promotion & Segregation of Duties:** Build serialized item packages (`.itempackage`) once in CI (pinned GitHub Actions SHAs per `INF-010`), verify schema integrity (`ser validate`), attach SBOM/provenance metadata, and promote the identical artifact across QA -> Staging -> Production after independent approval (WLA-SCS:2024 A.8.32).
3. **Decouple & Retire Self-Hosted Solr Safely:** During Wave 2–3, replace brittle Solr index rebuilds on XP CD servers with a managed composable search API or Experience Edge + lightweight indexed JSON endpoints for structured lookups (retailer locators, FAQs, game rules), ensuring zero index-rebuild downtime during surge windows.
4. **Prevent Serialization Drift Automatically:** Run scheduled read-only drift detection comparing staging templates against Git `.module.json` definitions so manual ad-hoc template edits in CM are caught within 24 hours.

## Anti-Patterns & Audit Findings

- **Manual Production Template Edits:** Allowing developers to log into production CM and tweak fields directly breaks environment parity, invalidates QA sign-off, and violates NIST CM-3 change control.
- **Overwriting Live Editorial Content During Code Releases:** Misconfigured SCS `scope` rules (`SingleItem` vs. `ItemAndDescendants`) can wipe out active emergency notices or updated accessibility statements during deployment.
- **Full Solr Rebuilds During Peak Traffic Windows:** Running un-aliased Solr re-indexing on production during business or draw hours returns empty search results to citizens.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager enforces a strict zero-manual-production-changes rule with both engineering and agency web operations teams, establishing clear ownership boundaries between code-deployed schema (Dev/Infra) and live published content (Agency Communications). They ensure serialization and search cutover windows never overlap draw/event change freezes.

### Dev, QA, Infra & Sec Ownership Split

Dev maintains `.module.json` serialization rules, Sitecore CLI scripts, and composable search indexing pipelines; QA verifies zero content regression, search relevance accuracy, and WCAG 2.2 AA accessibility of search filters/results; Infra automates artifact promotion, blue/green search index aliases, and drift alerts; Sec enforces OAuth/client-credentials rotation, pinned CI actions, and segregation-of-duties deployment approvals.

### Stage Handoffs, Gates & Escalation Paths

All `.module.json` and search-schema PRs require automated `ser validate` checks and staging dry-run deployment before entering the weekly Go/No-Go release gate ({{ GUIDE_REF('go-no-go-release-gates-freeze-windows') }}). Any unapproved template drift detected in production CM triggers an immediate incident review and reconciliation ticket.

### Concrete Deliverables & Audit Artifacts

Auditable deliverables include Git-versioned `.module.json` specs, immutable CI `.itempackage` build logs with commit SHA provenance, search-alias zero-downtime cutover runbooks, and daily configuration-drift audit logs.

## Verification & Readiness Checklist

- [ ] All templates, renderings, workflows, and validation rules managed exclusively via SCS in Git.
- [ ] Production content trees protected from accidental overwrite by strict SCS scope rules.
- [ ] CI/CD builds and promotes immutable `.itempackage` artifacts with independent approval gates.
- [ ] Search re-indexing uses blue/green index aliases (zero empty-results window during rebuilds).
