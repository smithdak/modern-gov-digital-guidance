import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALL_SCANNER_RULES,
  scanSingleFileContent,
} from "../src/scanners/core.ts";
import type { ScannerSuite } from "../src/types.ts";

interface RuleTestCase {
  ruleId: string;
  suite: ScannerSuite;
  filePath: string;
  badContent: string;
  safeContent: string;
}

const STATIC_RULE_CASES: RuleTestCase[] = [
  // 18 Security Rules
  {
    ruleId: "SEC-001",
    suite: "security",
    filePath: "app/view.ts",
    badContent: "el.innerHTML = userBio;",
    safeContent: "el.innerHTML = DOMPurify.sanitize(userBio);",
  },
  {
    ruleId: "SEC-002",
    suite: "security",
    filePath: "app/calc.ts",
    badContent: "const out = eval(formula);",
    safeContent: "const out = JSON.parse(formula);",
  },
  {
    ruleId: "SEC-003",
    suite: "security",
    filePath: "api/DrawsController.cs",
    badContent: 'var q = "SELECT * FROM Draws WHERE Id = " + drawId;',
    safeContent: 'var q = "SELECT * FROM Draws WHERE Id = @drawId";',
  },
  {
    ruleId: "SEC-004",
    suite: "security",
    filePath: "api/search.ts",
    badContent: 'db.users.find({ "$where": "this.id == " + id });',
    safeContent: 'db.users.find({ id: Number(id) });',
  },
  {
    ruleId: "SEC-005",
    suite: "security",
    filePath: "scripts/tool.ts",
    badContent: "execSync(`ls ${userDir}`);",
    safeContent: 'execFileSync("ls", [safeDir]);',
  },
  {
    ruleId: "SEC-006",
    suite: "security",
    filePath: "api/download.ts",
    badContent: "const data = fs.readFileSync(req.query.file);",
    safeContent:
      'const p = path.resolve(root, name); if (!p.startsWith(root)) throw new Error(); fs.readFileSync(req.query.file);',
  },
  {
    ruleId: "SEC-007",
    suite: "security",
    filePath: "api/proxy.ts",
    badContent: "const r = await fetch(req.query.targetUrl);",
    safeContent:
      "const ALLOWED_HOSTS = new Set(['api.gov']); const r = await fetch(req.query.targetUrl);",
  },
  {
    ruleId: "SEC-008",
    suite: "security",
    filePath: "config/secrets.ts",
    badContent: 'const jwt_secret = "LiveProdSecretKeyValue1234567890";',
    safeContent: 'const jwt_secret = process.env.JWT_SECRET || "";',
  },
  {
    ruleId: "SEC-009",
    suite: "security",
    filePath: "src/env.ts",
    badContent: "const k = process.env.NEXT_PUBLIC_BACKEND_API_KEY;",
    safeContent: "const k = process.env.BACKEND_API_KEY;",
  },
  {
    ruleId: "SEC-010",
    suite: "security",
    filePath: "src/headers.ts",
    badContent: `"Content-Security-Policy": "default-src 'self'; script-src 'unsafe-eval'"`,
    safeContent: `"Content-Security-Policy": "default-src 'self'; script-src 'nonce-abc123'"`,
  },
  {
    ruleId: "SEC-011",
    suite: "security",
    filePath: "api/cors.ts",
    badContent:
      'headers["Access-Control-Allow-Origin"] = "*";\nheaders["Access-Control-Allow-Credentials"] = "true";',
    safeContent:
      'headers["Access-Control-Allow-Origin"] = "https://portal.example.gov";\nheaders["Access-Control-Allow-Credentials"] = "true";',
  },
  {
    ruleId: "SEC-012",
    suite: "security",
    filePath: "api/client.ts",
    badContent: "const agent = { rejectUnauthorized: false };",
    safeContent: "const agent = { rejectUnauthorized: true };",
  },
  {
    ruleId: "SEC-013",
    suite: "security",
    filePath: "api/auth.ts",
    badContent: 'cookies().set("session", token, { httpOnly: false, secure: true });',
    safeContent:
      'cookies().set("session", token, { httpOnly: true, secure: true, sameSite: "lax" });',
  },
  {
    ruleId: "SEC-014",
    suite: "security",
    filePath: "src/app/api/revalidate/route.ts",
    badContent: "export async function POST(req: Request) { return new Response('ok'); }",
    safeContent:
      "import { createHmac, timingSafeEqual } from 'node:crypto'; export async function POST(req: Request) { createHmac('sha256', 'k'); timingSafeEqual(a, b); return new Response('ok'); }",
  },
  {
    ruleId: "SEC-015",
    suite: "security",
    filePath: "package.json",
    badContent: '{ "dependencies": { "some-lib": "*" } }',
    safeContent: '{ "dependencies": { "some-lib": "1.2.3" } }',
  },
  {
    ruleId: "SEC-016",
    suite: "security",
    filePath: "api/claim.ts",
    badContent: "console.log('claimant', claimantSsn);",
    safeContent: "console.log('claimant', redact(claimantSsn));",
  },
  {
    ruleId: "SEC-017",
    suite: "security",
    filePath: "config/audit.json",
    badContent: '{ "forceAuditPass": true }',
    safeContent: '{ "forceAuditPass": false }',
  },
  {
    ruleId: "SEC-018",
    suite: "security",
    filePath: "config/deploy.yaml",
    badContent: "bypass_change_freeze: true",
    safeContent: "bypass_change_freeze: false",
  },

  // 12 Infra Rules
  {
    ruleId: "INF-001",
    suite: "infra",
    filePath: "infra/storage.tf",
    badContent: 'container_access_type = "blob"',
    safeContent: 'container_access_type = "private"',
  },
  {
    ruleId: "INF-002",
    suite: "infra",
    filePath: "infra/storage.tf",
    badContent: "encrypted = false",
    safeContent: "encrypted = true",
  },
  {
    ruleId: "INF-003",
    suite: "infra",
    filePath: "infra/nsg.tf",
    badContent: 'destination_port_range = "22"\nsource_address_prefix = "0.0.0.0/0"',
    safeContent: 'destination_port_range = "443"\nsource_address_prefix = "10.0.0.0/8"',
  },
  {
    ruleId: "INF-004",
    suite: "infra",
    filePath: "infra/tls.tf",
    badContent: 'min_tls_version = "TLS1_0"',
    safeContent: 'min_tls_version = "TLS1_2"',
  },
  {
    ruleId: "INF-005",
    suite: "infra",
    filePath: "Dockerfile",
    badContent: "FROM node:22.14.0-alpine\nUSER root\nCMD ['node']",
    safeContent: "FROM node:22.14.0-alpine\nUSER 10001\nCMD ['node']",
  },
  {
    ruleId: "INF-006",
    suite: "infra",
    filePath: "Dockerfile",
    badContent: "FROM node:latest\nUSER 10001",
    safeContent: "FROM node:22.14.0-alpine\nUSER 10001",
  },
  {
    ruleId: "INF-007",
    suite: "infra",
    filePath: "k8s/deploy.yaml",
    badContent:
      "kind: Deployment\nspec:\n  containers:\n    - name: web\n      livenessProbe: {}\n      resources:\n        limits:\n          memory: 256Mi",
    safeContent:
      "kind: Deployment\nspec:\n  containers:\n    - name: web\n      readinessProbe: {}\n      livenessProbe: {}\n      resources:\n        limits:\n          memory: 256Mi",
  },
  {
    ruleId: "INF-008",
    suite: "infra",
    filePath: "k8s/deploy.yaml",
    badContent:
      "kind: Deployment\nspec:\n  containers:\n    - name: web\n      readinessProbe: {}\n      resources:\n        limits:\n          memory: 256Mi",
    safeContent:
      "kind: Deployment\nspec:\n  containers:\n    - name: web\n      readinessProbe: {}\n      livenessProbe: {}\n      resources:\n        limits:\n          memory: 256Mi",
  },
  {
    ruleId: "INF-009",
    suite: "infra",
    filePath: "k8s/deploy.yaml",
    badContent:
      "kind: Deployment\nspec:\n  containers:\n    - name: web\n      readinessProbe: {}\n      livenessProbe: {}",
    safeContent:
      "kind: Deployment\nspec:\n  containers:\n    - name: web\n      readinessProbe: {}\n      livenessProbe: {}\n      resources:\n        limits:\n          cpu: 500m\n          memory: 256Mi",
  },
  {
    ruleId: "INF-010",
    suite: "infra",
    filePath: ".github/workflows/ci.yml",
    badContent: "      - uses: actions/checkout@v4",
    safeContent:
      "      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683",
  },
  {
    ruleId: "INF-011",
    suite: "infra",
    filePath: "infra/cdn.tf",
    badContent: 'resource "azurerm_frontdoor_route" "pub" { name = "pub" }',
    safeContent:
      'resource "azurerm_frontdoor_route" "pub" { name = "pub"\n waf_policy_id = "waf-1" }',
  },
  {
    ruleId: "INF-012",
    suite: "infra",
    filePath: "infra/db.tf",
    badContent: 'resource "azurerm_mssql_database" "prod" { name = "prod" }',
    safeContent:
      'resource "azurerm_mssql_database" "prod" { name = "prod"\n backup_retention_days = 35\n geo_redundant_backup_enabled = true }',
  },

  // 15 Sitecore Rules
  {
    ruleId: "SC-001",
    suite: "sitecore",
    filePath: "package.json",
    badContent: '{ "dependencies": { "@sitecore-jss/sitecore-jss-nextjs": "21.6.0" } }',
    safeContent:
      '{ "dependencies": { "@sitecore-content-sdk/nextjs": "2.0.0" } }',
  },
  {
    ruleId: "SC-002",
    suite: "sitecore",
    filePath: "scjssconfig.json",
    badContent: '{ "sitecore": {} }',
    safeContent: "", // validated via different filename in assertion below
  },
  {
    ruleId: "SC-003",
    suite: "sitecore",
    filePath: "Views/Hero.cshtml",
    badContent: '@Html.Sitecore().Field("Headline")',
    safeContent: '@* @Html.Sitecore().Field("Headline") *@',
  },
  {
    ruleId: "SC-004",
    suite: "sitecore",
    filePath: "Services/PageService.cs",
    badContent: "using Glass.Mapper.Sc;",
    safeContent: "// Migrated away from Glass.Mapper.Sc",
  },
  {
    ruleId: "SC-005",
    suite: "sitecore",
    filePath: "Controllers/NewsController.cs",
    badContent: "var item = Sitecore.Context.Item;",
    safeContent: "// Removed Sitecore.Context.Item direct coupling",
  },
  {
    ruleId: "SC-006",
    suite: "sitecore",
    filePath: "src/client.ts",
    badContent: "const key = process.env.NEXT_PUBLIC_SITECORE_API_KEY;",
    safeContent: "const id = process.env.SITECORE_EDGE_CONTEXT_ID;",
  },
  {
    ruleId: "SC-007",
    suite: "sitecore",
    filePath: "src/app/api/editing/route.ts",
    badContent: "export async function POST() { return new Response('ok'); }",
    safeContent:
      "import { timingSafeEqual } from 'node:crypto'; export async function POST() { timingSafeEqual(a, b); return new Response('ok'); }",
  },
  {
    ruleId: "SC-008",
    suite: "sitecore",
    filePath: "package.json",
    badContent:
      '{ "dependencies": { "@sitecore-content-sdk/nextjs": "2.0.0", "@sitecore/engage": "1.4.0" } }',
    safeContent:
      '{ "dependencies": { "@sitecore-content-sdk/nextjs": "2.0.0" } }',
  },
  {
    ruleId: "SC-009",
    suite: "sitecore",
    filePath: "src/app/api/draw-results/route.ts",
    badContent:
      'export async function GET() { return new Response(JSON.stringify({ draw: 1 })); }',
    safeContent:
      'export async function GET() { return new Response(JSON.stringify({ draw: 1 }), { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300" } }); }',
  },
  {
    ruleId: "SC-010",
    suite: "sitecore",
    filePath: "Portal.csproj",
    badContent: '<PackageReference Include="Sitecore.XConnect" Version="10.4.0" />',
    safeContent: '<PackageReference Include="System.Text.Json" Version="8.0.5" />',
  },
  {
    ruleId: "SC-011",
    suite: "sitecore",
    filePath: "src/tracking.ts",
    badContent: "window._boxeverq.push(['track']);",
    safeContent: "// Removed legacy _boxeverq tracking",
  },
  {
    ruleId: "SC-012",
    suite: "sitecore",
    filePath: "public/index.html",
    badContent: '<script src="https://cdn.example.gov/app.js"></script>',
    safeContent: '<script defer src="https://cdn.example.gov/app.js"></script>',
  },
  {
    ruleId: "SC-013",
    suite: "sitecore",
    filePath: "src/analytics.ts",
    badContent: "gtag('event', 'page_view');",
    safeContent:
      "if (!navigator.globalPrivacyControl) { gtag('event', 'page_view'); }",
  },
  {
    ruleId: "SC-014",
    suite: "sitecore",
    filePath: "src/Hero.tsx",
    badContent: "<Image field={fields.Hero} />",
    safeContent: "<Image field={fields.Hero} alt={fields.Hero.value.alt} />",
  },
  {
    ruleId: "SC-015",
    suite: "sitecore",
    filePath: "src/query.ts",
    badContent: "const q = `query { item { children { results { name } } } }`;",
    safeContent:
      "const q = `query { item { children(first: 25) { results { name } } } }`;",
  },
];

