---
name: jackpot-surge-load-soak-chaos-testing
description: Designing and executing 10x-50x peak-event load, 4-hour soak, and controlled chaos tests for high-surge citizen and lottery portals before major events.
category: qa-accessibility-release
guide-type: operational
roles: [qa, infra, dev, manager]
standards: [WLA-SCS:2024 A.8.6/A.8.14, NIST SP 800-53 SC-5/CP-4]
systems: [k6, Azure Load Testing, CDN/WAF, OpenTelemetry, Next.js, .NET]
experimentalGuide: false
last-verified: 2026-04-01
---

# Jackpot & Peak-Event Surge Load, Soak & Chaos Testing

## When to Use

Use this operational playbook before every major Sitecore modernization wave, caching architecture change, seasonal benefit enrollment opening, or anticipated billion-dollar jackpot / high-visibility draw event where citizen concurrency jumps 10x–50x within 60 seconds.

## Recommended Operating Model & Implementation

1. **Model Realistic Citizen Traffic Mixes (Not Naive Homepage Pings):** Build scripted load profiles mirroring actual peak-event behavior:
   - **80%–85% Cached Public Reads:** Homepage, draw results, winning numbers, game rules (must hit CDN edge at `>= 95%` cache hit ratio).
   - **10%–15% Dynamic Parameterized Lookups:** Retailer/office locators, ticket/status checks, search queries (exercises BFF caching, rate limits, and connection pools).
   - **5% Write / Authenticated Journeys & Cache-Purge Spikes:** Form submissions plus an active **simultaneous cache invalidation** simulating official draw publication right at peak concurrency ("thundering herd" test).
2. **Execute Four Distinct Test Regimes:**
   - **Baseline (`1x`):** Establish clean p50/p95/p99 latency and CPU/memory footprints.
   - **Step-Ramp Surge (`10x -> 25x -> 50x`):** Identify exact autoscaling lag, connection-pool exhaustion, or WAF false-positive throttling points.
   - **4-Hour Soak (`10x`):** Uncover Node.js/Next.js memory leaks, unclosed .NET sockets, or log-volume disk fills that short 10-minute tests miss.
   - **Controlled Chaos / Dependency Fault Injection:** Simulate Experience Edge latency spikes (`2s+`) or upstream agency API `503`s to verify `stale-if-error` caching and circuit breakers hold citizen availability `>= 99.95%`.
3. **Notify CDN/WAF & Cloud Teams Before High-Volume Runs:** Coordinate staging load-test windows so WAF bot-mitigation rules are tested realistically without triggering unannounced security-operations DDoS escalations.

## Anti-Patterns & Audit Findings

- **Testing Only Against Direct Origin Without CDN Cache-Key Parity:** Either hides CDN cache-busting query-string bugs or over-provisions origin compute needlessly while missing real WAF throttling limits.
- **Forgetting the Simultaneous Draw-Publication Cache Purge:** A site that survives 50x steady cached load can still melt down within 5 seconds if all edge PoPs purge simultaneously without origin shield / request collapsing.
- **No Go/No-Go Thresholds Defined Upfront:** Running a load test and eyeballing graphs without pre-agreed SLO pass/fail thresholds (e.g., `p95 <= 400ms`, `5xx < 0.1%`, `CDN hit >= 95%`) yields meaningless vanity reports.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager schedules quarterly surge load tests into Sprint 4 or IP Sprint capacity, reviews the signed `templates/surge-load-test-report.md` prior to major seasonal/jackpot events, and briefs agency leadership with concrete capacity headroom (e.g., "verified sustainable to 42x baseline RPS with 0.02% error rate").

### Dev, QA, Infra & Sec Ownership Split

QA authors realistic load scripts, executes baseline/surge/soak profiles, and publishes the surge report; Infra validates autoscaling policies, CDN origin shields, database pools, and OpenTelemetry dashboards during test runs; Dev fixes hot-path serialization, cache headers (`SC-009`), and memory leaks uncovered during soak runs; Sec verifies WAF rate-limiting and bot rules block abusive spikes without blocking legitimate assistive/public traffic.

### Stage Handoffs, Gates & Escalation Paths

Load testing starts only after staging matches production architecture ratios (scaled cleanly with documented ratio math). Failing any target SLO (`p95 > 400ms`, `5xx >= 0.1%`, or memory leak during 4-hour soak) automatically marks Gate `RG-05` as `FAIL` in `modern-gov release-gate` until tuned and re-verified.

### Concrete Deliverables & Audit Artifacts

Deliverables include version-controlled load-test scripts, OpenTelemetry latency/CPU/cache-hit snapshots, the signed `templates/surge-load-test-report.md`, and tracked tuning tickets for any discovered headroom ceilings.

## Verification & Readiness Checklist

- [ ] Load profile includes simultaneous draw/event cache invalidation ("thundering herd" test).
- [ ] Step-ramp surge tested to target peak multiplier (`25x–50x`) with `>= 95%` CDN cache hit ratio.
- [ ] 4-hour soak test confirmed flat heap memory and stable socket/DB connection pools.
- [ ] Fault-injection test proved `stale-if-error` and circuit breakers degrade gracefully under upstream failure.
