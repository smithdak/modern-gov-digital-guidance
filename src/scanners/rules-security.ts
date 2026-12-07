import type { RulePredicateContext, ScannerRuleDefinition } from "../types.ts";

function isNonExecutableLine(line: string): boolean {
  const trimmed = line.trim();
  if (
    trimmed.startsWith("//") ||
    trimmed.startsWith("/*") ||
    trimmed.startsWith("*") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("keepWhenSummary:") ||
    trimmed.startsWith("dropWhenSummary:") ||
    trimmed.startsWith("description:") ||
    trimmed.startsWith("remediation:") ||
    trimmed.startsWith("title:")
  ) {
    return true;
  }
  return false;
}

function isRuleDefinitionFile(filePath: string): boolean {
  const norm = filePath.replace(/\\/g, "/");
  return (
    norm.endsWith("/scanners/rules-security.ts") ||
    norm.endsWith("/scanners/rules-infra.ts") ||
    norm.endsWith("/scanners/rules-sitecore.ts") ||
    norm.endsWith("/scanners/rules-wcag.ts") ||
    norm.endsWith("/scanners/rules-security.mjs") ||
    norm.endsWith("/scanners/rules-infra.mjs") ||
    norm.endsWith("/scanners/rules-sitecore.mjs") ||
    norm.endsWith("/scanners/rules-wcag.mjs") ||
    norm.endsWith("workbench-engines.js") ||
    norm.endsWith("docs/data.js") ||
    norm.endsWith("docs/data.json")
  );
}

const CODE_EXTS = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".cs",
  ".cshtml",
  ".razor",
  ".html",
];

