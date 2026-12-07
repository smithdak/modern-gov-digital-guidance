# Peak-Event / Jackpot Surge Load & Soak Test Report

- **Release / Architecture Target:** {{TARGET_SYSTEM}}
- **Test Date & Environment:** {{DATE}} (Staging Parity Environment)
- **Peak Multiplier Tested:** `10x | 25x | 50x` baseline concurrent citizens

## 1. Traffic Profile & Objectives

- **Simulated User Mix:** (e.g., 85% cached results/homepage reads, 10% dynamic lookups, 5% authenticated/claim workflows)
- **Target SLOs:** Availability >= 99.95%, p95 latency <= 400ms, p99 <= 900ms, 5xx rate < 0.1%, CDN cache hit >= 95%

## 2. Observed Metrics

| Scenario | Peak RPS | CDN Cache Hit % | p95 Latency (ms) | p99 Latency (ms) | Error Rate % | Origin CPU Peak % | Verdict |
|---|---|---|---|---|---|---|---|
| Baseline (1x) | | | | | | | |
| Draw-Night Surge (25x) | | | | | | | |
| Extreme Spike (50x) | | | | | | | |
| 4-Hour Soak (10x) | | | | | | | |

## 3. Bottlenecks & Tuning Actions

- **Cache-Control / Stale-While-Revalidate Tuning:**
- **WAF / Bot-Defense Rate Limits:**
- **Database / BFF Connection Pool & Autoscaling Behavior:**

## 4. Go/No-Go Recommendation

- **Result:** `PASS | CONDITIONAL | FAIL`
- **Verified By:** QA Lead & SRE Lead
