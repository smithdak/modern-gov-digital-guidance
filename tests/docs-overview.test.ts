import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { findLocalChromiumBinary } from "../src/scanners/wcag-cdp.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const DOCS_DIR = path.join(REPO_ROOT, "docs");
const DESIGN_MD_PATH = path.join(REPO_ROOT, "DESIGN.md");

const EXPECTED_TABS = [
  { id: "tab-overview", mode: "overview", panelId: "panel-overview", label: "Overview" },
  { id: "tab-workbench", mode: "workbench", panelId: "panel-workbench", label: "Team Workbench" },
  { id: "tab-guides", mode: "guides", panelId: "panel-guides", label: "54 Guides" },
  { id: "tab-standards", mode: "standards", panelId: "panel-standards", label: "Standards & Deadlines" },
  { id: "tab-rules", mode: "rules", panelId: "panel-rules", label: "67 Scanner Rules" },
] as const;

const EXPECTED_TOOLS = [
  "pi",
  "release",
  "sitecore",
  "doctor",
  "auditor",
  "scaffold",
] as const;

const EXPECTED_ROLES = ["manager", "dev", "qa", "infra", "sec"] as const;

interface HtmlElement {
  tag: string;
  attrs: Record<string, string>;
  children: HtmlElement[];
  parent: HtmlElement | null;
  textParts: string[];
}

const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function parseAttributes(rawAttrs: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = attrRe.exec(rawAttrs)) !== null) {
    const key = (match[1] ?? "").toLowerCase();
    if (!key) continue;
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    attrs[key] = val;
  }
  return attrs;
}

function parseHtmlTree(html: string): {
  roots: HtmlElement[];
  all: HtmlElement[];
} {
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<!DOCTYPE[^>]*>/gi, "");
  const roots: HtmlElement[] = [];
  const all: HtmlElement[] = [];
  const stack: HtmlElement[] = [];

  const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)([^>]*)>|([^<]+)/g;
  let rawTextParent: string | null = null;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(cleaned)) !== null) {
    const isClosing = match[1] === "/";
    const tagRaw = match[2];
    const rawAttrs = match[3] ?? "";
    const textChunk = match[4];

    if (textChunk !== undefined) {
      if (rawTextParent === null && stack.length > 0) {
        stack[stack.length - 1]?.textParts.push(textChunk);
      }
      continue;
    }
    if (!tagRaw) continue;
    const tag = tagRaw.toLowerCase();

    if (rawTextParent !== null) {
      if (isClosing && tag === rawTextParent) {
        rawTextParent = null;
        stack.pop();
      }
      continue;
    }

    if (isClosing) {
      for (let i = stack.length - 1; i >= 0; i -= 1) {
        if (stack[i]?.tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    const selfClosing = rawAttrs.trimEnd().endsWith("/") || VOID_TAGS.has(tag);
    const parent = stack.length > 0 ? (stack[stack.length - 1] ?? null) : null;
    const node: HtmlElement = {
      tag,
      attrs: parseAttributes(rawAttrs),
      children: [],
      parent,
      textParts: [],
    };
    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
    all.push(node);

    if (!selfClosing) {
      stack.push(node);
      if (tag === "script" || tag === "style") {
        rawTextParent = tag;
      }
    }
  }

  return { roots, all };
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—");
}

function getElementText(node: HtmlElement): string {
  const parts: string[] = [...node.textParts];
  for (const child of node.children) {
    parts.push(getElementText(child));
  }
  return decodeHtmlEntities(parts.join(" ")).replace(/\s+/g, " ").trim();
}

function getClassList(node: HtmlElement): Set<string> {
  return new Set(
    (node.attrs.class ?? "")
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

function hasAncestor(
  node: HtmlElement,
  predicate: (el: HtmlElement) => boolean,
): boolean {
  let cur = node.parent;
  while (cur) {
    if (predicate(cur)) return true;
    cur = cur.parent;
  }
  return false;
}

function collectSubtree(root: HtmlElement): HtmlElement[] {
  const out: HtmlElement[] = [root];
  for (const child of root.children) {
    out.push(...collectSubtree(child));
  }
  return out;
}

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function startStaticDocsServer(): Promise<{
  baseUrl: string;
  close: () => Promise<void>;
}> {
  const mimeTypes: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
  };

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url ?? "/", "http://127.0.0.1");
    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === "/") relPath = "/index.html";
    const resolved = path.resolve(DOCS_DIR, `.${relPath}`);
    if (!resolved.startsWith(DOCS_DIR)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }
    if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      "Content-Type": mimeTypes[ext] ?? "application/octet-stream",
    });
    fs.createReadStream(resolved).pipe(res);
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (!addr || typeof addr === "string") {
        reject(new Error("Failed to bind static docs HTTP server"));
        return;
      }
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () =>
          new Promise<void>((resClose) => {
            server.closeAllConnections?.();
            server.close(() => resClose());
          }),
      });
    });
  });
}

interface CdpSession {
  send: (
    method: string,
    params?: Record<string, unknown>,
  ) => Promise<Record<string, unknown>>;
  evaluate: <T>(expression: string) => Promise<T>;
  navigate: (url: string) => Promise<void>;
  setViewport: (width: number, height: number) => Promise<void>;
  getErrors: () => string[];
  clearErrors: () => void;
  close: () => Promise<void>;
}