describe("45 Static Scanner Rules (Security 18 + Infra 12 + Sitecore 15)", () => {
  it("registers all 67 rules across 4 suites", () => {
    assert.equal(ALL_SCANNER_RULES.length, 67);
    assert.equal(STATIC_RULE_CASES.length, 45);
  });

  for (const tc of STATIC_RULE_CASES) {
    it(`${tc.ruleId} fires on true positive and suppresses on dropWhen safe case`, () => {
      const bad = scanSingleFileContent(tc.filePath, tc.badContent, [tc.suite]);
      assert.ok(
        bad.findings.some((f) => f.ruleId === tc.ruleId),
        `Expected ${tc.ruleId} to trigger on bad fixture`,
      );

      const safeFile =
        tc.ruleId === "SC-002" ? "sitecore.config.json" : tc.filePath;
      const safe = scanSingleFileContent(safeFile, tc.safeContent, [tc.suite]);
      assert.ok(
        !safe.findings.some((f) => f.ruleId === tc.ruleId),
        `Expected ${tc.ruleId} NOT to trigger on safe fixture`,
      );
    });
  }

  it("catches JSON-quoted SEC-008/SEC-018, LLM PII SEC-016, multi-line SC-015, NextResponse SC-009, and avoids INF-003 protocol=* FP", () => {
    const sec008Json = scanSingleFileContent(
      "config/secrets.json",
      '{ "api_secret": "LiveProdSecretKeyValue1234567890" }',
      ["security"],
    );
    assert.ok(sec008Json.findings.some((f) => f.ruleId === "SEC-008"));

    const sec018Json = scanSingleFileContent(
      "config/deploy.json",
      '{ "skip_ato": true, "bid_rigging": true }',
      ["security"],
    );
    assert.ok(sec018Json.findings.some((f) => f.ruleId === "SEC-018"));

    const sec016Llm = scanSingleFileContent(
      "api/assistant.ts",
      "const res = await openai.chat.completions.create({ prompt: claimantSsn });",
      ["security"],
    );
    assert.ok(sec016Llm.findings.some((f) => f.ruleId === "SEC-016"));

    const safeInf003 = scanSingleFileContent(
      "infra/nsg.tf",
      'resource "azurerm_network_security_rule" "ssh" {\n  protocol = "*"\n  source_address_prefix = "10.0.0.0/8"\n  destination_port_range = "22"\n}',
      ["infra"],
    );
    assert.equal(safeInf003.findings.filter((f) => f.ruleId === "INF-003").length, 0);

    const sc009Next = scanSingleFileContent(
      "src/app/api/draw-results/route.ts",
      "export async function GET() { return NextResponse.json({ numbers: [1, 2, 3] }); }",
      ["sitecore"],
    );
    assert.ok(sc009Next.findings.some((f) => f.ruleId === "SC-009"));

    const sc015Multi = scanSingleFileContent(
      "src/query.graphql",
      "query {\n  item {\n    children {\n      results { name }\n    }\n  }\n}",
      ["sitecore"],
    );
    assert.ok(sc015Multi.findings.some((f) => f.ruleId === "SC-015"));

    const sc015Search = scanSingleFileContent(
      "src/search.graphql",
      'query { search(where: { name: "x" }) { results { name } } }',
      ["sitecore"],
    );
    assert.ok(sc015Search.findings.some((f) => f.ruleId === "SC-015"));

    // Dockerfile.* variants (e.g., Dockerfile.prod) trigger INF-005 & INF-006 cleanly
    const dockerProd = scanSingleFileContent(
      "deploy/Dockerfile.prod",
      "FROM node:latest\nWORKDIR /app\n",
      ["infra"],
    );
    assert.ok(dockerProd.findings.some((f) => f.ruleId === "INF-005"));
    assert.ok(dockerProd.findings.some((f) => f.ruleId === "INF-006"));

    // SEC-001 catches document.writeln and createContextualFragment under sanitization guards
    for (const xssBad of [
      "document.writeln(userHtml);",
      "const frag = range.createContextualFragment(userHtml);",
    ]) {
      const res = scanSingleFileContent("app/render.ts", xssBad, ["security"]);
      assert.ok(res.findings.some((f) => f.ruleId === "SEC-001"), `Expected SEC-001 on ${xssBad}`);
    }
    for (const xssSafe of [
      "document.writeln(DOMPurify.sanitize(userHtml));",
      "const frag = range.createContextualFragment(DOMPurify.sanitize(userHtml));",
      "// range.createContextualFragment(userHtml);",
    ]) {
      const res = scanSingleFileContent("app/render.ts", xssSafe, ["security"]);
      assert.equal(res.findings.filter((f) => f.ruleId === "SEC-001").length, 0, `Expected SEC-001 suppression on ${xssSafe}`);
    }

    // SEC-010 catches 'unsafe-hashes' and script-src data: even when 'nonce-...' is present
    for (const cspBad of [
      `"Content-Security-Policy": "default-src 'self'; script-src 'unsafe-hashes'"`,
      `"Content-Security-Policy": "default-src 'self'; script-src 'nonce-abc123' 'unsafe-hashes'"`,
      `"Content-Security-Policy": "default-src 'self'; script-src 'self' data:"`,
      `"Content-Security-Policy": "default-src 'self'; script-src 'nonce-abc123' data:"`,
    ]) {
      const res = scanSingleFileContent("src/headers.ts", cspBad, ["security"]);
      assert.ok(res.findings.some((f) => f.ruleId === "SEC-010"), `Expected SEC-010 on ${cspBad}`);
    }
    for (const cspSafe of [
      `"Content-Security-Policy": "default-src 'self'; script-src 'nonce-abc123'"`,
      `"Content-Security-Policy": "default-src 'self'; script-src 'nonce-abc123' 'unsafe-inline'"`,
      `"Content-Security-Policy": "default-src 'self'; img-src 'self' data:; script-src 'nonce-abc123'"`,
    ]) {
      const res = scanSingleFileContent("src/headers.ts", cspSafe, ["security"]);
      assert.equal(res.findings.filter((f) => f.ruleId === "SEC-010").length, 0, `Expected SEC-010 suppression on ${cspSafe}`);
    }
  });
});
