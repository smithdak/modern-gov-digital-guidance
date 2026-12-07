---
name: zero-downtime-blue-green-dr-rto-rpo
description: Implementing zero-downtime blue/green deployments, automated canary health checks, geo-redundant backups, and quarterly DR game days proving RTO/RPO targets.
category: cloud-infra-sre
guide-type: operational
roles: [infra, dev, qa, sec, manager]
standards: [NIST SP 800-53 CP-4/CP-9/CP-10, WLA-SCS:2024 A.8.13/A.8.14, GovRAMP]
systems: [Blue/Green Slots, AKS, Azure/AWS Multi-Region, Backup Vaults]
experimentalGuide: false
last-verified: 2026-04-01
---

# Zero-Downtime Blue/Green Deployments & DR Game Days (RTO/RPO)

## When to Use

Use this operational playbook to eliminate planned maintenance outage banners during releases and to prove — via live quarterly rehearsals rather than paper binders — that your citizen portal meets its statutory Recovery Time Objective (RTO) and Recovery Point Objective (RPO).

## Recommended Operating Model & Implementation

1. **Deploy Exclusively via Blue/Green or Canary Traffic Shifting:**
   - Provision the new release onto an isolated Green slot/replica set while Blue continues serving 100% of live citizen traffic.
   - Run automated warmup, `/readyz` probe checks (`INF-007`), and synthetic smoke journeys directly against the Green preview endpoint.
   - Shift traffic cleanly (e.g., `10% -> 50% -> 100%`) while monitoring OpenTelemetry 5xx rate and p99 latency; auto-revert instantly to warm Blue if error rate exceeds `0.5%` or latency doubles.
   - Enforce expand-and-contract database migrations so Green schema updates remain 100% backward-compatible with warm Blue during the rollback window.
2. **Engineer Verified Geo-Redundant Backups & Immutable Snapshots (`INF-012`):** Replicate stateful databases and audit archives across paired US regions (meeting state sovereignty rules) with point-in-time recovery (PITR) and immutable backup locks protecting against ransomware deletion.
3. **Run Quarterly DR Game Days Measuring Real RTO & RPO:** During every IP Sprint (Sprint 6), rehearse a realistic regional failure or database restore in staging (or active-passive production failover during planned non-freeze drills), timing exact end-to-end restoration against target RTO (e.g., `<= 60 minutes`) and RPO (`<= 15 minutes`).

## Anti-Patterns & Audit Findings

- **Destructive In-Place Schema Drops During Deployment:** Running `DROP COLUMN` in the same release as application code makes instant Blue rollback impossible, turning minor regressions into multi-hour outages.
- **"Write-Only" Backups Never Tested for Restoration:** Discovering corrupted encryption keys or missing firewall rules during an actual regional outage fails NIST CP-4 and WLA-SCS:2024 continuity controls.
- **Unplanned 2-Hour Maintenance Windows for Routine Releases:** Taking a citizen portal offline for standard code pushes erodes public trust when blue/green slot swaps achieve zero downtime trivially.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager secures protected IP Sprint hours every quarter for DR failover and restore game days, tracks actual measured RTO/RPO versus agency SLA commitments in executive steering briefs, and ensures expand-and-contract migration discipline is respected in sprint story sizing.

### Dev, QA, Infra & Sec Ownership Split

Infra builds blue/green pipeline automation, geo-redundant backup policies (`INF-012`), and regional failover runbooks; Dev designs stateless applications and backward-compatible database migrations; QA executes automated smoke verification against Green slots and failover endpoints; Sec verifies encrypted backup KMS keys exist independently in the secondary DR region and validates audit-log continuity across failover.

### Stage Handoffs, Gates & Escalation Paths

Every production release verifies Green smoke health before traffic cutover and keeps Blue warm for at least 60 minutes post-release. Any quarterly DR game day exceeding target RTO/RPO generates mandatory `P1` corrective actions scheduled into the immediately following sprint.

### Concrete Deliverables & Audit Artifacts

Deliverables include automated blue/green pipeline logs, geo-redundant backup retention configs (`INF-012`), quarterly DR Game-Day Execution Reports recording exact measured RTO/RPO timestamps, and verified secondary-region restore evidence for ATO and WLA-SCS:2024 auditors.

## Verification & Readiness Checklist

- [ ] All production app releases use blue/green or canary shifting with `< 5 minute` instant rollback.
- [ ] Database migrations follow expand-and-contract backward compatibility.
- [ ] Encrypted, immutable geo-redundant backups verified (`INF-012` clean) with secondary-region KMS access.
- [ ] Live DR failover/restore game day executed and timed within target RTO/RPO in the last 90 days.