async function openCdpSession(
  browserBinary: string,
  initialViewport: { width: number; height: number },
): Promise<CdpSession> {
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "mgd-overview-cdp-"));
  const requestedPort = 9500 + Math.floor(Math.random() * 400);
  const childEnv = { ...process.env };
  delete childEnv.DBUS_SESSION_BUS_ADDRESS;
  const child = spawn(
    browserBinary,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-extensions",
      "--disable-background-networking",
      "--disable-crash-reporter",
      "--disable-breakpad",
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      `--remote-debugging-port=${requestedPort}`,
      `--user-data-dir=${profileDir}`,
      `--window-size=${initialViewport.width},${initialViewport.height}`,
      "about:blank",
    ],
    {
      stdio: ["ignore", "ignore", "pipe"],
      detached: process.platform !== "win32",
      env: childEnv,
    },
  );

  const cleanupProcess = (): void => {
    try {
      child.stderr?.removeAllListeners();
      child.stderr?.destroy();
    } catch {
      // ignore
    }
    if (process.platform !== "win32" && child.pid) {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        // ignore if already exited
      }
    }
    try {
      if (child.exitCode === null) child.kill("SIGKILL");
    } catch {
      // ignore
    }
    try {
      child.unref();
    } catch {
      // ignore
    }
    try {
      fs.rmSync(profileDir, { recursive: true, force: true });
    } catch {
      // ignore transient Windows profile lock
    }
  };

  let ws: WebSocket | null = null;

  try {
    let stderrBuf = "";
    let portFromStderr: number | null = null;
    let earlyExitError: Error | null = null;
    child.once("exit", (code) => {
      if (portFromStderr === null) {
        earlyExitError = new Error(
          `Chromium exited early with code ${String(code)}: ${stderrBuf}`,
        );
      }
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      stderrBuf += chunk.toString("utf8");
      const match = /DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//.exec(stderrBuf);
      if (match && match[1]) {
        portFromStderr = Number(match[1]);
      }
    });

    let pageWsUrl: string | null = null;
    for (let attempt = 0; attempt < 120; attempt += 1) {
      if (earlyExitError) throw earlyExitError;
      const probePort = portFromStderr ?? requestedPort;
      try {
        const listRes = await fetch(`http://127.0.0.1:${probePort}/json/list`, {
          signal: AbortSignal.timeout(1500),
        });
        if (listRes.ok) {
          const targets = (await listRes.json()) as Array<{
            type?: string;
            webSocketDebuggerUrl?: string;
          }>;
          const page = targets.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
          if (page?.webSocketDebuggerUrl) {
            pageWsUrl = page.webSocketDebuggerUrl;
            break;
          }
        }
      } catch {
        // retry while Chromium initializes
      }
      await new Promise((r) => setTimeout(r, 150));
    }
    if (!pageWsUrl) {
      throw new Error(
        `Timed out waiting for Chromium DevTools endpoint on port ${requestedPort}: ${stderrBuf}`,
      );
    }

    const socket = new WebSocket(pageWsUrl);
    ws = socket;
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("CDP WebSocket open timeout")), 5000);
      socket.addEventListener("open", () => {
        clearTimeout(timer);
        resolve();
      });
      socket.addEventListener("error", () => {
        clearTimeout(timer);
        reject(new Error("CDP WebSocket error"));
      });
    });

    let nextId = 1;
    const errors: string[] = [];
    const pending = new Map<
      number,
      {
        resolve: (val: Record<string, unknown>) => void;
        reject: (err: Error) => void;
        timer: ReturnType<typeof setTimeout>;
      }
    >();
    let loadWaiters: Array<() => void> = [];

    socket.addEventListener("message", (ev: MessageEvent) => {
      let parsed: {
        id?: number;
        method?: string;
        params?: Record<string, unknown>;
        result?: Record<string, unknown>;
        error?: { message?: string };
      };
      try {
        parsed = JSON.parse(String(ev.data)) as typeof parsed;
      } catch {
        return;
      }

      if (typeof parsed.id === "number") {
        const entry = pending.get(parsed.id);
        if (entry) {
          pending.delete(parsed.id);
          clearTimeout(entry.timer);
          if (parsed.error) {
            entry.reject(new Error(parsed.error.message ?? "CDP command failed"));
          } else {
            entry.resolve(parsed.result ?? {});
          }
        }
        return;
      }

      if (parsed.method === "Page.loadEventFired") {
        const waiters = loadWaiters;
        loadWaiters = [];
        for (const fn of waiters) fn();
      } else if (parsed.method === "Runtime.consoleAPICalled") {
        const p = parsed.params as {
          type?: string;
          args?: Array<{ value?: unknown; description?: string }>;
        };
        if (p?.type === "error") {
          const msg = (p.args ?? [])
            .map((a) => String(a.value ?? a.description ?? ""))
            .join(" ");
          errors.push(`console.error: ${msg}`);
        }
      } else if (parsed.method === "Runtime.exceptionThrown") {
        const p = parsed.params as {
          exceptionDetails?: { text?: string; exception?: { description?: string } };
        };
        const msg =
          p?.exceptionDetails?.exception?.description ??
          p?.exceptionDetails?.text ??
          "Uncaught exception";
        errors.push(`pageerror: ${msg}`);
      }
    });

    const send = (
      method: string,
      params: Record<string, unknown> = {},
    ): Promise<Record<string, unknown>> =>
      new Promise((resolve, reject) => {
        const id = nextId++;
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`CDP timeout calling ${method}`));
        }, 6000);
        pending.set(id, { resolve, reject, timer });
        socket.send(JSON.stringify({ id, method, params }));
      });

    const evaluate = async <T>(expression: string): Promise<T> => {
      const res = await send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      const exc = res.exceptionDetails as
        | { text?: string; exception?: { description?: string } }
        | undefined;
      if (exc) {
        throw new Error(
          `Runtime.evaluate error: ${exc.exception?.description ?? exc.text ?? "unknown"}`,
        );
      }
      return (res.result as { value: T }).value;
    };

    const setViewport = async (width: number, height: number): Promise<void> => {
      await send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: width <= 480,
      });
    };

    const navigate = async (url: string): Promise<void> => {
      const loadDone = new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 4000);
        loadWaiters.push(() => {
          clearTimeout(timer);
          resolve();
        });
      });
      await send("Page.navigate", { url });
      await loadDone;
      await new Promise((r) => setTimeout(r, 150));
    };

    await send("Page.enable");
    await send("Runtime.enable");
    await setViewport(initialViewport.width, initialViewport.height);

    return {
      send,
      evaluate,
      navigate,
      setViewport,
      getErrors: () => [...errors],
      clearErrors: () => {
        errors.length = 0;
      },
      close: async () => {
        for (const [, entry] of pending) {
          clearTimeout(entry.timer);
        }
        pending.clear();
        try {
          await Promise.race([
            send("Browser.close"),
            new Promise((r) => setTimeout(r, 800)),
          ]);
        } catch {
          // ignore close race
        }
        try {
          socket.close();
        } catch {
          // ignore
        }
        cleanupProcess();
      },
    };
  } catch (err) {
    try {
      ws?.close();
    } catch {
      // ignore
    }
    cleanupProcess();
    throw err;
  }
}

