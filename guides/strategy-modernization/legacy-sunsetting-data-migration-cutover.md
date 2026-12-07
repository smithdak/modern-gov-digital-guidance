---
name: legacy-sunsetting-data-migration-cutover
description: Safe decommissioning of Sitecore XP 10.4, legacy Solr/xConnect clusters, and retiring databases with statutory retention, redirect parity, and rollback discipline.
category: strategy-modernization
guide-type: playbook
roles: [manager, dev, qa, infra, sec]
standards: [NIST SP 800-53 MP-6/SI-12, WLA-SCS:2024, State Records Retention]
systems: [Sitecore XP 10.4, xConnect, SQL Server, DNS, CDN]
experimentalGuide: false
last-verified: 2026-04-01
---

# Legacy Sunsetting, Data Migration & Safe Cutover

## When to Use

Use this guide during Wave 4 of a portal modernization (such as retiring Sitecore XP 10.4 CD/CM servers, Solr clusters, and xConnect/xDB databases prior to December 2027 mainstream support end) to guarantee clean public records retention, zero broken links, cryptographic sanitization, and verified cloud cost savings.

## Recommended Operating Model & Implementation

1. **Execute a 30-Day "Dark Traffic" & Redirect Observation Period:** Before powering down legacy origins, route 100% of production paths to the modern stack while monitoring legacy origin access logs and CDN 404 telemetry. Fix any long-tail bookmarks, external agency backlinks, or crawler paths with explicit 301/308 redirects.
2. **Satisfy Public Records & Statutory Data Retention First:** Classify all retiring databases (CMS archives, audit trails, claim logs, xDB analytics) with the agency Records Officer and Privacy Officer:
   - Export legally required historical content/audit logs to immutable, encrypted WORM archive storage (with checksums and retention metadata).
   - Purge unnecessary citizen PII and obsolete xConnect interaction records per CCPA/CPRA minimization and NIST SP 800-53 MP-6 media sanitization standards.
3. **Run Controlled Scream Tests in Non-Freeze Windows:** Stop legacy application pools/containers for 72 hours (while preserving warm Terraform snapshots) outside draw/event freeze windows to confirm zero hidden batch jobs, internal agency scrapers, or partner integrations break.
4. **Revoke Credentials & Decommission via IaC:** Rotate/revoke legacy service principals, API keys, TLS certificates, and firewall rules; destroy legacy cloud resources cleanly via Terraform/Bicep so orphaned disks and idle SQL databases stop accruing public-sector cloud spend ({{ GUIDE_REF('public-sector-cloud-finops-cost-governance') }}).

## Anti-Patterns & Audit Findings

- **Zombie Legacy Environments:** Leaving old Sitecore XP CD/CM servers powered on "just in case" creates unpatched critical vulnerabilities post-EOL and wastes tens of thousands of dollars annually.
- **Deleting Statutory Audit Trails:** Destroying legacy databases without verifying public records retention and WLA-SCS:2024 audit log archival periods causes severe legal and regulatory findings.
- **DNS Cutovers During High-Surge Events:** Scheduling final DNS or TLS cutovers near major draw dates or public deadlines magnifies blast radius needlessly.

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager secures formal Decommission Sign-Off from Agency Records Management, Information Security, and Finance. Dev validates content export completeness and redirect parity; QA runs automated crawler verification (zero 404/500 regressions on top 10,000 historic URLs); Infra executes staged teardown and confirms FinOps cost drop; Sec certifies credential revocation and NIST MP-6 data sanitization evidence.

## Verification & Readiness Checklist

- [ ] 30 consecutive days of zero legitimate production traffic verified on legacy origins.
- [ ] Statutory records archived to encrypted immutable storage with SHA-256 manifests; non-retained PII sanitized.
- [ ] All legacy service accounts, API keys, DNS records, and firewall rules revoked and audited.
- [ ] Terraform/Bicep teardown completed and monthly cloud bill reduction confirmed in steering brief.