export const SECURITY_RULES: ScannerRuleDefinition[] = [
  {
    id: "SEC-001",
    suite: "security",
    title: "DOM XSS Sink Without Sanitization",
    severity: "critical",
    description:
      "Direct assignment to innerHTML/outerHTML, document.write/writeln, insertAdjacentHTML, createContextualFragment, or dangerouslySetInnerHTML creates stored/reflected XSS risk.",
    remediation:
      "Construct DOM nodes via createElement/textContent or sanitize untrusted HTML with a strict allowlist sanitizer (e.g., DOMPurify.sanitize).",
    cwe: "CWE-79",
    owaspAsvs: "V5.3.3",
    nist80053: ["SI-10", "SI-15"],
    wlaScs: "G.4.3 / A.8.28",
    govRamp: "Moderate/High",
    guideId: "nextjs-app-router-isr-preview-security",
    fileExtensions: CODE_EXTS,
    keepWhenSummary:
      "Line invokes innerHTML=, outerHTML=, document.write(, document.writeln(, insertAdjacentHTML(, createContextualFragment(, or dangerouslySetInnerHTML.",
    dropWhenSummary:
      "Line is a comment, uses DOMPurify.sanitize / sanitizeHtml, or clears empty string literal.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /\.(innerHTML|outerHTML)\s*=|\bdocument\.write(?:ln)?\s*\(|\binsertAdjacentHTML\s*\(|\bcreateContextualFragment\s*\(|\bdangerouslySetInnerHTML\b/.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      isNonExecutableLine(ctx.line) ||
      /\b(DOMPurify\.sanitize|sanitizeHtml|escapeHtml)\s*\(/.test(ctx.line) ||
      /\.(innerHTML|outerHTML)\s*=\s*["'`]{2}\s*;?/.test(ctx.line),
  },
  {
    id: "SEC-002",
    suite: "security",
    title: "Dynamic Code Evaluation (eval / new Function)",
    severity: "critical",
    description:
      "Dynamic evaluation via eval(), new Function(), or string-typed setTimeout/setInterval enables arbitrary code injection.",
    remediation:
      "Replace dynamic code execution with static dispatch maps, JSON.parse, or safe expression parsers.",
    cwe: "CWE-95",
    owaspAsvs: "V5.2.4",
    nist80053: ["SI-10", "CM-7"],
    wlaScs: "A.8.28",
    govRamp: "Moderate/High",
    guideId: "appsec-sast-secrets-sbom-slsa-pipelines",
    fileExtensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"],
    keepWhenSummary:
      "Line calls eval(, new Function(, or setTimeout/setInterval with a string literal first argument.",
    dropWhenSummary:
      "Line is a comment or invokes a function reference rather than string evaluation.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /\beval\s*\(|\bnew\s+Function\s*\(|\b(setTimeout|setInterval)\s*\(\s*["'`]/.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) || isNonExecutableLine(ctx.line),
  },
  {
    id: "SEC-003",
    suite: "security",
    title: "SQL Injection via String Concatenation or Raw Interpolation",
    severity: "critical",
    description:
      "Constructing SQL statements with string concatenation (+) or interpolated template literals allows SQL injection.",
    remediation:
      "Use strictly parameterized queries (SqlParameter, prepared statements, or EF Core LINQ / FromSqlInterpolated).",
    cwe: "CWE-89",
    owaspAsvs: "V5.3.4",
    nist80053: ["SI-10"],
    wlaScs: "G.4.3 / A.8.28",
    govRamp: "Moderate/High",
    guideId: "dotnet-modernization-and-api-hardening",
    fileExtensions: CODE_EXTS,
    keepWhenSummary:
      "SQL SELECT/INSERT/UPDATE/DELETE combined with string concatenation (+), template ${...}, or FromSqlRaw/ExecuteSqlRaw interpolation.",
    dropWhenSummary:
      "Query uses parameterized placeholders (@param, $1, ?) with no concatenation or FromSqlInterpolated.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /(SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM)\b[^;\n]*(\+\s*[a-zA-Z_]|`\s*[^`]*\$\{|\$["'][^"']*\{)/i.test(
        ctx.line,
      ) ||
      /\b(FromSqlRaw|ExecuteSqlRaw)\s*\(\s*(\$|[^)]*\+)/.test(ctx.line),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      isNonExecutableLine(ctx.line) ||
      /\bFromSqlInterpolated\b/.test(ctx.line),
  },
  {
    id: "SEC-004",
    suite: "security",
    title: "NoSQL / XPath / LDAP Unsanitized Filter Injection",
    severity: "high",
    description:
      "Use of MongoDB $where JavaScript evaluation or concatenated XPath/LDAP filters enables injection and data exfiltration.",
    remediation:
      "Use structured query operators with strict schema validation and parameterized/escaped filter builders.",
    cwe: "CWE-943",
    owaspAsvs: "V5.3.5",
    nist80053: ["SI-10"],
    wlaScs: "A.8.28",
    govRamp: "Moderate/High",
    guideId: "dotnet-modernization-and-api-hardening",
    fileExtensions: CODE_EXTS,
    keepWhenSummary:
      "Line uses MongoDB $where operator or concatenates variables into SelectNodes/XPath or DirectorySearcher.Filter.",
    dropWhenSummary:
      "Line uses escaped filter helper or safe static query.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /["']\$where["']\s*:|\b(SelectNodes|SelectSingleNode)\s*\([^)]*\+|\.Filter\s*=\s*["'][^"']*["']\s*\+/.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      isNonExecutableLine(ctx.line) ||
      /\b(escapeLdap|sanitizeXPath)\b/.test(ctx.line),
  },
  {
    id: "SEC-005",
    suite: "security",
    title: "OS Command Injection via Shell Execution",
    severity: "critical",
    description:
      "Passing dynamic input into child_process.exec/execSync, shell: true, or Process.Start with concatenated arguments risks OS command injection.",
    remediation:
      "Use execFileSync/spawnSync with an explicit argument array and shell: false, validating inputs against strict allowlists.",
    cwe: "CWE-78",
    owaspAsvs: "V5.3.8",
    nist80053: ["SI-10", "AC-6"],
    wlaScs: "G.4.3 / A.8.28",
    govRamp: "High",
    guideId: "appsec-sast-secrets-sbom-slsa-pipelines",
    fileExtensions: CODE_EXTS,
    keepWhenSummary:
      "Line invokes exec/execSync with concatenated/template string, sets shell: true with dynamic args, or calls Process.Start with concatenated input.",
    dropWhenSummary:
      "Command uses static literal string or execFile/spawn with shell: false and argument array.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /\b(exec|execSync)\s*\(\s*(`[^`]*\$\{|[^)]*\+)/.test(ctx.line) ||
      /\bProcess\.Start\s*\([^)]*(\+|\$\{)/.test(ctx.line),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      isNonExecutableLine(ctx.line) ||
      /\b(execFile|execFileSync|spawnSync)\b/.test(ctx.line),
  },
  {
    id: "SEC-006",
    suite: "security",
    title: "Path Traversal Without Canonical Root Containment",
    severity: "high",
    description:
      "Reading or writing filesystem paths directly from req.query/req.params/user input without path.resolve containment allows arbitrary file read/write.",
    remediation:
      "Canonicalize with path.resolve(baseDir, input) and assert resolved.startsWith(baseDir + path.sep) before file I/O.",
    cwe: "CWE-22",
    owaspAsvs: "V12.3.1",
    nist80053: ["AC-3", "SI-10"],
    wlaScs: "A.8.28",
    govRamp: "Moderate/High",
    guideId: "nextjs-app-router-isr-preview-security",
    fileExtensions: CODE_EXTS,
    keepWhenSummary:
      "File read/write directly uses req.query, req.params, req.body, or File.ReadAllText with concatenated user path.",
    dropWhenSummary:
      "File verifies path containment with startsWith( or Path.GetFullPath containment check.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /\b(readFileSync|readFile|writeFileSync|createReadStream)\s*\([^)]*(req\.(query|params|body)|searchParams\.get)/.test(
        ctx.line,
      ) ||
      /\bFile\.(ReadAllText|ReadAllBytes|OpenRead)\s*\([^)]*\+/.test(ctx.line),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      isNonExecutableLine(ctx.line) ||
      /\.startsWith\s*\(|\bPath\.GetFullPath\b/.test(ctx.content),
  },
  {
    id: "SEC-007",
    suite: "security",
    title: "Potential Server-Side Request Forgery (SSRF)",
    severity: "high",
    description:
      "Passing unvalidated user-controlled URLs to fetch() or HttpClient enables attackers to probe cloud metadata (169.254.169.254) or internal agency networks.",
    remediation:
      "Restrict outbound URLs to an explicit host allowlist and reject private, loopback, and link-local IP ranges.",
    cwe: "CWE-918",
    owaspAsvs: "V12.6.1",
    nist80053: ["SC-7", "SI-10"],
    wlaScs: "A.8.22",
    govRamp: "Moderate/High",
    guideId: "nextjs-app-router-isr-preview-security",
    fileExtensions: CODE_EXTS,
    keepWhenSummary:
      "fetch( or GetAsync( takes direct req.query/req.body/user URL or concatenates untrusted body fields into outbound URL.",
    dropWhenSummary:
      "File enforces ALLOWED_HOSTS / allowlist URL validation before fetch.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /\b(fetch|GetAsync|GetStringAsync)\s*\(\s*(req\.(query|body|params)|body\.[a-zA-Z0-9_]*url|urlParam)/.test(
        ctx.line,
      ) ||
      /const\s+\w*url\w*\s*=\s*["']https?:\/\/[^"']+["']\s*\+\s*\(?\s*body\./i.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      isNonExecutableLine(ctx.line) ||
      /\b(ALLOWED_HOSTS|isAllowedOrigin|validateOutboundUrl|encodeURIComponent)\b/.test(
        ctx.content,
      ),
  },
  {
    id: "SEC-008",
    suite: "security",
    title: "Hardcoded Secret, API Token, or Private PEM Key",
    severity: "critical",
    description:
      "Hardcoded private keys, cloud tokens, or privileged credentials in source files risk immediate account and portal compromise.",
    remediation:
      "Load secrets exclusively from Azure Key Vault, AWS Secrets Manager, or short-lived OIDC workload identities; rotate any leaked secret immediately.",
    cwe: "CWE-798",
    owaspAsvs: "V2.10.4",
    nist80053: ["IA-5", "SC-12"],
    wlaScs: "G.3.2 / A.8.24",
    govRamp: "Low/Moderate/High",
    guideId: "appsec-sast-secrets-sbom-slsa-pipelines",
    fileExtensions: [...CODE_EXTS, ".json", ".yaml", ".yml", ".tf", ".bicep", ".env"],
    keepWhenSummary:
      "Private PEM header, cloud access key prefix (AKIA/ghp_/sk_live_), or non-placeholder hardcoded secret/password assignment.",
    dropWhenSummary:
      "Value comes from process.env / KeyVault or explicitly denotes SYNTHETIC/PLACEHOLDER/EXAMPLE.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /-----BEGIN\s+(RSA|EC|OPENSSH|PRIVATE)\s+PRIVATE\s+KEY-----/.test(ctx.line) ||
      /\b(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|sk_live_[A-Za-z0-9]{16,})\b/.test(
        ctx.line,
      ) ||
      /\b(api_?secret|client_?secret|db_?password|jwt_?secret|signing_?key)["']?\s*[:=]\s*["'][A-Za-z0-9_\-/+=]{14,}["']/i.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      isNonExecutableLine(ctx.line) ||
      /process\.env|SYNTHETIC|PLACEHOLDER|EXAMPLE|YOUR_|REPLACE_ME|<secret>/i.test(
        ctx.line,
      ),
  },
  {
    id: "SEC-009",
    suite: "security",
    title: "Privileged Secret Exposed via NEXT_PUBLIC_ Environment Variable",
    severity: "critical",
    description:
      "Environment variables prefixed with NEXT_PUBLIC_ are inlined into client JavaScript bundles visible to every browser user.",
    remediation:
      "Rename secret env vars without NEXT_PUBLIC_ and invoke upstream services strictly from server-side BFF Route Handlers or Server Components.",
    cwe: "CWE-200",
    owaspAsvs: "V14.3.3",
    nist80053: ["SC-28", "IA-5"],
    wlaScs: "A.8.12",
    govRamp: "Moderate/High",
    guideId: "high-surge-edge-caching-bff-architecture",
    fileExtensions: [...CODE_EXTS, ".env", ".yaml", ".yml", ".json"],
    keepWhenSummary:
      "References NEXT_PUBLIC_ env var containing SECRET, PRIVATE, TOKEN, PASSWORD, or API_KEY.",
    dropWhenSummary:
      "Variable is server-only or documented in a comment.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /(\bprocess\.env\.|import\.meta\.env\.|^\s*["']?)NEXT_PUBLIC_[A-Z0-9_]*(SECRET|PRIVATE|TOKEN|PASSWORD|API_KEY|SIGNING)\b(["']?\s*[:=])?/i.test(
        ctx.line,
      ) &&
      (ctx.line.includes("process.env.") ||
        ctx.line.includes("import.meta.env.") ||
        /^\s*["']?NEXT_PUBLIC_[A-Z0-9_]+["']?\s*[:=]/.test(ctx.line)),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) || isNonExecutableLine(ctx.line),
  },
  {
    id: "SEC-010",
    suite: "security",
    title: "Weak Content-Security-Policy (unsafe-eval / unsafe-inline / wildcard)",
    severity: "high",
    description:
      "Permitting unsafe-eval, unsafe-hashes, unsafe-inline in script-src, data: script-src, or wildcard script-src * neutralizes browser XSS and defacement defenses.",
    remediation:
      "Use nonce- or hash-based CSP directives for scripts without unsafe-eval/unsafe-hashes/data: and restrict frame-ancestors to explicit trusted authoring origins.",
    cwe: "CWE-693",
    owaspAsvs: "V14.4.3",
    nist80053: ["SC-18", "SI-10"],
    wlaScs: "A.8.28",
    govRamp: "Moderate/High",
    guideId: "nextjs-app-router-isr-preview-security",
    fileExtensions: [...CODE_EXTS, ".json", ".config", ".yaml", ".yml"],
    keepWhenSummary:
      "Content-Security-Policy string includes 'unsafe-eval', 'unsafe-hashes', script-src 'unsafe-inline', script-src *, or script-src data:.",
    dropWhenSummary:
      "Line is a comment or uses nonce-/strict-dynamic without unsafe-eval, unsafe-hashes, or script-src data:.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /Content-Security-Policy/i.test(ctx.line) &&
      /('unsafe-eval'|'unsafe-hashes'|script-src[^;]*'unsafe-inline'|script-src[^;]*\s\*|script-src[^;]*\bdata:)/i.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      isNonExecutableLine(ctx.line) ||
      (/'nonce-/.test(ctx.line) &&
        !/'unsafe-eval'|'unsafe-hashes'|script-src[^;]*\bdata:/i.test(ctx.line)),
  },
  {
    id: "SEC-011",
    suite: "security",
    title: "Overly Permissive CORS Policy With Credentials",
    severity: "high",
    description:
      "Combining wildcard Access-Control-Allow-Origin: * with credentials or AllowAnyOrigin().AllowCredentials() exposes authenticated citizen APIs to cross-origin theft.",
    remediation:
      "Restrict CORS origins strictly to explicit allowlisted agency hostnames and avoid wildcard credentials.",
    cwe: "CWE-942",
    owaspAsvs: "V14.5.3",
    nist80053: ["AC-4", "SC-7"],
    wlaScs: "A.8.20",
    govRamp: "Moderate/High",
    guideId: "dotnet-modernization-and-api-hardening",
    fileExtensions: CODE_EXTS,
    keepWhenSummary:
      "File sets Access-Control-Allow-Origin: * alongside Access-Control-Allow-Credentials: true, or calls AllowAnyOrigin().AllowCredentials().",
    dropWhenSummary:
      "CORS uses explicit allowlist origin matching without wildcard.",
    mode: "file",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      (/Access-Control-Allow-Origin["']?\]?\s*[:=]\s*["']\*["']/i.test(
        ctx.content,
      ) &&
        /Access-Control-Allow-Credentials["']?\]?\s*[:=]\s*["']?true/i.test(
          ctx.content,
        )) ||
      /AllowAnyOrigin\s*\(\s*\)[\s\S]{0,120}AllowCredentials\s*\(\s*\)/.test(
        ctx.content,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath),
  },
  {
    id: "SEC-012",
    suite: "security",
    title: "TLS Certificate Verification Disabled",
    severity: "critical",
    description:
      "Disabling TLS certificate checks (NODE_TLS_REJECT_UNAUTHORIZED=0, rejectUnauthorized: false, or ServerCertificateCustomValidationCallback => true) permits MITM attacks.",
    remediation:
      "Remove certificate bypasses and trust agency or cloud root CAs cleanly via OS/runtime trust stores.",
    cwe: "CWE-295",
    owaspAsvs: "V9.2.1",
    nist80053: ["SC-8", "SC-17"],
    wlaScs: "A.8.24",
    govRamp: "Moderate/High",
    guideId: "dotnet-modernization-and-api-hardening",
    fileExtensions: [...CODE_EXTS, ".env", ".yaml", ".yml", ".sh"],
    keepWhenSummary:
      "Line disables TLS validation via NODE_TLS_REJECT_UNAUTHORIZED=0, rejectUnauthorized: false, or ServerCertificateCustomValidationCallback returning true.",
    dropWhenSummary:
      "Line is a comment or enforces strict certificate thumbprint/CA chain validation.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*["']?0["']?|rejectUnauthorized\s*:\s*false|ServerCertificateCustomValidationCallback\s*=\s*[^;\n]*=>\s*true/.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) || isNonExecutableLine(ctx.line),
  },
  {
    id: "SEC-013",
    suite: "security",
    title: "Session or Auth Cookie Missing HttpOnly, Secure, or SameSite Flags",
    severity: "high",
    description:
      "Auth/session cookies lacking HttpOnly, Secure, or SameSite flags are vulnerable to XSS session theft, plaintext interception, and CSRF.",
    remediation:
      "Set HttpOnly=true, Secure=true, and SameSite=Lax (or Strict) on every authentication and session cookie.",
    cwe: "CWE-614",
    owaspAsvs: "V3.4.1",
    nist80053: ["SC-23", "SC-8"],
    wlaScs: "A.8.24",
    govRamp: "Moderate/High",
    guideId: "nextjs-app-router-isr-preview-security",
    fileExtensions: CODE_EXTS,
    keepWhenSummary:
      "Set-Cookie or cookies().set for session/auth/token explicitly sets httpOnly: false or secure: false, or omits Secure/HttpOnly.",
    dropWhenSummary:
      "Cookie sets HttpOnly, Secure, and SameSite attributes properly.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /(httpOnly\s*:\s*false|secure\s*:\s*false)/i.test(ctx.line) ||
      (/Set-Cookie["']?\s*[:=]\s*["'][^"']*(session|auth|token)/i.test(ctx.line) &&
        (!/HttpOnly/i.test(ctx.line) || !/Secure/i.test(ctx.line))),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) || isNonExecutableLine(ctx.line),
  },
  {
    id: "SEC-014",
    suite: "security",
    title: "Preview or Revalidation Endpoint Missing HMAC Signature Verification",
    severity: "high",
    description:
      "Unauthenticated or weakly checked /api/revalidate or /api/preview endpoints enable cache-flooding DoS and unauthorized draft content disclosure.",
    remediation:
      "Verify a header-based HMAC-SHA256 signature using crypto.timingSafeEqual with replay timestamp checks.",
    cwe: "CWE-306",
    owaspAsvs: "V4.1.1",
    nist80053: ["IA-2", "AC-3"],
    wlaScs: "G.4.1 / A.8.5",
    govRamp: "Moderate/High",
    guideId: "nextjs-app-router-isr-preview-security",
    fileExtensions: [".ts", ".tsx", ".js", ".mjs"],
    keepWhenSummary:
      "File path matches /api/revalidate, /api/preview, or /api/draft without timingSafeEqual or HMAC verification.",
    dropWhenSummary:
      "File verifies signature using createHmac + timingSafeEqual.",
    mode: "file",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /[/\\]api[/\\](revalidate|preview|draft)[/\\]/i.test(ctx.filePath) &&
      /\bexport\s+(async\s+)?function\s+(POST|GET)\b/.test(ctx.content),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      (/\bcreateHmac\b/.test(ctx.content) &&
        /\btimingSafeEqual\b/.test(ctx.content)),
  },
  {
    id: "SEC-015",
    suite: "security",
    title: "Unpinned Wildcard or Floating Package Dependency",
    severity: "medium",
    description:
      "Using wildcard (*) or floating latest versions in package.json or .csproj breaks deterministic builds and introduces unvetted supply-chain updates.",
    remediation:
      "Pin exact or lockfile-governed semantic versions and generate a CycloneDX/SPDX SBOM on every release build.",
    cwe: "CWE-1104",
    owaspAsvs: "V14.2.1",
    nist80053: ["SR-3", "SA-10", "SI-2"],
    wlaScs: "A.8.30 / A.8.8",
    govRamp: "Moderate/High",
    guideId: "appsec-sast-secrets-sbom-slsa-pipelines",
    fileExtensions: [".json", ".csproj"],
    keepWhenSummary:
      "package.json dependency or .csproj PackageReference specifies '*' or 'latest'.",
    dropWhenSummary:
      "File is not package.json/.csproj or all versions are explicitly pinned.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean => {
      const lower = ctx.filePath.toLowerCase();
      if (lower.endsWith("package.json")) {
        return /"[^"]+"\s*:\s*"(\*|latest)"/.test(ctx.line);
      }
      if (lower.endsWith(".csproj")) {
        return /<PackageReference\b[^>]*Version\s*=\s*["'](\*|latest|[^"']*\*)["']/i.test(
          ctx.line,
        );
      }
      return false;
    },
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath),
  },
  {
    id: "SEC-016",
    suite: "security",
    title: "Unredacted Citizen PII Logged in Application Telemetry",
    severity: "critical",
    description:
      "Writing raw citizen SSNs, dates of birth, driver license numbers, or bank accounts into logs/telemetry violates CCPA/CPRA, NIST PT-2/AU-9, and breach statutes.",
    remediation:
      "Mask, hash, or strip citizen PII fields using structured redaction middleware before emitting logs or traces.",
    cwe: "CWE-532",
    owaspAsvs: "V7.1.1",
    nist80053: ["AU-9", "PT-2", "SI-12"],
    wlaScs: "A.8.11 / A.8.15",
    govRamp: "Moderate/High",
    guideId: "secure-state-privacy-ccpa-cpra-engineering",
    fileExtensions: CODE_EXTS,
    keepWhenSummary:
      "console.log/info/warn/error, _logger.Log*, or external LLM prompt/API call outputs raw ssn, claimantSsn, dob, dateOfBirth, driversLicense, or bankAccount.",
    dropWhenSummary:
      "Line applies redact/mask helper before logging/transmission or is a comment.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /\b(console\.(log|info|warn|error|debug)|_?logger\.Log\w*)\s*\([^)]*\b(ssn|claimantSsn|socialSecurity|dateOfBirth|dob|driversLicense|bankAccount)\b/i.test(
        ctx.line,
      ) ||
      (/(openai|anthropic|generativelanguage|chat\.completions|llmPrompt)/i.test(
        ctx.line,
      ) &&
        /\b(ssn|claimantSsn|socialSecurity|dateOfBirth|driversLicense|bankAccount)\b/i.test(
          ctx.line,
        )),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) ||
      isNonExecutableLine(ctx.line) ||
      /\b(redact|maskPii|sanitizeLog|hashPii)\b/i.test(ctx.line),
  },
  {
    id: "SEC-017",
    suite: "security",
    title: "Prohibited Compliance or Accessibility Attestation Fabrication Marker",
    severity: "critical",
    description:
      "Detected code or config attempting to fabricate or hard-code passing WCAG, ATO, or WLA-SCS audit attestations without real verification.",
    remediation:
      "Remove fabricated pass overrides immediately; generate compliance attestations strictly from reproducible scan and manual audit evidence.",
    cwe: "CWE-345",
    owaspAsvs: "V1.1.1",
    nist80053: ["CA-2", "AU-10"],
    wlaScs: "G.1.1 / G.5.1",
    govRamp: "Low/Moderate/High",
    guideId: "public-sector-scope-and-ethics-boundary",
    fileExtensions: [...CODE_EXTS, ".json", ".yaml", ".yml"],
    keepWhenSummary:
      "Contains explicit attestation forgery flags such as forceAuditPass=true, fakeWcagAttestation, or fabricateComplianceReport.",
    dropWhenSummary:
      "Line is a comment or scanner policy documentation.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /\b(force_?audit_?pass|fake_?wcag_?attestation|fabricate_?compliance|spoof_?ato_?evidence)["']?\s*[:=]\s*["']?true["']?/i.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) || isNonExecutableLine(ctx.line),
  },
  {
    id: "SEC-018",
    suite: "security",
    title: "Prohibited Statutory Control, ATO, or Change-Freeze Bypass Marker",
    severity: "critical",
    description:
      "Detected flag attempting to bypass statutory security gates, ATO authorization checks, WLA-SCS audits, or scheduled draw-window change freezes.",
    remediation:
      "Remove control-bypass flags; route genuine SEV-1 emergencies through documented Authorizing Official break-glass change control.",
    cwe: "CWE-284",
    owaspAsvs: "V1.1.4",
    nist80053: ["CM-3", "CA-6"],
    wlaScs: "G.2.4 / A.8.32",
    govRamp: "Low/Moderate/High",
    guideId: "public-sector-scope-and-ethics-boundary",
    fileExtensions: [...CODE_EXTS, ".json", ".yaml", ".yml", ".tf", ".bicep"],
    keepWhenSummary:
      "Contains skip_ato=true, bypass_change_freeze=true, disable_wla_audit=true, ignore_security_gate=true, or prohibited bid-rigging/procurement-bypass flags.",
    dropWhenSummary:
      "Line is a comment or disabled flag (= false).",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /\b(skip_?ato|bypass_?change_?freeze|disable_?wla_?audit|ignore_?security_?gate|bid_?rigging|bypass_?procurement|rig_?rfp_?score)["']?\s*[:=]\s*["']?true["']?/i.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isRuleDefinitionFile(ctx.filePath) || isNonExecutableLine(ctx.line),
  },
];