describe("Overview Tab & Landing Page UX Acceptance Suite", () => {
  it("enforces top-level WAI-ARIA tablist order, IDREFs, single h1, and sequential headings", () => {
    const html = fs.readFileSync(path.join(DOCS_DIR, "index.html"), "utf8");
    const { all } = parseHtmlTree(html);

    // 1. Unique non-empty IDs
    const idMap = new Map<string, HtmlElement>();
    for (const node of all) {
      const id = node.attrs.id;
      if (id === undefined) continue;
      assert.ok(id.trim().length > 0, `Empty id attribute found on <${node.tag}>`);
      assert.equal(idMap.has(id), false, `Duplicate id="${id}" in docs/index.html`);
      idMap.set(id, node);
    }

    // 2. All aria-controls, aria-labelledby, aria-describedby IDREFs resolve
    for (const node of all) {
      for (const attr of ["aria-controls", "aria-labelledby", "aria-describedby"] as const) {
        const raw = node.attrs[attr];
        if (!raw) continue;
        for (const refId of raw.split(/\s+/).filter(Boolean)) {
          assert.ok(
            idMap.has(refId),
            `Broken ${attr}="${refId}" on <${node.tag} id="${node.attrs.id ?? ""}">`,
          );
        }
      }
    }

    // 3. Top-level .nav-tablist[role="tablist"] inside <nav class="primary-nav">
    const primaryNav = all.find(
      (n) => n.tag === "nav" && getClassList(n).has("primary-nav"),
    );
    assert.ok(primaryNav, 'Missing <nav class="primary-nav">');
    const navSubtree = collectSubtree(primaryNav);
    const tablist = navSubtree.find(
      (n) => n.attrs.role === "tablist" && getClassList(n).has("nav-tablist"),
    );
    assert.ok(tablist, 'Missing .nav-tablist[role="tablist"] inside .primary-nav');

    const navTabs = collectSubtree(tablist).filter((n) =>
      getClassList(n).has("nav-tab"),
    );
    assert.equal(
      navTabs.length,
      EXPECTED_TABS.length,
      `Expected ${EXPECTED_TABS.length} top-level .nav-tab buttons, found ${navTabs.length}`,
    );

    for (let i = 0; i < EXPECTED_TABS.length; i += 1) {
      const expected = EXPECTED_TABS[i];
      const tab = navTabs[i];
      assert.ok(expected && tab);
      assert.equal(tab.tag, "button");
      assert.equal(tab.attrs.id, expected.id);
      assert.equal(tab.attrs["data-mode"], expected.mode);
      assert.equal(tab.attrs.role, "tab");
      assert.equal(tab.attrs["aria-controls"], expected.panelId);
      assert.equal(
        "aria-pressed" in tab.attrs,
        false,
        `Top-level tab ${expected.id} must NOT carry aria-pressed`,
      );
      assert.equal(
        tab.attrs["aria-selected"],
        i === 0 ? "true" : "false",
        `Tab ${expected.id} default aria-selected mismatch`,
      );
      assert.equal(
        tab.attrs.tabindex,
        i === 0 ? "0" : "-1",
        `Tab ${expected.id} default tabindex mismatch`,
      );
      assert.ok(
        getElementText(tab).includes(expected.label),
        `Tab ${expected.id} missing label "${expected.label}"`,
      );

      const panel = idMap.get(expected.panelId);
      assert.ok(panel, `Missing panel #${expected.panelId}`);
      assert.equal(panel.attrs.role, "tabpanel");
      assert.equal(panel.attrs["aria-labelledby"], expected.id);
      if (i === 0) {
        assert.equal(
          "hidden" in panel.attrs,
          false,
          "#panel-overview must NOT have hidden attribute on initial load",
        );
        assert.equal(
          getClassList(panel).has("is-hidden"),
          false,
          "#panel-overview must NOT have is-hidden class on initial load",
        );
      } else {
        assert.equal(
          "hidden" in panel.attrs,
          true,
          `#${expected.panelId} MUST have hidden attribute on initial load`,
        );
      }
    }

    // 4. Single <h1> and sequential headings across full document & inside #panel-overview
    const headings = all.filter((n) => /^h[1-6]$/.test(n.tag));
    const h1Count = headings.filter((h) => h.tag === "h1").length;
    assert.equal(h1Count, 1, `Expected exactly 1 <h1> in docs/index.html, found ${h1Count}`);
    let prevLevel = 0;
    for (const h of headings) {
      const level = Number(h.tag.slice(1));
      if (prevLevel > 0) {
        assert.ok(
          level <= prevLevel + 1,
          `Heading level skipped from h${prevLevel} to h${level} ("${getElementText(h)}")`,
        );
      }
      prevLevel = level;
    }

    const overviewPanel = idMap.get("panel-overview");
    assert.ok(overviewPanel);
    const overviewHeadings = collectSubtree(overviewPanel).filter((n) =>
      /^h[1-6]$/.test(n.tag),
    );
    assert.equal(
      overviewHeadings.some((h) => h.tag === "h1"),
      false,
      "#panel-overview must not contain an <h1>",
    );
    assert.ok(
      overviewHeadings.filter((h) => h.tag === "h2").length >= 4,
      "#panel-overview should contain at least 4 <h2> section headings",
    );
    let prevOvLevel = 1;
    for (const h of overviewHeadings) {
      const level = Number(h.tag.slice(1));
      assert.ok(level === 2 || level === 3, `Expected h2/h3 in #panel-overview, got h${level}`);
      assert.ok(
        level <= prevOvLevel + 1,
        `#panel-overview heading skipped from h${prevOvLevel} to h${level}`,
      );
      prevOvLevel = level;
    }
  });

  it("provides plain-language onboarding and direct jump controls in #panel-overview", () => {
    const html = fs.readFileSync(path.join(DOCS_DIR, "index.html"), "utf8");
    const { all } = parseHtmlTree(html);
    const overviewPanel = all.find((n) => n.attrs.id === "panel-overview");
    assert.ok(overviewPanel, "Missing #panel-overview");

    const overviewText = getElementText(overviewPanel).toLowerCase();
    // Plain-language orientation: what it does, who it is for, how core pieces fit together
    assert.ok(
      overviewText.includes("offline") && overviewText.includes("public-sector"),
      "Overview must explain in plain language what the product does for public-sector teams",
    );
    assert.ok(
      overviewText.includes("team workbench") &&
        overviewText.includes("54") &&
        overviewText.includes("standards") &&
        overviewText.includes("67"),
      "Overview must explain how the 4 core pieces fit together",
    );
    for (const roleWord of [
      "engineering manager",
      "sitecore",
      "qa",
      "infra",
      "appsec",
    ]) {
      assert.ok(
        overviewText.includes(roleWord),
        `Overview who-it-is-for section missing role context "${roleWord}"`,
      );
    }

    // Direct jump controls [data-nav-mode]
    const subtree = collectSubtree(overviewPanel);
    const navControls = subtree.filter((n) => "data-nav-mode" in n.attrs);
    assert.ok(navControls.length >= 15, "Expected Overview direct jump controls");

    for (const ctrl of navControls) {
      assert.ok(
        ctrl.tag === "button" || (ctrl.tag === "a" && "href" in ctrl.attrs),
        `Overview jump control must be native <button> or <a href>, found <${ctrl.tag}>`,
      );
      assert.ok(
        getElementText(ctrl).length > 0,
        "Every Overview jump control must have non-empty accessible text",
      );
    }

    // All 6 Workbench tools directly reachable
    for (const tool of EXPECTED_TOOLS) {
      const match = navControls.find(
        (c) =>
          c.attrs["data-nav-mode"] === "workbench" &&
          c.attrs["data-nav-tool"] === tool,
      );
      assert.ok(
        match,
        `#panel-overview missing direct jump control for Workbench tool "${tool}"`,
      );
    }

    // Direct jump to 54 Guides + all 5 role-filtered paths
    assert.ok(
      navControls.some(
        (c) => c.attrs["data-nav-mode"] === "guides" && !c.attrs["data-nav-role"],
      ),
      "#panel-overview missing direct jump to 54 Guides",
    );
    for (const role of EXPECTED_ROLES) {
      assert.ok(
        navControls.some(
          (c) =>
            c.attrs["data-nav-mode"] === "guides" &&
            c.attrs["data-nav-role"] === role,
        ),
        `#panel-overview missing role-filtered Guides jump for role "${role}"`,
      );
    }

    // Direct jumps to Standards & Deadlines and 67 Scanner Rules
    assert.ok(
      navControls.some((c) => c.attrs["data-nav-mode"] === "standards"),
      "#panel-overview missing direct jump to Standards & Deadlines",
    );
    assert.ok(
      navControls.some((c) => c.attrs["data-nav-mode"] === "rules"),
      "#panel-overview missing direct jump to 67 Scanner Rules",
    );
  });

  it("enforces zero innerHTML, zero CDNs, Craft Floor Bans, and DESIGN.md parity", () => {
    const html = fs.readFileSync(path.join(DOCS_DIR, "index.html"), "utf8");
    const css = fs.readFileSync(path.join(DOCS_DIR, "styles.css"), "utf8");
    const appJs = fs.readFileSync(path.join(DOCS_DIR, "app.js"), "utf8");
    const designMd = fs.readFileSync(DESIGN_MD_PATH, "utf8");

    // Zero innerHTML / outerHTML / insertAdjacentHTML / document.write in docs/app.js
    assert.equal(
      /\.(innerHTML|outerHTML)\b|\[\s*["'](?:innerHTML|outerHTML)["']\s*\]|insertAdjacentHTML|document\.write/i.test(
        appJs,
      ),
      false,
      "docs/app.js must not contain innerHTML, outerHTML, insertAdjacentHTML, or document.write",
    );

    // Zero outbound network calls or external CDN/font/script URLs
    assert.equal(
      /\bfetch\s*\(|\b(XMLHttpRequest|sendBeacon)\b|\bWebSocket\s*\(|https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(
        appJs,
      ),
      false,
      "docs/app.js must contain zero network requests or external URLs",
    );

    const { all } = parseHtmlTree(html);
    for (const node of all) {
      if (node.tag === "script" && node.attrs.src) {
        assert.equal(
          /^(?:https?:)?\/\//i.test(node.attrs.src),
          false,
          `External <script src="${node.attrs.src}"> is banned`,
        );
      }
      if (
        node.tag === "link" &&
        node.attrs.href &&
        ["stylesheet", "preload", "modulepreload", "icon"].includes(
          (node.attrs.rel ?? "").toLowerCase(),
        )
      ) {
        assert.equal(
          /^(?:https?:)?\/\//i.test(node.attrs.href),
          false,
          `External <link href="${node.attrs.href}"> is banned`,
        );
      }
    }

    const cssClean = stripCssComments(css);
    assert.equal(
      /@import\b|url\(\s*["']?(?:https?:)?\/\//i.test(cssClean),
      false,
      "docs/styles.css must not reference external URLs or @import",
    );

    // Zero transition: all
    assert.equal(
      /transition(?:-property)?\s*:\s*[^;]*\ball\b/i.test(cssClean),
      false,
      "docs/styles.css must never use transition: all",
    );

    // Zero gradient text or gradients
    assert.equal(
      /background-clip\s*:\s*text|-webkit-text-fill-color\s*:\s*transparent|linear-gradient|radial-gradient/i.test(
        cssClean,
      ),
      false,
      "docs/styles.css must not use gradient text or gradients",
    );

    // Zero emoji icons anywhere in docs/index.html, docs/app.js, docs/styles.css
    const emojiRe = /\p{Emoji_Presentation}|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    assert.equal(emojiRe.test(html), false, "docs/index.html must contain zero emoji icons");
    assert.equal(emojiRe.test(appJs), false, "docs/app.js must contain zero emoji icons");
    assert.equal(emojiRe.test(css), false, "docs/styles.css must contain zero emoji icons");

    // Zero kicker/eyebrow classes
    assert.equal(
      /\b(kicker|eyebrow)\b/i.test(cssClean),
      false,
      "docs/styles.css must not define kicker/eyebrow heading labels",
    );
    for (const node of all) {
      const cls = node.attrs.class ?? "";
      assert.equal(
        /\b(kicker|eyebrow)\b/i.test(cls),
        false,
        `docs/index.html must not use kicker/eyebrow class on <${node.tag}>`,
      );
    }

    // Zero nested bordered cards: .overview-card must never be inside .panel-surface
    for (const node of all) {
      if (getClassList(node).has("overview-card")) {
        assert.equal(
          hasAncestor(node, (anc) => getClassList(anc).has("panel-surface")),
          false,
          ".overview-card must never be nested inside .panel-surface",
        );
      }
    }

    // .step-well must remain borderless & rounded CSS blocks must have no one-sided accent stripes
    const cssRuleRe = /([^{}]+)\{([^{}]*)\}/g;
    let cssMatch: RegExpExecArray | null;
    while ((cssMatch = cssRuleRe.exec(cssClean)) !== null) {
      const selector = (cssMatch[1] ?? "").trim();
      const body = cssMatch[2] ?? "";
      if (selector.includes(".step-well")) {
        const hasVisibleBorder =
          /\bborder(?:-(?:top|right|bottom|left))?\s*:\s*(?!none\b|0\b)/i.test(body);
        assert.equal(
          hasVisibleBorder,
          false,
          `.step-well CSS rule ("${selector}") must remain borderless`,
        );
      }
      if (
        /border-radius\s*:/i.test(body) &&
        /\bborder-(?:left|right|top|bottom)\s*:\s*[2-9]\d*px\s+solid/i.test(body)
      ) {
        assert.fail(
          `One-sided accent stripe banned on rounded box selector "${selector}"`,
        );
      }
    }

    // All inline SVGs in #panel-overview and .nav-tablist must have aria-hidden="true"
    const overviewPanel = all.find((n) => n.attrs.id === "panel-overview");
    const primaryNav = all.find(
      (n) => n.tag === "nav" && getClassList(n).has("primary-nav"),
    );
    for (const region of [overviewPanel, primaryNav]) {
      assert.ok(region);
      for (const node of collectSubtree(region)) {
        if (node.tag === "svg") {
          assert.equal(
            node.attrs["aria-hidden"],
            "true",
            "Decorative inline SVG icon must have aria-hidden=\"true\"",
          );
        }
      }
    }

    // DESIGN.md parity for 5 top-level tabs and Orient mode
    assert.ok(designMd.includes("Orient"), "DESIGN.md must document Orient mode");
    for (const tab of EXPECTED_TABS) {
      assert.ok(
        designMd.includes(tab.label),
        `DESIGN.md must document top-level tab "${tab.label}"`,
      );
    }
  });

  it(
    "loads cleanly in headless Chromium over file:// and http://127.0.0.1, navigates every Overview control, supports keyboard tabs, and maintains 0px overflow",
    { timeout: 45_000 },
    async (t) => {
      const browserBinary = findLocalChromiumBinary();
      if (!browserBinary) {
        t.skip("No local Chromium/Edge binary available for CDP acceptance tests");
        return;
      }

      let server: Awaited<ReturnType<typeof startStaticDocsServer>> | null = null;
      let cdp: CdpSession | null = null;

      try {
        server = await startStaticDocsServer();
        cdp = await openCdpSession(browserBinary, { width: 1280, height: 800 });
      const fileUrl = pathToFileURL(path.join(DOCS_DIR, "index.html")).href;
      const httpUrl = `${server.baseUrl}/index.html`;

      // 1. Verify file:// load (double-clicked offline compatibility)
      await cdp.navigate(fileUrl);
      assert.deepEqual(
        cdp.getErrors(),
        [],
        `Console/page errors on file:// load: ${cdp.getErrors().join("; ")}`,
      );

      const fileInitialState = await cdp.evaluate<{
        activeTabId: string | null;
        visiblePanels: string[];
        hiddenPanels: string[];
        statGuides: string;
        statRules: string;
      }>(`(() => {
        const tabs = Array.from(document.querySelectorAll(".nav-tablist .nav-tab"));
        const active = tabs.find((el) => el.getAttribute("aria-selected") === "true");
        const panels = Array.from(document.querySelectorAll(".mode-panel"));
        return {
          activeTabId: active ? active.id : null,
          visiblePanels: panels.filter((p) => !p.hidden).map((p) => p.id),
          hiddenPanels: panels.filter((p) => p.hidden).map((p) => p.id),
          statGuides: document.getElementById("stat-guides")?.textContent?.trim() ?? "",
          statRules: document.getElementById("stat-rules")?.textContent?.trim() ?? "",
        };
      })()`);

      assert.equal(fileInitialState.activeTabId, "tab-overview");
      assert.deepEqual(fileInitialState.visiblePanels, ["panel-overview"]);
      assert.deepEqual(fileInitialState.hiddenPanels, [
        "panel-workbench",
        "panel-guides",
        "panel-standards",
        "panel-rules",
      ]);
      assert.equal(fileInitialState.statGuides, "54");
      assert.equal(fileInitialState.statRules, "67");

      // 2. Verify http://127.0.0.1 load
      cdp.clearErrors();
      await cdp.navigate(httpUrl);
      assert.deepEqual(
        cdp.getErrors(),
        [],
        `Console/page errors on HTTP load: ${cdp.getErrors().join("; ")}`,
      );

      const httpInitialState = await cdp.evaluate<{
        activeTabId: string | null;
        visiblePanels: string[];
        nestedCardCount: number;
        borderedStepWells: number;
        asymmetricRoundedBoxes: number;
      }>(`(() => {
        const tabs = Array.from(document.querySelectorAll(".nav-tablist .nav-tab"));
        const active = tabs.find((el) => el.getAttribute("aria-selected") === "true");
        const panels = Array.from(document.querySelectorAll(".mode-panel"));
        const nestedCardCount = Array.from(
          document.querySelectorAll(".overview-card"),
        ).filter((card) => Boolean(card.closest(".panel-surface"))).length;
        const borderedStepWells = Array.from(
          document.querySelectorAll(".step-well"),
        ).filter((well) => {
          const st = getComputedStyle(well);
          return (
            parseFloat(st.borderTopWidth) > 0 ||
            parseFloat(st.borderRightWidth) > 0 ||
            parseFloat(st.borderBottomWidth) > 0 ||
            parseFloat(st.borderLeftWidth) > 0
          );
        }).length;
        const asymmetricRoundedBoxes = Array.from(
          document.querySelectorAll(".overview-card, .panel-surface, .step-well"),
        ).filter((box) => {
          const st = getComputedStyle(box);
          const radius = parseFloat(st.borderTopLeftRadius || "0");
          if (radius <= 0) return false;
          const widths = [
            parseFloat(st.borderTopWidth || "0"),
            parseFloat(st.borderRightWidth || "0"),
            parseFloat(st.borderBottomWidth || "0"),
            parseFloat(st.borderLeftWidth || "0"),
          ];
          return new Set(widths).size > 1;
        }).length;
        return {
          activeTabId: active ? active.id : null,
          visiblePanels: panels.filter((p) => !p.hidden).map((p) => p.id),
          nestedCardCount,
          borderedStepWells,
          asymmetricRoundedBoxes,
        };
      })()`);

      assert.equal(httpInitialState.activeTabId, "tab-overview");
      assert.deepEqual(httpInitialState.visiblePanels, ["panel-overview"]);
      assert.equal(
        httpInitialState.nestedCardCount,
        0,
        "Found nested .overview-card inside .panel-surface",
      );
      assert.equal(
        httpInitialState.borderedStepWells,
        0,
        "Found bordered .step-well inside .panel-surface",
      );
      assert.equal(
        httpInitialState.asymmetricRoundedBoxes,
        0,
        "Found one-sided accent border on rounded card/panel",
      );

      // 3. Click EVERY Overview [data-nav-mode] control and verify destination, ARIA, hash, and zero errors
      const overviewControlCount = await cdp.evaluate<number>(
        `document.querySelectorAll("#panel-overview [data-nav-mode]").length`,
      );
      assert.ok(overviewControlCount >= 15);

      const seenTools = new Set<string>();
      const seenRoles = new Set<string>();
      const seenModes = new Set<string>();

      for (let idx = 0; idx < overviewControlCount; idx += 1) {
        cdp.clearErrors();
        const clickResult = await cdp.evaluate<{
          expectedMode: string;
          expectedTool: string | null;
          expectedRole: string | null;
          activeTabMode: string | null;
          activeTabSelected: string | null;
          visiblePanels: string[];
          activeToolTab: string | null;
          visibleToolPanels: string[];
          guideRoleValue: string | null;
          guideListCount: number;
          hash: string;
        }>(`(() => {
          document.getElementById("tab-overview")?.click();
          const controls = Array.from(document.querySelectorAll("#panel-overview [data-nav-mode]"));
          const btn = controls[${idx}];
          if (!btn) throw new Error("Missing Overview control at index ${idx}");
          const expectedMode = btn.getAttribute("data-nav-mode") || "";
          const expectedTool = btn.getAttribute("data-nav-tool");
          const expectedRole = btn.getAttribute("data-nav-role");
          btn.click();

          const activeTab = Array.from(document.querySelectorAll(".nav-tablist .nav-tab"))
            .find((el) => el.getAttribute("aria-selected") === "true");
          const visiblePanels = Array.from(document.querySelectorAll(".mode-panel"))
            .filter((p) => !p.hidden)
            .map((p) => p.id);
          const activeSubtab = Array.from(document.querySelectorAll(".subtab-btn"))
            .find((el) => el.getAttribute("aria-selected") === "true");
          const visibleToolPanels = Array.from(document.querySelectorAll(".tool-panel"))
            .filter((p) => !p.hidden)
            .map((p) => p.id);
          const roleSelect = document.getElementById("guide-role-filter");
          const guideItems = document.querySelectorAll("#guide-list button, #guide-list .guide-item");

          return {
            expectedMode,
            expectedTool,
            expectedRole,
            activeTabMode: activeTab?.getAttribute("data-mode") ?? null,
            activeTabSelected: activeTab?.getAttribute("aria-selected") ?? null,
            visiblePanels,
            activeToolTab: activeSubtab?.getAttribute("data-tool") ?? null,
            visibleToolPanels,
            guideRoleValue: roleSelect && "value" in roleSelect ? String(roleSelect.value) : null,
            guideListCount: guideItems.length,
            hash: window.location.hash,
          };
        })()`);

        assert.deepEqual(
          cdp.getErrors(),
          [],
          `Console/page errors clicking Overview control #${idx}: ${cdp.getErrors().join("; ")}`,
        );

        seenModes.add(clickResult.expectedMode);
        assert.equal(clickResult.activeTabMode, clickResult.expectedMode);
        assert.equal(clickResult.activeTabSelected, "true");
        assert.deepEqual(clickResult.visiblePanels, [
          `panel-${clickResult.expectedMode}`,
        ]);

        if (clickResult.expectedMode === "workbench") {
          if (clickResult.expectedTool) {
            seenTools.add(clickResult.expectedTool);
            assert.equal(clickResult.activeToolTab, clickResult.expectedTool);
            assert.deepEqual(clickResult.visibleToolPanels, [
              `tool-${clickResult.expectedTool}`,
            ]);
            if (clickResult.expectedTool === "pi") {
              assert.ok(
                clickResult.hash === "#mode=workbench" ||
                  clickResult.hash === "#mode=workbench&tool=pi",
                `Unexpected hash for pi tool: ${clickResult.hash}`,
              );
            } else {
              assert.equal(
                clickResult.hash,
                `#mode=workbench&tool=${clickResult.expectedTool}`,
              );
            }
          } else {
            assert.ok(clickResult.hash.startsWith("#mode=workbench"));
          }
        } else if (clickResult.expectedMode === "guides") {
          assert.ok(clickResult.hash.startsWith("#mode=guides"));
          if (clickResult.expectedRole) {
            seenRoles.add(clickResult.expectedRole);
            assert.equal(clickResult.guideRoleValue, clickResult.expectedRole);
            assert.ok(
              clickResult.guideListCount > 0,
              `Expected matching guides for role "${clickResult.expectedRole}"`,
            );
          }
        } else {
          assert.equal(clickResult.hash, `#mode=${clickResult.expectedMode}`);
        }
      }

      for (const tool of EXPECTED_TOOLS) {
        assert.ok(seenTools.has(tool), `Did not exercise Overview jump for tool "${tool}"`);
      }
      for (const role of EXPECTED_ROLES) {
        assert.ok(seenRoles.has(role), `Did not exercise Overview jump for role "${role}"`);
      }
      for (const mode of ["workbench", "guides", "standards", "rules"] as const) {
        assert.ok(seenModes.has(mode), `Did not exercise Overview jump for mode "${mode}"`);
      }

      // 4. Keyboard navigation (ArrowRight, ArrowLeft, Home, End) on [role="tablist"] .nav-tab
      await cdp.evaluate(`document.getElementById("tab-overview")?.click(); document.getElementById("tab-overview")?.focus();`);

      const pressNavKey = async (
        key: string,
        code: string,
        vk: number,
      ): Promise<{ activeId: string | null; selectedId: string | null; visiblePanel: string | null }> => {
        await cdp.send("Input.dispatchKeyEvent", {
          type: "keyDown",
          key,
          code,
          windowsVirtualKeyCode: vk,
        });
        await cdp.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          key,
          code,
          windowsVirtualKeyCode: vk,
        });
        return cdp.evaluate(`(() => {
          const selected = Array.from(document.querySelectorAll(".nav-tablist .nav-tab"))
            .find((el) => el.getAttribute("aria-selected") === "true");
          const visible = Array.from(document.querySelectorAll(".mode-panel"))
            .find((p) => !p.hidden);
          return {
            activeId: document.activeElement ? document.activeElement.id : null,
            selectedId: selected ? selected.id : null,
            visiblePanel: visible ? visible.id : null,
          };
        })()`);
      };

      const afterRight = await pressNavKey("ArrowRight", "ArrowRight", 39);
      assert.deepEqual(afterRight, {
        activeId: "tab-workbench",
        selectedId: "tab-workbench",
        visiblePanel: "panel-workbench",
      });

      const afterEnd = await pressNavKey("End", "End", 35);
      assert.deepEqual(afterEnd, {
        activeId: "tab-rules",
        selectedId: "tab-rules",
        visiblePanel: "panel-rules",
      });

      const afterWrapRight = await pressNavKey("ArrowRight", "ArrowRight", 39);
      assert.deepEqual(afterWrapRight, {
        activeId: "tab-overview",
        selectedId: "tab-overview",
        visiblePanel: "panel-overview",
      });

      const afterWrapLeft = await pressNavKey("ArrowLeft", "ArrowLeft", 37);
      assert.deepEqual(afterWrapLeft, {
        activeId: "tab-rules",
        selectedId: "tab-rules",
        visiblePanel: "panel-rules",
      });

      const afterHome = await pressNavKey("Home", "Home", 36);
      assert.deepEqual(afterHome, {
        activeId: "tab-overview",
        selectedId: "tab-overview",
        visiblePanel: "panel-overview",
      });

      // 5. Responsive 0px horizontal overflow across 1280x800 and 390x844 in light and dark themes
      const viewports = [
        { width: 1280, height: 800 },
        { width: 390, height: 844 },
      ] as const;

      for (const vp of viewports) {
        await cdp.setViewport(vp.width, vp.height);
        for (const theme of ["light", "dark"] as const) {
          await cdp.evaluate(`(() => {
            const btn = document.getElementById("theme-toggle");
            const cur = document.documentElement.getAttribute("data-theme");
            if (cur !== "${theme}" && btn) {
              btn.click();
              if (document.documentElement.getAttribute("data-theme") !== "${theme}") {
                btn.click();
              }
            }
            document.getElementById("tab-overview")?.click();
          })()`);
          await new Promise((r) => setTimeout(r, 80));

          const metrics = await cdp.evaluate<{
            themeAttr: string | null;
            scrollWidth: number;
            clientWidth: number;
            bodyScrollWidth: number;
            bodyClientWidth: number;
            innerWidth: number;
            bg: string;
          }>(`(() => ({
            themeAttr: document.documentElement.getAttribute("data-theme"),
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth,
            bodyScrollWidth: document.body.scrollWidth,
            bodyClientWidth: document.body.clientWidth,
            innerWidth: window.innerWidth,
            bg: getComputedStyle(document.body).backgroundColor,
          }))()`);

          assert.equal(metrics.themeAttr, theme);
          assert.ok(
            metrics.scrollWidth <= metrics.clientWidth &&
              metrics.scrollWidth <= metrics.innerWidth &&
              metrics.bodyScrollWidth <= metrics.bodyClientWidth,
            `Horizontal overflow detected at ${vp.width}x${vp.height} (${theme}): scrollWidth=${metrics.scrollWidth}, clientWidth=${metrics.clientWidth}, bodyScrollWidth=${metrics.bodyScrollWidth}, bodyClientWidth=${metrics.bodyClientWidth}, innerWidth=${metrics.innerWidth}`,
          );
          if (vp.width <= 480) {
            assert.equal(metrics.scrollWidth, metrics.innerWidth);
          }
          assert.equal(metrics.innerWidth, vp.width);
        }
      }

      assert.deepEqual(
        cdp.getErrors(),
        [],
        `Unexpected console/page errors during browser acceptance suite: ${cdp.getErrors().join("; ")}`,
      );
    } finally {
      await cdp?.close();
      await server?.close();
    }
  },
  );

  it(
    "restores Overview mode on browser back hashchange to empty hash while preserving in-page anchors",
    { timeout: 45_000 },
    async (t) => {
      const browserBinary = findLocalChromiumBinary();
      if (!browserBinary) {
        t.skip("No local Chromium/Edge binary available for CDP acceptance tests");
        return;
      }

      let server: Awaited<ReturnType<typeof startStaticDocsServer>> | null = null;
      let cdp: CdpSession | null = null;

      try {
        server = await startStaticDocsServer();
        cdp = await openCdpSession(browserBinary, { width: 1280, height: 800 });
      const httpUrl = `${server.baseUrl}/index.html`;
      await cdp.navigate(httpUrl);

      await cdp.evaluate(`window.location.hash = "#mode=workbench&tool=auditor"`);
      await new Promise((r) => setTimeout(r, 80));

      const afterDeepLink = await cdp.evaluate<{
        mode: string | null;
        tool: string | null;
      }>(`(() => ({
        mode: document.querySelector('.nav-tablist .nav-tab[aria-selected="true"]')?.getAttribute("data-mode") ?? null,
        tool: document.querySelector('.subtab-btn[aria-selected="true"]')?.getAttribute("data-tool") ?? null,
      }))()`);
      assert.deepEqual(afterDeepLink, { mode: "workbench", tool: "auditor" });

      // In-page anchor hashchange must preserve active mode
      await cdp.evaluate(`window.location.hash = "#main-content"`);
      await new Promise((r) => setTimeout(r, 80));
      const afterSkipAnchor = await cdp.evaluate<string | null>(
        `document.querySelector('.nav-tablist .nav-tab[aria-selected="true"]')?.getAttribute("data-mode") ?? null`,
      );
      assert.equal(afterSkipAnchor, "workbench");

      // Navigate back past #main-content and #mode=workbench&tool=auditor to root URL ("")
      await cdp.evaluate(`history.back()`);
      await new Promise((r) => setTimeout(r, 80));
      await cdp.evaluate(`history.back()`);
      await new Promise((r) => setTimeout(r, 120));

      const afterBackToRoot = await cdp.evaluate<{
        hash: string;
        mode: string | null;
        visiblePanels: string[];
      }>(`(() => ({
        hash: window.location.hash,
        mode: document.querySelector('.nav-tablist .nav-tab[aria-selected="true"]')?.getAttribute("data-mode") ?? null,
        visiblePanels: Array.from(document.querySelectorAll(".mode-panel"))
          .filter((p) => !p.hidden)
          .map((p) => p.id),
      }))()`);

      assert.equal(afterBackToRoot.hash, "");
      assert.equal(
        afterBackToRoot.mode,
        "overview",
        "Browser back to empty root URL hash must restore Overview mode",
      );
      assert.deepEqual(afterBackToRoot.visiblePanels, ["panel-overview"]);
      assert.deepEqual(cdp.getErrors(), []);
    } finally {
      await cdp?.close();
      await server?.close();
    }
  },
  );
});
