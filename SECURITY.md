# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `1.x` | Yes (Active Maintenance) |

## Reporting a Vulnerability

If you discover a security vulnerability in the CLI, static scanner, WCAG parser, build pipeline, or offline Browser Workbench (`docs/`):

1. **Do NOT open a public GitHub issue** containing exploit details or live agency environments.
2. Report privately via GitHub Security Advisories on this repository.
3. Include minimal synthetic reproduction steps, affected file path(s), and impact assessment.

## Security & Privacy Architecture Guarantees

- **Zero Telemetry & Zero Outbound Network Calls:** Neither the CLI nor `docs/index.html` transmits code, CSVs, prompts, or metrics over the network.
- **Zero `innerHTML`:** The Browser Workbench constructs all DOM nodes using safe DOM APIs (`createElement`, `textContent`, `replaceChildren`).
- **SHA-Pinned CI Workflows:** All GitHub Actions workflows pin third-party actions to full 40-character commit SHAs and upload SARIF 2.1.0 scan results.
- **Response Target:** Maintainers acknowledge vulnerability reports within 3 business days and target verified fixes within 15 days (Critical) / 30 days (High).
