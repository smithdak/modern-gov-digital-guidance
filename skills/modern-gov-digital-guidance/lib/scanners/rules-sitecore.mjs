                                                                               

function isNonCodeLine(line        )          {
  const t = line.trim();
  return (
    t.startsWith("//") ||
    t.startsWith("/*") ||
    t.startsWith("*") ||
    t.startsWith("#") ||
    t.startsWith("keepWhenSummary:") ||
    t.startsWith("dropWhenSummary:") ||
    t.startsWith("description:") ||
    t.startsWith("remediation:")
  );
}

function isSitecoreRuleSelfFile(filePath        )          {
  const norm = filePath.replace(/\\/g, "/");
  return (
    norm.endsWith("/scanners/rules-sitecore.ts") ||
    norm.endsWith("/scanners/rules-sitecore.mjs") ||
    norm.endsWith("workbench-engines.js") ||
    norm.endsWith("docs/data.js") ||
    norm.endsWith("docs/data.json")
  );
}

const JS_TS_EXTS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];
const DOTNET_EXTS = [".cs", ".cshtml", ".razor", ".csproj"];

export const SITECORE_RULES                          = [
  {
    id: "SC-001",
    suite: "sitecore",
    title: "Deprecated @sitecore-jss/* Package Dependency (EOL June 2026)",
    severity: "critical",
    description:
      "Legacy @sitecore-jss/* SDK packages reach end of support in June 2026 and must be replaced with @sitecore-content-sdk/nextjs 2.x.",
    remediation:
      "Migrate Next.js storefronts to @sitecore-content-sdk/nextjs 2.x and remove all @sitecore-jss/* dependencies.",
    cwe: "CWE-1104",
    owaspAsvs: "V14.2.1",
    nist80053: ["SA-22", "SI-2"],
    wlaScs: "A.8.8",
    govRamp: "Moderate/High",
    guideId: "sitecore-xp-to-sitecoreai-content-sdk-migration",
    fileExtensions: [".json", ...JS_TS_EXTS],
    keepWhenSummary:
      "package.json or source imports reference @sitecore-jss/* packages.",
    dropWhenSummary:
      "Line is a comment or uses @sitecore-content-sdk/* exclusively.",
    mode: "line",
    keepWhen: (ctx                      )          => {
      const lower = ctx.filePath.toLowerCase();
      if (lower.endsWith(".json") && !lower.endsWith("package.json")) {
        return false;
      }
      return /@sitecore-jss\/[a-z0-9-]+/i.test(ctx.line);
    },
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath) || isNonCodeLine(ctx.line),
  },
  {
    id: "SC-002",
    suite: "sitecore",
    title: "Legacy scjssconfig.json Configuration File Detected",
    severity: "high",
    description:
      "scjssconfig.json belongs to the deprecated Sitecore JSS CLI workflow and frequently holds legacy deploy secrets or XP Layout Service endpoints.",
    remediation:
      "Retire scjssconfig.json in favor of sitecore.config.ts and server-only Experience Edge environment variables.",
    cwe: "CWE-1104",
    owaspAsvs: "V14.2.1",
    nist80053: ["SA-22", "CM-8"],
    wlaScs: "A.8.9",
    govRamp: "Moderate",
    guideId: "sitecore-xp-to-sitecoreai-content-sdk-migration",
    fileExtensions: [".json"],
    keepWhenSummary:
      "Filename is scjssconfig.json.",
    dropWhenSummary:
      "File is not scjssconfig.json.",
    mode: "file",
    keepWhen: (ctx                      )          =>
      /(^|[/\\])scjssconfig\.json$/i.test(ctx.filePath),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath),
  },
  {
    id: "SC-003",
    suite: "sitecore",
    title: "Legacy Sitecore MVC @Html.Sitecore() Rendering Helper",
    severity: "medium",
    description:
      "Legacy Razor @Html.Sitecore() bindings tightly couple presentation views to Sitecore XP 10.4 CD servers (mainstream support ends Dec 2027).",
    remediation:
      "Inventory the view for Strangler-Fig migration to a decoupled Next.js App Router + Content SDK 2.x component.",
    cwe: "CWE-1104",
    owaspAsvs: "V1.14.3",
    nist80053: ["SA-22"],
    wlaScs: "A.8.27",
    govRamp: "Moderate",
    guideId: "sitecore-xp-10-4-lts-operations-hardening",
    fileExtensions: [".cshtml", ".razor"],
    keepWhenSummary:
      "View invokes @Html.Sitecore().Field/Placeholder/Rendering.",
    dropWhenSummary:
      "Line is a Razor comment (@* ... *@).",
    mode: "line",
    keepWhen: (ctx                      )          =>
      /@Html\.Sitecore\s*\(\s*\)/.test(ctx.line),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath) || ctx.line.trim().startsWith("@*"),
  },
  {
    id: "SC-004",
    suite: "sitecore",
    title: "Legacy Glass.Mapper.Sc ORM Coupling Detected",
    severity: "medium",
    description:
      "Glass.Mapper.Sc couples domain models directly to Sitecore XP in-process item APIs, complicating upgrades and blocking composable SaaS cutover.",
    remediation:
      "Isolate domain DTOs behind typed GraphQL/Experience Edge mappers and remove Glass.Mapper.Sc in Waves 2-3.",
    cwe: "CWE-1104",
    owaspAsvs: "V1.14.3",
    nist80053: ["SA-22"],
    wlaScs: "A.8.27",
    govRamp: "Moderate",
    guideId: "sitecore-xp-10-4-lts-operations-hardening",
    fileExtensions: DOTNET_EXTS,
    keepWhenSummary:
      "File references Glass.Mapper.Sc package or namespace.",
    dropWhenSummary:
      "Line is a comment.",
    mode: "line",
    keepWhen: (ctx                      )          =>
      /\bGlass\.Mapper\.Sc\b/.test(ctx.line),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath) || isNonCodeLine(ctx.line),
  },
  {
    id: "SC-005",
    suite: "sitecore",
    title: "Direct Sitecore.Context.Item or Database Tight Coupling",
    severity: "medium",
    description:
      "Accessing Sitecore.Context.Item or Sitecore.Data.Database directly inside controllers/services blocks unit testing and headless API extraction.",
    remediation:
      "Abstract content retrieval behind a stateless repository interface backed by Experience Edge or decoupled BFF APIs.",
    cwe: "CWE-1059",
    owaspAsvs: "V1.1.2",
    nist80053: ["SA-8", "SA-22"],
    wlaScs: "A.8.27",
    govRamp: "Moderate",
    guideId: "sitecore-xp-10-4-lts-operations-hardening",
    fileExtensions: [".cs", ".cshtml"],
    keepWhenSummary:
      "Code directly accesses Sitecore.Context.Item or Sitecore.Data.Database.",
    dropWhenSummary:
      "Line is a comment.",
    mode: "line",
    keepWhen: (ctx                      )          =>
      /\bSitecore\.(Context\.Item|Data\.Database)\b/.test(ctx.line),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath) || isNonCodeLine(ctx.line),
  },
  {
    id: "SC-006",
    suite: "sitecore",
    title: "Sitecore API Key or Edge Token Exposed to Browser Client",
    severity: "critical",
    description:
      "Exposing Sitecore Layout Service keys (sc_apikey) or Experience Edge keys via NEXT_PUBLIC_ enables unauthorized queries and bypasses BFF rate limits.",
    remediation:
      "Keep all Sitecore API keys and context IDs strictly server-only inside Next.js Server Components or BFF Route Handlers.",
    cwe: "CWE-200",
    owaspAsvs: "V2.10.4",
    nist80053: ["IA-5", "SC-7"],
    wlaScs: "A.8.12",
    govRamp: "Moderate/High",
    guideId: "sitecore-content-sdk-2x-nextjs-architecture",
    fileExtensions: [...JS_TS_EXTS, ".env", ".html"],
    keepWhenSummary:
      "References NEXT_PUBLIC_SITECORE_API_KEY, NEXT_PUBLIC_SITECORE_EDGE_*, or client sc_apikey query param.",
    dropWhenSummary:
      "Line is a comment or uses server-only SITECORE_EDGE_CONTEXT_ID.",
    mode: "line",
    keepWhen: (ctx                      )          =>
      /\bNEXT_PUBLIC_SITECORE_(API_KEY|EDGE|EDITING|TOKEN)[A-Z0-9_]*\b|\bsc_apikey\s*=/.test(
        ctx.line,
      ),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath) || isNonCodeLine(ctx.line),
  },
  {
    id: "SC-007",
    suite: "sitecore",
    title: "Sitecore Revalidation or Editing Webhook Missing Signature Check",
    severity: "high",
    description:
      "Sitecore editing/revalidation handlers without constant-time HMAC verification allow attackers to purge surge caches or spoof CMS preview sessions.",
    remediation:
      "Validate X-Signature-256 / JSS editing secret using crypto.timingSafeEqual and reject replayed timestamps.",
    cwe: "CWE-345",
    owaspAsvs: "V4.1.1",
    nist80053: ["IA-2", "SI-7"],
    wlaScs: "G.4.1 / A.8.5",
    govRamp: "Moderate/High",
    guideId: "sitecore-content-sdk-2x-nextjs-architecture",
    fileExtensions: JS_TS_EXTS,
    keepWhenSummary:
      "Sitecore webhook/revalidate/editing route lacks HMAC/timingSafeEqual verification.",
    dropWhenSummary:
      "Route validates signature via timingSafeEqual.",
    mode: "file",
    keepWhen: (ctx                      )          =>
      /(revalidate|editing|sitecore-webhook)/i.test(ctx.filePath) &&
      /\bexport\s+(async\s+)?function\s+(POST|GET)\b/.test(ctx.content) &&
      !/\btimingSafeEqual\b/.test(ctx.content),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath),
  },
  {
    id: "SC-008",
    suite: "sitecore",
    title: "Mixed @sitecore/engage Alongside @sitecore-content-sdk",
    severity: "high",
    description:
      "Bundling legacy @sitecore/engage alongside @sitecore-content-sdk creates duplicate tracking pipelines, bundle bloat, and personalization conflicts.",
    remediation:
      "Remove @sitecore/engage and standardize exclusively on Content SDK 2.x unified cloud events with Sec-GPC opt-out support.",
    cwe: "CWE-1104",
    owaspAsvs: "V14.2.2",
    nist80053: ["CM-7", "SA-22"],
    wlaScs: "A.8.9",
    govRamp: "Moderate",
    guideId: "sitecore-xp-to-sitecoreai-content-sdk-migration",
    fileExtensions: [".json", ...JS_TS_EXTS],
    keepWhenSummary:
      "File references both @sitecore/engage and @sitecore-content-sdk.",
    dropWhenSummary:
      "Only one SDK is present.",
    mode: "file",
    keepWhen: (ctx                      )          => {
      const lower = ctx.filePath.toLowerCase();
      if (lower.endsWith(".json") && !lower.endsWith("package.json")) {
        return false;
      }
      return (
        /@sitecore\/engage\b/.test(ctx.content) &&
        /@sitecore-content-sdk\//.test(ctx.content)
      );
    },
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath),
  },
  {
    id: "SC-009",
    suite: "sitecore",
    title: "Public Draw/Results Endpoint Missing Edge Cache-Control or ISR Directives",
    severity: "high",
    description:
      "High-surge public draw/results endpoints omitting s-maxage / stale-while-revalidate / revalidate (or overusing no-store) risk origin collapse during 10x-50x traffic spikes and degrade browser bfcache restoration.",
    remediation:
      "Return Cache-Control: public, s-maxage=30, stale-while-revalidate=300, stale-if-error=3600 or configure Next.js ISR revalidate, reserving no-store strictly for private authenticated responses so public pages preserve bfcache.",
    cwe: "CWE-400",
    owaspAsvs: "V14.4.6",
    nist80053: ["SC-5"],
    wlaScs: "A.8.6 / A.8.14",
    govRamp: "Moderate/High",
    guideId: "high-surge-edge-caching-bff-architecture",
    fileExtensions: JS_TS_EXTS,
    keepWhenSummary:
      "Route handler or page serving draw/results/jackpot data returns Response without Cache-Control s-maxage or export const revalidate.",
    dropWhenSummary:
      "Route sets s-maxage, stale-while-revalidate, export const revalidate, or intentionally marks authenticated private data.",
    mode: "file",
    keepWhen: (ctx                      )          =>
      /(draw-results|winning-numbers|jackpot|revalidate)/i.test(
        ctx.filePath + "\n" + ctx.content,
      ) &&
      /(\bnew\s+Response\s*\(|\b(NextResponse|Response)\.json\s*\()/.test(
        ctx.content,
      ) &&
      !/(s-maxage|stale-while-revalidate|export\s+const\s+revalidate|Cache-Control["']?\s*:\s*["']private)/i.test(
        ctx.content,
      ),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath),
  },
  {
    id: "SC-010",
    suite: "sitecore",
    title: "Legacy Sitecore.XConnect / xDB Dependency Detected",
    severity: "high",
    description:
      "Sitecore.XConnect ties citizen interaction storage to retiring XP 10.4 infrastructure and expands PII/CCPA compliance scope unnecessarily.",
    remediation:
      "Decommission xConnect/xDB dependencies prior to Wave 4 cutover and isolate necessary citizen data inside GovCloud APIs.",
    cwe: "CWE-1104",
    owaspAsvs: "V1.14.3",
    nist80053: ["SA-22", "PT-2"],
    wlaScs: "A.8.27",
    govRamp: "Moderate",
    guideId: "sitecore-xp-10-4-lts-operations-hardening",
    fileExtensions: DOTNET_EXTS,
    keepWhenSummary:
      "File imports or references Sitecore.XConnect.",
    dropWhenSummary:
      "Line is a comment.",
    mode: "line",
    keepWhen: (ctx                      )          =>
      /\bSitecore\.XConnect\b/.test(ctx.line),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath) || isNonCodeLine(ctx.line),
  },
  {
    id: "SC-011",
    suite: "sitecore",
    title: "Legacy Boxever Script or Queue Reference Detected",
    severity: "medium",
    description:
      "Legacy Boxever (_boxeverq / boxever.min.js) client scripts are deprecated and bypass unified Content SDK consent and Sec-GPC controls.",
    remediation:
      "Remove legacy Boxever scripts and migrate strictly approved, privacy-compliant events to Content SDK 2.x.",
    cwe: "CWE-1104",
    owaspAsvs: "V14.2.3",
    nist80053: ["SA-22", "PT-5"],
    wlaScs: "A.8.8",
    govRamp: "Moderate",
    guideId: "sitecore-xp-10-4-lts-operations-hardening",
    fileExtensions: [...JS_TS_EXTS, ".html", ".cshtml"],
    keepWhenSummary:
      "References _boxeverq or boxever.min.js.",
    dropWhenSummary:
      "Line is a comment.",
    mode: "line",
    keepWhen: (ctx                      )          =>
      /\b(_boxeverq|boxever\.min\.js|boxever\.com)\b/i.test(ctx.line),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath) || isNonCodeLine(ctx.line),
  },
  {
    id: "SC-012",
    suite: "sitecore",
    title: "Synchronous Render-Blocking External Script Tag",
    severity: "medium",
    description:
      "External <script src=\"https://...\"> without defer, async, or type=\"module\" blocks initial HTML parsing, harms Core Web Vitals (LCP/INP), and creates single-point-of-failure outages if a third-party CDN stalls.",
    remediation:
      "Self-host critical scripts or add defer/async/type=\"module\" (plus Subresource Integrity for approved external scripts), while reserving fetchpriority=\"high\" for critical LCP media.",
    cwe: "CWE-829",
    owaspAsvs: "V14.2.3",
    nist80053: ["SC-5", "SA-11"],
    wlaScs: "A.8.28",
    govRamp: "Low/Moderate",
    guideId: "sitecore-content-sdk-2x-nextjs-architecture",
    fileExtensions: [".html", ".cshtml", ".tsx", ".jsx"],
    keepWhenSummary:
      "External http(s) <script src=...> lacks defer, async, or type=module.",
    dropWhenSummary:
      "Script uses local relative src, defer, async, or type=module.",
    mode: "line",
    keepWhen: (ctx                      )          =>
      /<script\b[^>]*\bsrc\s*=\s*["']https?:\/\/[^"']+["'][^>]*>/i.test(ctx.line) &&
      !/\b(defer|async|type\s*=\s*["']module["'])\b/i.test(ctx.line),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath) || isNonCodeLine(ctx.line),
  },
  {
    id: "SC-013",
    suite: "sitecore",
    title: "Analytics/Tracking Script Missing Sec-GPC / CCPA Privacy Opt-Out Guard",
    severity: "high",
    description:
      "Firing behavioral analytics or third-party tracking without checking navigator.globalPrivacyControl / Sec-GPC header violates CCPA/CPRA opt-out rights.",
    remediation:
      "Check both Sec-GPC: 1 (server) and navigator.globalPrivacyControl (client) and suppress non-essential trackers automatically when enabled.",
    cwe: "CWE-359",
    owaspAsvs: "V8.3.4",
    nist80053: ["PT-2", "PT-3", "PT-5"],
    wlaScs: "A.5.34",
    govRamp: "Moderate/High",
    guideId: "secure-state-privacy-ccpa-cpra-engineering",
    fileExtensions: [...JS_TS_EXTS, ".html"],
    keepWhenSummary:
      "File initializes analytics/tracking (gtag, fbq, engage.pageView, trackEvent) without checking globalPrivacyControl or sec-gpc.",
    dropWhenSummary:
      "File checks globalPrivacyControl or sec-gpc before firing tracking events.",
    mode: "file",
    keepWhen: (ctx                      )          =>
      /\b(gtag\s*\(|fbq\s*\(|engage\.pageView|trackAnalyticsEvent)/.test(
        ctx.content,
      ) &&
      !/(globalPrivacyControl|sec-gpc)/i.test(ctx.content),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath),
  },
  {
    id: "SC-014",
    suite: "sitecore",
    title: "Sitecore Image Component Missing Mandatory Alt-Text Validation Guard",
    severity: "high",
    description:
      "Rendering Sitecore <Image field={...} /> without validating alt text or explicit decorative handling causes ADA Title II / WCAG 1.1.1 regressions.",
    remediation:
      "Wrap Sitecore media rendering in a hardened AccessibleImage component requiring non-empty alt text or explicit isDecorative=true -> alt=\"\".",
    cwe: "CWE-1059",
    nist80053: ["SA-8"],
    wlaScs: "A.5.31",
    govRamp: "Low/Moderate",
    wcag: "1.1.1 (A)",
    guideId: "sitecore-authoring-governance-accessibility",
    fileExtensions: [".tsx", ".jsx", ".ts", ".js"],
    keepWhenSummary:
      "JSX renders <Image field={...} /> without alt attribute or AccessibleImage wrapper.",
    dropWhenSummary:
      "Element explicitly supplies alt={...} or alt=\"\" or uses AccessibleImage.",
    mode: "line",
    keepWhen: (ctx                      )          =>
      /<Image\b[^>]*\bfield\s*=\s*\{[^}]+\}[^>]*\/?>/.test(ctx.line) &&
      !/\balt\s*=/.test(ctx.line),
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath) || isNonCodeLine(ctx.line),
  },
  {
    id: "SC-015",
    suite: "sitecore",
    title: "Unbounded Experience Edge GraphQL Query Missing Pagination Limit",
    severity: "medium",
    description:
      "GraphQL children/search queries against Experience Edge without a bounded first: limit risk query complexity timeouts and throttling during surge events.",
    remediation:
      "Add an explicit pagination limit (e.g., children(first: 25) or search(first: 20)) and request only required fields.",
    cwe: "CWE-770",
    owaspAsvs: "V13.4.1",
    nist80053: ["SC-5", "SI-10"],
    wlaScs: "A.8.6",
    govRamp: "Moderate/High",
    guideId: "sitecore-content-sdk-2x-nextjs-architecture",
    fileExtensions: [...JS_TS_EXTS, ".graphql", ".gql"],
    keepWhenSummary:
      "GraphQL query calls children { results ... } or search( without first: pagination bound.",
    dropWhenSummary:
      "Query specifies an explicit first: limit.",
    mode: "file",
    keepWhen: (ctx                      )          => {
      const activeText = ctx.lines
        .filter((l) => !isNonCodeLine(l))
        .join("\n");
      const hasUnboundedChildren =
        /\b(children|ancestors)\s*\{\s*results\b/.test(activeText);
      const hasUnboundedSearch =
        /\bsearch\s*\((?![^)]*\bfirst\s*:)[^)]*\)\s*\{\s*results\b/.test(
          activeText,
        );
      return hasUnboundedChildren || hasUnboundedSearch;
    },
    dropWhen: (ctx                      )          =>
      isSitecoreRuleSelfFile(ctx.filePath),
  },
];
