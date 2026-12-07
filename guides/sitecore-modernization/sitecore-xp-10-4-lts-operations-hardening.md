---
name: sitecore-xp-10-4-lts-operations-hardening
description: Hardening and operating Sitecore XP 10.4 LTS safely through Dec 2027 mainstream support while minimizing blast radius, CVEs, and CD server surge exposure.
category: sitecore-modernization
guide-type: operational
roles: [manager, dev, infra, sec]
standards: [Sitecore XP 10.4 LTS, NIST SP 800-53 CM-7/SC-7, WLA-SCS:2024]
systems: [Sitecore XP 10.4, IIS, AKS, Solr, SQL Server, WAF]
experimentalGuide: false
last-verified: 2026-04-01
---

# Sitecore XP 10.4 LTS Operations & Security Hardening

## When to Use

Use this operational playbook to maintain high availability, strict security posture, and zero emergency downtime on existing Sitecore XP 10.4 LTS installations while your Strangler-Fig waves progressively offload citizen traffic to SitecoreAI / Next.js prior to December 2027.

## Recommended Operating Model & Implementation

1. **Enforce Strict CM/CD Network Segmentation:** Place Content Management (CM), Identity Server, Solr, and SQL Server strictly on private VNets/VPCs reachable only over VPN/bastion or private agency networks. Block all `/sitecore/*` admin, login, and shell endpoints at the public WAF/CDN edge on Content Delivery (CD) roles.
2. **Apply Sitecore Security Bulletins & Hardening Checklists Continuously:** Subscribe to Sitecore Security Advisories (SC-KB), disable unused legacy SOAP/WebDAV/telerik/speak endpoints on CD nodes, restrict file upload extensions and MIME validation on media handlers, and enforce least-privilege SQL accounts and TLS 1.2+ (`INF-004`).
3. **Shield Legacy CD Servers Behind Aggressive CDN Caching:** Front legacy XP CD routes with CDN edge caching (`s-maxage`, `stale-if-error`) and WAF bot defense so draw-night or emergency surges never saturate IIS worker processes or Solr indexes ({{ GUIDE_REF('cdn-waf-bot-defense-peak-surge-survival') }}).
4. **Decouple & Retire xConnect / xDB Early:** Audit whether Sitecore xConnect (`SC-010`) or legacy Boxever scripts (`SC-011`) store citizen PII or unused analytics. Turn off unnecessary xDB tracking where privacy minimization (CCPA/CPRA) applies, slashing SQL/Solr operational overhead and simplifying Wave 4 retirement.

## Anti-Patterns & Audit Findings

- **Exposing `/sitecore/login` or `/sitecore/admin` on Public Internet CDs:** Leaving CM administrative paths reachable externally is a recurring Critical penetration-test and WLA-SCS:2024 audit finding.
- **Unpatched Cumulative Hotfixes:** Falling behind Sitecore 10.4 cumulative security updates exposes deserialization and remote-code-execution attack surfaces that breach GovRAMP/NIST SI-2 SLAs.
- **Adding Net-New Glass.Mapper or `Sitecore.Context.Item` Features:** Writing fresh tightly coupled XP MVC code (`SC-003`–`SC-005`) during the migration window directly extends sunsetting timelines past December 2027.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager enforces a formal "legacy freeze" policy with agency product owners so new capabilities land in modern Next.js/Content SDK slices while XP 10.4 receives strictly security patches, stability fixes, and regulatory upkeep. They ensure monthly Sitecore hotfix testing is explicitly funded inside Infra and QA KTLO reserves.

### Dev, QA, Infra & Sec Ownership Split

Dev applies cumulative hotfixes, removes deprecated xConnect hooks, and isolates legacy APIs; QA runs automated smoke and WCAG verification after every XP patch cycle; Infra maintains private VNet isolation, Solr ZooKeeper backups, autoscaling CD rules, and CDN shields; Sec monitors Sitecore security advisories, verifies WAF `/sitecore/*` blocks, and tracks XP vulnerabilities inside POA&M SLAs.

### Stage Handoffs, Gates & Escalation Paths

Critical Sitecore security advisories trigger an out-of-band triage within 24 hours; patches deploy first to isolated staging for automated regression and accessibility checks before production rollout outside draw/event freeze windows. Any unpatchable legacy dependency automatically elevates to a `High` ROAM risk accelerating its Strangler-Fig replacement wave.

### Concrete Deliverables & Audit Artifacts

Required records include the quarterly XP 10.4 Security Hardening Checklist, WAF deny-rule test evidence proving `/sitecore/*` returns `403`/`404` publicly, cumulative hotfix patch logs, and monthly Solr/SQL backup restore drill records.

## Verification & Readiness Checklist

- [ ] All `/sitecore/*` management paths return `403`/`404` on public internet CD hostnames.
- [ ] Latest Sitecore XP 10.4 cumulative security update applied and verified in staging/production.
- [ ] CD routes protected by CDN caching and WAF rate limits with zero direct SQL/Solr internet exposure.
- [ ] Net-new MVC/Glass.Mapper/xConnect code blocked by CI (`modern-gov scan --suite sitecore`).
