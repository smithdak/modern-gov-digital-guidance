import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
                                                          
import { auditHtmlWcagModeA,                      } from "./wcag-engine.mjs";

                                 
                   
                         
                      
                         
                                  
                               
 

export function findLocalChromiumBinary()                {
  const candidates           = [];
  if (process.platform === "win32") {
    const pf = process.env.ProgramFiles ?? "C:\\Program Files";
    const pfx86 = process.env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)";
    candidates.push(
      path.join(pf, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(pfx86, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(pf, "Microsoft", "Edge", "Application", "msedge.exe"),
      path.join(pfx86, "Microsoft", "Edge", "Application", "msedge.exe"),
    );
  } else if (process.platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    );
  } else {
    candidates.push(
      "/usr/bin/google-chrome",
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
      "/usr/bin/microsoft-edge",
    );
  }

  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

                              
                     
                                                                      
                                                             
                                                                                          
 

async function runCdpDomProbe(
  browserPath        ,
  targetUrl        ,
  viewport                                   ,
)                                     {
  const port = 9300 + Math.floor(Math.random() * 500);
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "mgd-cdp-"));
  const childEnv = { ...process.env };
  delete childEnv.DBUS_SESSION_BUS_ADDRESS;
  const child = spawn(
    browserPath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-extensions",
      "--disable-crash-reporter",
      "--disable-breakpad",
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      `--user-data-dir=${profileDir}`,
      `--remote-debugging-port=${port}`,
      `--window-size=${viewport.width},${viewport.height}`,
      "about:blank",
    ],
    {
      stdio: "ignore",
      detached: process.platform !== "win32",
      env: childEnv,
    },
  );

  const cleanup = ()       => {
    if (process.platform !== "win32" && child.pid) {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        // ignore if already exited
      }
    }
    try {
      child.kill("SIGKILL");
    } catch {
      // ignore cleanup error
    }
    try {
      child.unref();
    } catch {
      // ignore
    }
    try {
      fs.rmSync(profileDir, { recursive: true, force: true });
    } catch {
      // Windows may briefly hold profile locks after kill; ignore non-fatal cleanup race
    }
  };

  try {
    // Poll local CDP HTTP endpoint on loopback only (zero outbound network)
    let wsUrl                = null;
    for (let attempt = 0; attempt < 25; attempt += 1) {
      await new Promise((r) => setTimeout(r, 150));
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/list`, {
          signal: AbortSignal.timeout(2000),
        });
        if (!res.ok) continue;
        const targets = (await res.json())           
                        
                                        
          ;
        const pageTarget = targets.find(
          (t) => t.type === "page" && t.webSocketDebuggerUrl,
        );
        if (pageTarget?.webSocketDebuggerUrl) {
          wsUrl = pageTarget.webSocketDebuggerUrl;
          break;
        }
      } catch {
        // retry until browser starts listening
      }
    }
    if (!wsUrl || typeof WebSocket === "undefined") {
      cleanup();
      return null;
    }

    const ws = new WebSocket(wsUrl);
    await new Promise      ((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("CDP open timeout")), 4000);
      ws.addEventListener("open", () => {
        clearTimeout(timer);
        resolve();
      });
      ws.addEventListener("error", () => {
        clearTimeout(timer);
        reject(new Error("CDP socket error"));
      });
    });

    let msgId = 1;
    let loadResolve                      = null;
    const loadPromise = new Promise      ((resolve) => {
      loadResolve = resolve;
    });

    ws.addEventListener("message", (ev              ) => {
      try {
        const parsed = JSON.parse(String(ev.data))                       ;
        if (parsed.method === "Page.loadEventFired" && loadResolve) {
          loadResolve();
          loadResolve = null;
        }
      } catch {
        // ignore malformed event
      }
    });

    const send = (
      method        ,
      params                          = {},
    )                                   =>
      new Promise((resolve, reject) => {
        const id = msgId++;
        const timer = setTimeout(() => reject(new Error("CDP RPC timeout")), 5000);
        const onMessage = (ev              )       => {
          const parsed = JSON.parse(String(ev.data))     
                        
                                             
           ;
          if (parsed.id === id) {
            clearTimeout(timer);
            ws.removeEventListener("message", onMessage);
            resolve(parsed.result ?? {});
          }
        };
        ws.addEventListener("message", onMessage);
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: 1,
      mobile: viewport.width <= 480,
    });
    await send("Page.navigate", { url: targetUrl });
    await Promise.race([
      loadPromise,
      new Promise((r) => setTimeout(r, 2500)),
    ]);
    await new Promise((r) => setTimeout(r, 200));

    // Probe real keyboard :focus-visible styling using CDP Tab key events
    const focusMissingTargets                                        = [];
    for (let step = 0; step < 10; step += 1) {
      await send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Tab",
        code: "Tab",
        windowsVirtualKeyCode: 9,
      });
      await send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Tab",
        code: "Tab",
        windowsVirtualKeyCode: 9,
      });
      const focusCheck = await send("Runtime.evaluate", {
        returnByValue: true,
        expression: `(() => {
          const el = document.activeElement;
          if (!el || el === document.body || el === document.documentElement) return null;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return null;
          const st = getComputedStyle(el);
          const outlineMissing = st.outlineStyle === 'none' || parseFloat(st.outlineWidth || '0') === 0;
          const shadowMissing = !st.boxShadow || st.boxShadow === 'none';
          const matchesFocusVisible = typeof el.matches === 'function' ? el.matches(':focus-visible') : true;
          if (matchesFocusVisible && outlineMissing && shadowMissing) {
            return {
              tag: el.tagName.toLowerCase(),
              label: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 40)
            };
          }
          return null;
        })()`,
      });
      const hit = (focusCheck.result                                                                 )?.value;
      if (hit && !focusMissingTargets.some((x) => x.tag === hit.tag && x.label === hit.label)) {
        focusMissingTargets.push(hit);
      }
    }

    const evalRes = await send("Runtime.evaluate", {
      returnByValue: true,
      expression: `(() => {
        const expectedWidth = ${viewport.width};
        const overflowPx = Math.max(0, document.documentElement.scrollWidth - Math.min(window.innerWidth, expectedWidth));
        const interactive = Array.from(document.querySelectorAll('button, [role="button"], [role="tab"], input:not([type="hidden"]), select, a[href]'));
        const smallTargets = [];
        for (const el of interactive) {
          const rect = el.getBoundingClientRect();
          const st = getComputedStyle(el);
          if (rect.width === 0 || rect.height === 0 || st.visibility === 'hidden' || st.display === 'none') continue;
          if (el.tagName.toLowerCase() === 'a' && st.display === 'inline' && el.closest('p, li, dd, blockquote')) continue;
          if (rect.width < 24 || rect.height < 24) {
            smallTargets.push({ tag: el.tagName.toLowerCase(), width: Math.round(rect.width), height: Math.round(rect.height) });
          }
        }

        function parseRgba(str) {
          const m = /rgba?\\(\\s*([0-9.]+)\\s*,\\s*([0-9.]+)\\s*,\\s*([0-9.]+)(?:\\s*,\\s*([0-9.]+))?\\s*\\)/.exec(str || '');
          if (!m) return null;
          return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] !== undefined ? Number(m[4]) : 1 };
        }
        function comp(fg, bg) {
          if (fg.a >= 1) return { r: fg.r, g: fg.g, b: fg.b, a: 1 };
          const inv = 1 - fg.a;
          return { r: Math.round(fg.r * fg.a + bg.r * inv), g: Math.round(fg.g * fg.a + bg.g * inv), b: Math.round(fg.b * fg.a + bg.b * inv), a: 1 };
        }
        function lum(c) {
          const fn = (v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
          return 0.2126 * fn(c.r) + 0.7152 * fn(c.g) + 0.0722 * fn(c.b);
        }
        function ratioOf(fg, bg) {
          const l1 = lum(comp(fg, bg));
          const l2 = lum(bg);
          return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
        }
        function effectiveBg(el) {
          const chain = [];
          let cur = el;
          while (cur && cur.nodeType === 1) { chain.push(cur); cur = cur.parentElement; }
          chain.reverse();
          let acc = { r: 255, g: 255, b: 255, a: 1 };
          for (const node of chain) {
            const bg = parseRgba(getComputedStyle(node).backgroundColor);
            if (bg && bg.a > 0) acc = comp(bg, acc);
          }
          return acc;
        }

        const contrastFailures = [];
        const textEls = Array.from(document.querySelectorAll('h1,h2,h3,h4,p,a,button,label,th,td,span')).slice(0, 80);
        for (const el of textEls) {
          const st = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          if (rect.width <= 1 || rect.height <= 1 || st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity || '1') === 0) continue;
          const direct = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => (n.textContent || '').trim()).join(' ').trim();
          if (!direct) continue;
          const fg = parseRgba(st.color);
          if (!fg) continue;
          const bg = effectiveBg(el);
          const ratio = ratioOf(fg, bg);
          const fs = parseFloat(st.fontSize || '16');
          const fw = parseInt(st.fontWeight || '400', 10) || 400;
          const minRatio = (fs >= 24 || (fs >= 18.66 && fw >= 700)) ? 3.0 : 4.5;
          if (ratio < minRatio) {
            contrastFailures.push({ tag: el.tagName.toLowerCase(), ratio, minRatio, text: direct.slice(0, 48) });
            if (contrastFailures.length >= 10) break;
          }
        }

        return { overflowPx, smallTargets: smallTargets.slice(0, 10), contrastFailures };
      })()`,
    });

    ws.close();
    cleanup();
    const val = (evalRes.result                                                                           )?.value;
    if (!val) return null;
    return {
      overflowPx: val.overflowPx,
      smallTargets: val.smallTargets,
      focusMissingTargets,
      contrastFailures: val.contrastFailures,
    };
  } catch {
    cleanup();
    return null;
  }
}

export async function runWcagAuditWithOptionalCdp(
  htmlFilePath        ,
  options                                                                  = {},
)                          {
  const html = fs.readFileSync(htmlFilePath, "utf8");
  // Resolve local relative <link rel="stylesheet" href="..."> files for Mode A CSSOM
  const cssLinks = [
    ...html.matchAll(
      /<link\b[^>]*rel\s*=\s*["']stylesheet["'][^>]*href\s*=\s*["']([^"']+)["'][^>]*>/gi,
    ),
    ...html.matchAll(
      /<link\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*rel\s*=\s*["']stylesheet["'][^>]*>/gi,
    ),
  ];
  const baseDir = path.dirname(path.resolve(htmlFilePath));
  const seenCss = new Set        ();
  const cssParts           = [];
  for (const m of cssLinks) {
    const href = m[1] ?? "";
    if (!href || /^https?:\/\//i.test(href)) continue;
    const resolved = path.resolve(baseDir, href);
    if (seenCss.has(resolved) || !fs.existsSync(resolved)) continue;
    seenCss.add(resolved);
    cssParts.push(fs.readFileSync(resolved, "utf8"));
  }

  const modeAResult = auditHtmlWcagModeA(htmlFilePath, html, {
    level: options.level ?? "aa",
    externalCss: cssParts.join("\n"),
  });

  if (!options.useCdp) {
    return {
      usedCdp: false,
      computedFindings: [],
      modeAResult,
    };
  }

  const browserBinary = findLocalChromiumBinary();
  if (!browserBinary) {
    return {
      usedCdp: false,
      computedFindings: [],
      modeAResult,
    };
  }

  const viewportWidth = options.viewportWidth ?? 1280;
  const targetUrl = pathToFileURL(path.resolve(htmlFilePath)).href;
  const probe = await runCdpDomProbe(browserBinary, targetUrl, {
    width: viewportWidth,
    height: viewportWidth <= 480 ? 844 : 800,
  });

  if (!probe) {
    return {
      usedCdp: false,
      browserBinary,
      computedFindings: [],
      modeAResult,
    };
  }

  const computedFindings                = [];
  const modeATargetTags = new Set(
    modeAResult.findings
      .filter((f) => f.ruleId === "WCAG-014")
      .map((f) => /<([a-z0-9-]+)/i.exec(f.snippet)?.[1]?.toLowerCase() ?? ""),
  );
  const modeAHasFocusFinding = modeAResult.findings.some(
    (f) => f.ruleId === "WCAG-011",
  );
  const modeAHasContrastFinding = modeAResult.findings.some(
    (f) => f.ruleId === "WCAG-012",
  );
  const targetLevel = options.level ?? "aa";

  if (targetLevel !== "a" && probe.overflowPx > 0) {
    computedFindings.push({
      ruleId: "WCAG-015",
      suite: "wcag",
      severity: "high",
      title: "Horizontal Overflow Detected at Rendered Viewport",
      message: `Rendered viewport (${viewportWidth}px) has ${probe.overflowPx}px horizontal overflow (WCAG 1.4.10 Reflow).`,
      remediation:
        "Ensure responsive layouts and stacked card-tables fit strictly within 100% viewport width.",
      filePath: htmlFilePath,
      line: 1,
      column: 1,
      snippet: `scrollWidth > viewportWidth (+${probe.overflowPx}px)`,
      wcag: "1.4.10 (AA)",
      wcagLevel: "aa",
      pourPrinciple: "Perceivable",
      guideId: "ada-title-ii-2027-wcag-22-engineering",
    });
  }

  if (targetLevel !== "a") {
    for (const small of probe.smallTargets) {
      if (modeATargetTags.has(small.tag)) continue;
      computedFindings.push({
        ruleId: "WCAG-014",
        suite: "wcag",
        severity: "high",
        title: "Computed Target Size Below 24x24 CSS px (Mode B CDP)",
        message: `Live bounding rect for <${small.tag}> measured ${small.width}x${small.height}px (< 24x24px WCAG 2.2 SC 2.5.8).`,
        remediation: "Increase min-width and min-height to at least 24x24 CSS px.",
        filePath: htmlFilePath,
        line: 1,
        column: 1,
        snippet: `<${small.tag}> (${small.width}x${small.height}px)`,
        wcag: "2.5.8 (AA)",
        wcagLevel: "aa",
        pourPrinciple: "Operable",
        guideId: "ada-title-ii-2027-wcag-22-engineering",
      });
    }

    if (!modeAHasFocusFinding) {
      for (const fm of probe.focusMissingTargets) {
        computedFindings.push({
          ruleId: "WCAG-011",
          suite: "wcag",
          severity: "high",
          title: "Missing Visible :focus-visible Indicator (Mode B CDP)",
          message: `Keyboard-focused <${fm.tag}> ("${fm.label}") rendered without a visible outline or box-shadow focus indicator.`,
          remediation: "Retain or style a high-contrast >= 2px :focus-visible outline or box-shadow ring.",
          filePath: htmlFilePath,
          line: 1,
          column: 1,
          snippet: `<${fm.tag}>:focus-visible (outline: none)`,
          wcag: "2.4.7 (AA) / 2.4.11 (AA)",
          wcagLevel: "aa",
          pourPrinciple: "Operable",
          guideId: "ada-title-ii-2027-wcag-22-engineering",
        });
      }
    }

    if (!modeAHasContrastFinding) {
      for (const cf of probe.contrastFailures) {
        computedFindings.push({
          ruleId: "WCAG-012",
          suite: "wcag",
          severity: "high",
          title: "Insufficient Computed Text Color Contrast (Mode B CDP)",
          message: `Live getComputedStyle contrast ratio ${cf.ratio}:1 on <${cf.tag}> falls below WCAG AA minimum ${cf.minRatio}:1.`,
          remediation: "Increase foreground/background luminance contrast to >= 4.5:1 (or >= 3.0:1 for large text).",
          filePath: htmlFilePath,
          line: 1,
          column: 1,
          snippet: `<${cf.tag}>${cf.text}</${cf.tag}>`,
          wcag: "1.4.3 (AA)",
          wcagLevel: "aa",
          pourPrinciple: "Perceivable",
          guideId: "ada-title-ii-2027-wcag-22-engineering",
        });
      }
    }
  }

  return {
    usedCdp: true,
    browserBinary,
    overflowPx: probe.overflowPx,
    viewportWidth,
    computedFindings,
    modeAResult,
  };
}
