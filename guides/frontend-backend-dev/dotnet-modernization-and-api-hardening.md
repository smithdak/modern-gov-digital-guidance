---
name: dotnet-modernization-and-api-hardening
description: Practical hardening and modernization patterns for public-sector .NET/C# APIs covering LTS upgrades, parameterized SQL, TLS verification, and PII-safe logging.
category: frontend-backend-dev
guide-type: playbook
roles: [dev, sec, qa]
standards: [OWASP ASVS, NIST SP 800-53 SI-10/SC-8/AU-9, WLA-SCS:2024]
systems: [.NET 8/9 LTS, ASP.NET Core, Entity Framework Core, OpenTelemetry]
experimentalGuide: false
last-verified: 2026-04-01
---

# .NET Modernization & Public-Sector API Hardening

## When to Use

Use this engineering playbook when upgrading legacy .NET Framework 4.8 / Sitecore XP backend services to modern .NET LTS (ASP.NET Core) or hardening existing citizen-facing .NET APIs against OWASP ASVS, NIST SP 800-53, and WLA-SCS:2024 audit controls.

## Recommended Operating Model & Implementation

1. **Eliminate Injection & Unsafe Deserialization Permanently:**
   - Use strictly parameterized Entity Framework Core LINQ queries or `SqlParameter` bindings — never concatenate strings into SQL (`SEC-003`) or OS process commands (`SEC-005`).
   - Retire `BinaryFormatter`, `JavaScriptSerializer`, and unsafe `TypeNameHandling.All` in `Newtonsoft.Json` in favor of `System.Text.Json` with strict DTO schemas.
2. **Enforce Strict TLS, CORS, & Auth Boundaries:**
   - Never disable certificate validation (`ServerCertificateCustomValidationCallback = ... => true` is flagged by `SEC-012`). Configure proper agency CA bundles inside container trust stores instead.
   - Lock CORS policies to explicit allowlisted origins; never combine `AllowAnyOrigin()` with `AllowCredentials()` (`SEC-011`).
   - Enforce server-side object-level authorization checks on every claim, account, or record endpoint so authenticated users cannot enumerate other citizens' IDs.
3. **Redact Citizen PII at the Logging Pipeline Level:** Configure structured `ILogger` / OpenTelemetry enrichers using `.NET Compliance Redaction` (`Microsoft.Extensions.Compliance.Redaction`) so `ssn`, `dob`, `driversLicense`, `bankAccount`, and `email` properties are automatically masked or hashed before leaving the process (`SEC-016`).
4. **Pin Supply Chain & Run Deterministic Builds:** Enable `<RestorePackagesWithLockFile>true</RestorePackagesWithLockFile>` and Central Package Management (`Directory.Packages.props`), ban wildcard `*` package versions (`SEC-015`), and emit CycloneDX/SPDX SBOMs in CI ({{ GUIDE_REF('appsec-sast-secrets-sbom-slsa-pipelines') }}).

## Anti-Patterns & Audit Findings

- **Skipping TLS Verification "Temporarily" in Staging/Dev Code:** Certificate-bypass callbacks routinely leak into production binaries, completely defeating MITM protection (`SEC-012`).
- **Coupling Business Logic to `Sitecore.Context.Item`:** Mixing ASP.NET business controllers directly with Sitecore XP runtime globals (`SC-005`) prevents independent scaling and blocks Wave 3 migration.
- **Unbounded `HttpClient` Instantiation:** Creating `new HttpClient()` per request exhausts ephemeral sockets during 25x–50x traffic spikes; always use `IHttpClientFactory` with explicit timeouts and resilience handlers.

## Cross-Functional Team & Stakeholder Alignment

Dev maintains shared ASP.NET Core security/observability template packages; Sec validates SAST, NuGet vulnerability scans, and auth boundary tests; QA verifies contract stability and load-test socket/memory stability under soak testing; Infra monitors container memory limits and GC pause metrics in OpenTelemetry.

## Verification & Readiness Checklist

- [ ] All services target supported .NET LTS with lockfiles and zero wildcard package references (`SEC-015`).
- [ ] Zero SQL/command concatenation (`SEC-003`, `SEC-005`) and zero TLS validation bypasses (`SEC-012`).
- [ ] Automatic PII redaction active across all structured logs and OpenTelemetry traces (`SEC-016`).
- [ ] `IHttpClientFactory` configured with strict timeouts, circuit breakers, and jittered retries.
