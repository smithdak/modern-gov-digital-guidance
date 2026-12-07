---
name: cdn-waf-bot-defense-peak-surge-survival
description: Configuring CDN edge caching, origin shields, OWASP WAF rulesets, and bot/rate-limit defenses to survive 10x-50x jackpot and public-event traffic surges.
category: cloud-infra-sre
guide-type: operational
roles: [infra, sec, dev, qa]
standards: [NIST SP 800-53 SC-5/SC-7, WLA-SCS:2024 G.6.2/A.8.20, OWASP CRS]
systems: [Azure Front Door, AWS CloudFront/WAF, Cloudflare, Edge Caching]
experimentalGuide: false
last-verified: 2026-04-01
---

# CDN, WAF & Bot Defense for Peak-Event Surge Survival

## When to Use

Use this operational playbook to harden edge architecture for public portals facing extreme legitimate traffic surges (record jackpots, draw nights, emergency relief windows) alongside aggressive automated scraping, credential stuffing, and cache-bypass DDoS attacks.

## Recommended Operating Model & Implementation

1. **Enforce Managed WAF & Explicit Rate Limiting on Every Public Route (`INF-011`):** Attach OWASP Core Rule Set (CRS) managed WAF policies in Prevention mode (after staging tuning to eliminate false positives) across every public ingress route, paired with tiered rate limits:
   - Generous limits on static/cached read endpoints (supporting shared NAT pools at libraries, schools, and state offices).
   - Tight sliding-window rate limits + bot scoring on dynamic search, ticket-check, login, claim-submission, and webhook endpoints.
2. **Lock Origins Strictly to CDN Traffic Only:** Configure origin firewalls/NSGs and mutual origin-verification headers so attackers cannot bypass the WAF/CDN by hitting origin IP addresses directly.
3. **Enable Origin Shielding & Request Collapsing:** Configure regional Origin Shield PoPs so simultaneous cache expirations across 100+ global edge locations coalesce into a single upstream request per route, protecting Sitecore XP CDs, Next.js BFFs, and Experience Edge quotas during draw-night cache purges.
4. **Prepare Pre-Tested Surge Emergency Profiles ("Waiting Room" / Static Fallback):** Maintain an IaC-ready static degraded-mode fallback (serving official cached draw numbers and public notices directly from edge object storage) that engages automatically via `stale-if-error` or single-click toggle if an upstream agency backend experiences a major outage.

## Anti-Patterns & Audit Findings

- **Leaving WAF Permanently in Detection-Only Mode:** Running OWASP WAF rules in `Detection` mode indefinitely alerts after exploitation without blocking active SQLi/XSS/scanner floods.
- **Aggressive IP Bans That Block Shared Civic Networks:** Blocking entire `/24` subnets or low per-IP thresholds without examining legitimate shared library/agency NAT gateways locks out genuine citizens during high-interest events.
- **Exposed Origin IP Addresses:** Allowing direct HTTPS traffic to AKS ingress or App Service origins bypasses WAF, DDoS protection, and rate limits entirely.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager coordinates pre-event readiness checks ahead of anticipated mega-jackpot or statutory surge milestones, verifying that WAF rules, CDN cache hit baselines, and degraded-mode fallback copy have executive Communications approval well before traffic spikes occur.

### Dev, QA, Infra & Sec Ownership Split

Infra configures CDN cache keys, Origin Shield, origin IP lockdown, and static fallback storage via Terraform/Bicep; Sec authors OWASP WAF tuning exclusions, bot-defense thresholds, and DDoS response runbooks; Dev ensures clean HTTP `Cache-Control` headers (`SC-009`) and avoids unnecessary cookies on public pages; QA verifies WAF and cache behavior under 25x–50x surge tests ({{ GUIDE_REF('jackpot-surge-load-soak-chaos-testing') }}).

### Stage Handoffs, Gates & Escalation Paths

Every new public ingress route or API path requires explicit WAF policy attachment (`INF-011`), cache-key review, and rate-limit verification before promotion. During active surge incidents, SRE and Sec execute pre-approved WAF rate-tuning runbooks without requiring emergency application code deploys.

### Concrete Deliverables & Audit Artifacts

Deliverables include IaC-defined WAF/CDN policies, documented OWASP false-positive exclusions with security sign-off, origin-lockdown penetration verification tests, and static surge-fallback rehearsal logs.

## Verification & Readiness Checklist

- [ ] Every public ingress route binds an active Prevention-mode WAF and rate-limit policy (`INF-011`).
- [ ] Direct access to origin IPs/hostnames bypassing the CDN/WAF is blocked at network and header layers.
- [ ] Origin Shield and cache-key query-string normalization active (`>= 95%` cache hit verified).
- [ ] Static edge fallback tested quarterly and ready for instant activation during upstream outages.
