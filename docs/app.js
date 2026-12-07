(function () {
  "use strict";

  const DATA = window.__MGD_DOCS_DATA__;
  const ENGINES = window.__MGD_ENGINES__;

  if (!DATA || !ENGINES) {
    return;
  }

  const BLANK_TEMPLATES = {
    pi: "record_type,id,title,discipline,headcount,pto_pct,ktlo_pct,sprint,dev_pts,qa_pts,infra_pts,sec_pts,business_value,time_criticality,risk_reduction,job_size,dependencies,risk_note\nroster,DEV,Developers,Dev,5,10,20,ALL,0,0,0,0,0,0,0,0,,\nroster,QA,QA & A11y,QA,2,5,15,ALL,0,0,0,0,0,0,0,0,,\nroster,INFRA,Cloud & SRE,Infra,2,10,30,ALL,0,0,0,0,0,0,0,0,,\nroster,SEC,AppSec,Sec,1,0,35,ALL,0,0,0,0,0,0,0,0,,\nfeature,FEAT-01,Example Feature,Dev,0,0,0,1,12,4,3,1,13,13,8,5,,\n",
    release: "gate_id,discipline,check_name,status,blocking,owner,evidence,notes\nRG-01,Dev,Unit and contract tests passing,PASS,true,Dev Lead,CI Build,\nRG-02,Accessibility,WCAG 2.2 AA scan + manual keyboard/SR pass,PASS,true,QA Lead,wcag-scan.json,\nRG-03,Infra,Outside change-freeze window & surge tested,PASS,true,Infra Lead,CAB Ticket,\nRG-04,Sec,SAST + SBOM + 0 Critical/High CVEs,PASS,true,Sec Lead,scan.sarif,\n",
    sitecore: "component_id,name,current_stack,uses_mvc,uses_glass_mapper,uses_xconnect,uses_legacy_jss,regulated_pii,peak_surge_critical,monthly_views_k,integration_count,a11y_defects\nCOMP-01,Public Notice Pages,Sitecore JSS 21,false,false,false,true,false,false,250,1,0\nCOMP-02,Legacy Lookup Portal,Sitecore XP 10.4 MVC,true,true,false,false,true,true,1200,4,3\n",
  };

  let lastPiBrief = "";
  let lastRgMarkdown = "";
  let lastScMarkdown = "";
  let lastDoctorReport = null;
  let lastAudReport = null;
  let lastScaffoldOut = null;
  let activeGuideId = DATA.guides[0] ? DATA.guides[0].id : "";
  let currentMode = "overview";
  let activeToolKey = "pi";
  let isHydrating = true;
  let activeTocObserver = null;
  let toastFadeTimer = null;
  let toastHideTimer = null;
  const VALID_MODES = new Set(["overview", "workbench", "guides", "standards", "rules"]);
  const VALID_TOOLS = new Set(["pi", "release", "sitecore", "doctor", "auditor", "scaffold"]);
  const VALID_ROLES = new Set(["all", "manager", "dev", "qa", "infra", "sec"]);
  const VALID_GUIDE_IDS = new Set(DATA.guides.map((g) => g.id));
  const THEME_STORAGE_KEY = "mgd-theme";

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined) continue;
        if (k === "className") node.className = v;
        else if (k === "textContent") node.textContent = v;
        else node.setAttribute(k, String(v));
      }
    }
    if (children) {
      for (const child of children) {
        if (child === null || child === undefined) continue;
        if (typeof child === "string") {
          node.appendChild(document.createTextNode(child));
        } else {
          node.appendChild(child);
        }
      }
    }
    return node;
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }

  function announce(msg) {
    const live = document.getElementById("live-status");
    if (live) live.textContent = msg;
    if (isHydrating || !msg) return;
    const toast = document.getElementById("status-toast");
    if (!toast) return;
    if (toastFadeTimer) {
      clearTimeout(toastFadeTimer);
      toastFadeTimer = null;
    }
    if (toastHideTimer) {
      clearTimeout(toastHideTimer);
      toastHideTimer = null;
    }
    toast.textContent = msg;
    toast.hidden = false;
    toast.classList.add("is-visible");
    toastFadeTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
      if (prefersReducedMotion()) {
        toast.hidden = true;
      } else {
        toastHideTimer = setTimeout(() => {
          toast.hidden = true;
        }, 220);
      }
    }, 3200);
  }

  function copyText(text, label) {
    if (!text) {
      announce("Nothing generated yet to copy.");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => announce(label + " copied to clipboard."),
        () => fallbackCopy(text, label),
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = el("textarea", { className: "sr-only" }, [text]);
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      announce(label + " copied to clipboard.");
    } catch {
      announce("Copy unavailable in this browser context.");
    }
    document.body.removeChild(ta);
  }

  function downloadFile(fileName, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = el("a", { href: url, download: fileName });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildDataTable(columns, rowsData) {
    const theadRow = el(
      "tr",
      null,
      columns.map((c) => el("th", { scope: "col" }, [c.label])),
    );
    const tbodyRows = rowsData.map((rowObj) =>
      el(
        "tr",
        null,
        columns.map((c) => {
          const val = rowObj[c.key];
          const content =
            typeof c.render === "function"
              ? c.render(val, rowObj)
              : val !== undefined && val !== null
                ? String(val)
                : "";
          return el(
            "td",
            { "data-label": c.label },
            Array.isArray(content) ? content : [content],
          );
        }),
      ),
    );

    return el("div", { className: "table-wrap" }, [
      el("table", { className: "data-table" }, [
        el("thead", null, [theadRow]),
        el("tbody", null, tbodyRows),
      ]),
    ]);
  }

  function makeBadge(text, variant) {
    const cls = variant ? "badge badge-" + variant : "badge";
    return el("span", { className: cls }, [text]);
  }

  function wireCsvUpload(dropzoneId, inputId, textareaId, runCallback) {
    const zone = document.getElementById(dropzoneId);
    const input = document.getElementById(inputId);
    const ta = document.getElementById(textareaId);
    if (!zone || !input || !ta) return;

    function handleFile(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        ta.value = String(reader.result || "");
        runCallback();
        announce("Loaded CSV file: " + file.name);
      };
      reader.readAsText(file);
    }

    input.addEventListener("change", () => {
      if (input.files && input.files[0]) {
        handleFile(input.files[0]);
        input.value = "";
      }
    });
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("is-dragover");
    });
    zone.addEventListener("dragleave", () => {
      zone.classList.remove("is-dragover");
    });
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("is-dragover");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
      }
    });
  }

  /* ================= MODE & SUBTAB NAVIGATION ================= */
  const navTabs = Array.from(document.querySelectorAll(".nav-tab"));
  const modePanels = {
    overview: document.getElementById("panel-overview"),
    workbench: document.getElementById("panel-workbench"),
    guides: document.getElementById("panel-guides"),
    standards: document.getElementById("panel-standards"),
    rules: document.getElementById("panel-rules"),
  };

  function syncUrlHash(mode, guideId, toolKey) {
    if (isHydrating || !VALID_MODES.has(mode)) return;
    let nextHash = "#mode=" + encodeURIComponent(mode);
    if (mode === "guides" && guideId && VALID_GUIDE_IDS.has(guideId)) {
      nextHash = "#mode=guides&guide=" + encodeURIComponent(guideId);
    } else if (mode === "workbench") {
      const resolvedTool =
        toolKey && VALID_TOOLS.has(toolKey) ? toolKey : activeToolKey;
      if (resolvedTool && VALID_TOOLS.has(resolvedTool)) {
        nextHash = "#mode=workbench&tool=" + encodeURIComponent(resolvedTool);
      }
    }
    if (window.location.hash !== nextHash) {
      try {
        history.replaceState(null, "", nextHash);
      } catch {}
    }
  }

  function parseStateHash(hashStr) {
    if (!hashStr || hashStr === "#") return null;
    const raw = hashStr.startsWith("#") ? hashStr.slice(1) : hashStr;
    if (
      !raw ||
      raw === "main-content" ||
      raw === "guide-top" ||
      raw.startsWith("sec-") ||
      raw.startsWith("sub-") ||
      !raw.includes("mode=")
    ) {
      return null;
    }
    try {
      const params = new URLSearchParams(raw);
      const mode = params.get("mode");
      if (!mode || !VALID_MODES.has(mode)) return null;
      const tool = params.get("tool");
      const guide = params.get("guide");
      const role = params.get("role");
      return {
        mode,
        tool: tool && VALID_TOOLS.has(tool) ? tool : null,
        guide: guide && VALID_GUIDE_IDS.has(guide) ? guide : null,
        role: role && VALID_ROLES.has(role) ? role : null,
      };
    } catch {
      return null;
    }
  }

  function switchMode(mode, options) {
    if (!VALID_MODES.has(mode)) return;
    const opts = options || {};
    currentMode = mode;
    for (const btn of navTabs) {
      const active = btn.getAttribute("data-mode") === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.setAttribute("tabindex", active ? "0" : "-1");
      if (active && opts.focusTab) btn.focus();
    }
    for (const [key, panel] of Object.entries(modePanels)) {
      if (panel) {
        const isHidden = key !== mode;
        panel.classList.toggle("is-hidden", isHidden);
        panel.hidden = isHidden;
      }
    }
    if (opts.updateHash !== false) {
      syncUrlHash(mode, activeGuideId, activeToolKey);
    }
    if (opts.announce !== false) {
      announce("Switched view to " + mode);
    }
  }

  for (let i = 0; i < navTabs.length; i += 1) {
    const btn = navTabs[i];
    btn.addEventListener("click", () => {
      switchMode(btn.getAttribute("data-mode") || "overview");
    });
    btn.addEventListener("keydown", (e) => {
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (i + 1) % navTabs.length;
      else if (e.key === "ArrowLeft")
        nextIdx = (i - 1 + navTabs.length) % navTabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = navTabs.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        const target = navTabs[nextIdx];
        if (target) {
          switchMode(target.getAttribute("data-mode") || "overview", {
            focusTab: true,
          });
        }
      }
    });
  }

  const subtabBtns = Array.from(document.querySelectorAll(".subtab-btn"));
  const toolPanels = {
    pi: document.getElementById("tool-pi"),
    release: document.getElementById("tool-release"),
    sitecore: document.getElementById("tool-sitecore"),
    doctor: document.getElementById("tool-doctor"),
    auditor: document.getElementById("tool-auditor"),
    scaffold: document.getElementById("tool-scaffold"),
  };

  function switchTool(toolKey, focusTab) {
    if (!VALID_TOOLS.has(toolKey)) return;
    activeToolKey = toolKey;
    for (const btn of subtabBtns) {
      const active = btn.getAttribute("data-tool") === toolKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.setAttribute("tabindex", active ? "0" : "-1");
      if (active && focusTab) btn.focus();
    }
    for (const [key, panel] of Object.entries(toolPanels)) {
      if (panel) {
        const isHidden = key !== toolKey;
        panel.classList.toggle("is-hidden", isHidden);
        panel.hidden = isHidden;
      }
    }
    if (!isHydrating && currentMode === "workbench") {
      syncUrlHash("workbench", activeGuideId, toolKey);
    }
  }

  for (let i = 0; i < subtabBtns.length; i += 1) {
    const btn = subtabBtns[i];
    btn.addEventListener("click", () => {
      switchTool(btn.getAttribute("data-tool") || "pi", false);
    });
    btn.addEventListener("keydown", (e) => {
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (i + 1) % subtabBtns.length;
      else if (e.key === "ArrowLeft")
        nextIdx = (i - 1 + subtabBtns.length) % subtabBtns.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = subtabBtns.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        const target = subtabBtns[nextIdx];
        if (target) switchTool(target.getAttribute("data-tool") || "pi", true);
      }
    });
  }

  /* ================= THEME TOGGLE ================= */
  const themeBtn = document.getElementById("theme-toggle");

  function getSystemPrefersDark() {
    return Boolean(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
  }

  function readStoredTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === "light" || saved === "dark" ? saved : null;
    } catch {
      return null;
    }
  }

  function writeStoredTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {}
  }

  function syncThemeControlUi(effectiveTheme) {
    if (!themeBtn) return;
    const isDark = effectiveTheme === "dark";
    themeBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
    const labelEl = themeBtn.querySelector(".theme-label");
    if (labelEl) {
      labelEl.textContent = isDark ? "Dark" : "Light";
    }
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute("data-theme", theme);
    syncThemeControlUi(theme);
    if (persist) {
      writeStoredTheme(theme);
    }
  }

  const initialStoredTheme = readStoredTheme();
  if (initialStoredTheme) {
    applyTheme(initialStoredTheme, false);
  } else {
    syncThemeControlUi(getSystemPrefersDark() ? "dark" : "light");
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      if (typeof mq.addEventListener === "function") {
        mq.addEventListener("change", () => {
          if (!readStoredTheme() && !document.documentElement.getAttribute("data-theme")) {
            syncThemeControlUi(mq.matches ? "dark" : "light");
          }
        });
      }
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next =
        cur === "dark"
          ? "light"
          : cur === "light"
            ? "dark"
            : getSystemPrefersDark()
              ? "light"
              : "dark";
      applyTheme(next, true);
      announce("Color theme changed to " + next);
    });
  }

  /* ================= ENGINE 1: 10-PERSON PI PLANNER ================= */
  const piInput = document.getElementById("pi-csv-input");
  const piResults = document.getElementById("pi-results");

  function renderPiPlan() {
    if (!piInput || !piResults) return;
    const csv = piInput.value.trim();
    if (!csv) {
      piResults.replaceChildren(
        el("div", { className: "panel-surface" }, [
          el("p", { className: "muted-copy" }, [
            "Paste a PI backlog CSV or click Load Demo to compute cross-discipline utilization, WSJF ranking, and ROAM risks.",
          ]),
        ]),
      );
      return;
    }

    const res = ENGINES.analyzePiPlanCsv(csv);
    lastPiBrief = res.executiveBriefMarkdown;

    const healthVariant =
      res.healthStatus === "GREEN"
        ? "pass"
        : res.healthStatus === "AMBER"
          ? "warn"
          : "fail";

    const summaryPanel = el("div", { className: "panel-surface" }, [
      el("div", { className: "panel-head" }, [
        el("h3", null, ["PI Capacity Health & Bottleneck Summary"]),
        makeBadge("HEALTH: " + res.healthStatus, healthVariant),
      ]),
      el("div", { className: "kpi-row" }, [
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Team Headcount"]),
          el("span", { className: "kpi-value" }, [String(res.totalHeadcount)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Ranked Features"]),
          el("span", { className: "kpi-value" }, [String(res.rankedBacklog.length)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Bottlenecks (>85%)"]),
          el("span", { className: "kpi-value" }, [String(res.bottlenecks.length)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["IP Sprint Feature Load"]),
          el("span", { className: "kpi-value" }, [
            res.ipSprintViolations.length === 0 ? "0% Protected" : res.ipSprintViolations.length + " Violation(s)",
          ]),
        ]),
      ]),
    ]);

    const matrixRows = res.roster.map((r) => {
      const obj = {
        discipline: r.discipline + " (" + r.headcount + ")",
        netCap: r.netSprintCapacity + " pts",
      };
      for (let s = 1; s <= 6; s += 1) {
        const c = res.sprintMatrix.find(
          (x) => x.sprint === s && x.discipline === r.discipline,
        );
        obj["s" + s] = c || { utilizationPct: 0, status: "healthy" };
      }
      return obj;
    });

    function renderCell(cell) {
      const v =
        cell.status === "critical"
          ? "fail"
          : cell.status === "overloaded" || cell.status === "caution"
            ? "warn"
            : "pass";
      return makeBadge(cell.utilizationPct + "%", v);
    }

    const matrixPanel = el("div", { className: "panel-surface" }, [
      el("h3", null, ["Cross-Discipline Sprint Utilization (Sprints 1–5 + IP Sprint)"]),
      buildDataTable(
        [
          { key: "discipline", label: "Discipline" },
          { key: "netCap", label: "Net Cap/Sprint" },
          { key: "s1", label: "Sprint 1", render: renderCell },
          { key: "s2", label: "Sprint 2", render: renderCell },
          { key: "s3", label: "Sprint 3", render: renderCell },
          { key: "s4", label: "Sprint 4", render: renderCell },
          { key: "s5", label: "Sprint 5", render: renderCell },
          { key: "s6", label: "IP (S6)", render: renderCell },
        ],
        matrixRows,
      ),
    ]);

    const wsjfPanel = el("div", { className: "panel-surface" }, [
      el("h3", null, ["WSJF-Ranked PI Backlog"]),
      buildDataTable(
        [
          { key: "id", label: "ID", render: (v) => el("code", null, [v]) },
          { key: "title", label: "Feature" },
          {
            key: "wsjfScore",
            label: "WSJF",
            render: (v) => makeBadge(String(v), "accent"),
          },
          { key: "sprint", label: "Sprint", render: (v) => "S" + v },
          {
            key: "points",
            label: "Load (D/Q/I/S)",
            render: (p) => p.Dev + " / " + p.QA + " / " + p.Infra + " / " + p.Sec,
          },
        ],
        res.rankedBacklog,
      ),
    ]);

    const roamPanel = el("div", { className: "panel-surface" }, [
      el("h3", null, ["ROAM Risk Board (" + res.roamBoard.length + " Items)"]),
      buildDataTable(
        [
          { key: "id", label: "Risk ID", render: (v) => el("code", null, [v]) },
          {
            key: "roamStatus",
            label: "ROAM",
            render: (v, r) =>
              makeBadge(v, r.severity === "High" ? "fail" : "warn"),
          },
          { key: "owner", label: "Owner" },
          { key: "statement", label: "Risk Statement" },
          { key: "mitigation", label: "Mitigation Action" },
        ],
        res.roamBoard,
      ),
    ]);

    const briefPanel = el("div", { className: "panel-surface" }, [
      el("h3", null, ["Copy-Ready Executive PI Objectives Brief"]),
      el("pre", { className: "pre-output" }, [res.executiveBriefMarkdown]),
    ]);

    piResults.replaceChildren(
      summaryPanel,
      matrixPanel,
      wsjfPanel,
      roamPanel,
      briefPanel,
    );
  }

  document.getElementById("pi-load-demo")?.addEventListener("click", () => {
    if (piInput) piInput.value = DATA.demos.piPlanCsv;
    renderPiPlan();
    announce("Loaded 10-person PI Planning demo dataset.");
  });
  document.getElementById("pi-run-btn")?.addEventListener("click", renderPiPlan);
  document.getElementById("pi-copy-brief")?.addEventListener("click", () =>
    copyText(lastPiBrief, "Executive PI Brief"),
  );
  document.getElementById("pi-download-tpl")?.addEventListener("click", () =>
    downloadFile("pi-backlog-template.csv", BLANK_TEMPLATES.pi, "text/csv"),
  );
  document.getElementById("pi-print")?.addEventListener("click", () => window.print());
  wireCsvUpload("pi-dropzone", "pi-file-input", "pi-csv-input", renderPiPlan);

  /* ================= ENGINE 2: GO/NO-GO RELEASE GATE ================= */
  const rgInput = document.getElementById("rg-csv-input");
  const rgResults = document.getElementById("rg-results");

  function renderReleaseGate() {
    if (!rgInput || !rgResults) return;
    const csv = rgInput.value.trim();
    if (!csv) {
      lastRgMarkdown = "";
      rgResults.replaceChildren(
        el("div", { className: "panel-surface" }, [
          el("p", { className: "muted-copy" }, [
            "Paste a release readiness checklist CSV or click Load Demo to compute a deterministic GO, CONDITIONAL, or NO-GO verdict.",
          ]),
        ]),
      );
      return;
    }
    const res = ENGINES.evaluateReleaseGateCsv(csv);
    lastRgMarkdown = res.markdownSummary;

    const variant =
      res.verdict === "GO"
        ? "pass"
        : res.verdict === "CONDITIONAL"
          ? "warn"
          : "fail";

    const headerPanel = el("div", { className: "panel-surface" }, [
      el("div", { className: "panel-head" }, [
        el("h3", null, ["Release Readiness Verdict"]),
        makeBadge("VERDICT: " + res.verdict, variant),
      ]),
      el("div", { className: "kpi-row" }, [
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Total Checks"]),
          el("span", { className: "kpi-value" }, [String(res.totalChecks)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Passed"]),
          el("span", { className: "kpi-value" }, [String(res.passedCount)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Blocking Failures"]),
          el("span", { className: "kpi-value" }, [String(res.blockingFailures.length)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Waived"]),
          el("span", { className: "kpi-value" }, [String(res.waivedCount)]),
        ]),
      ]),
    ]);

    const blocks = [headerPanel];
    if (res.blockingFailures.length > 0) {
      blocks.push(
        el("div", { className: "panel-surface" }, [
          el("h3", null, ["Blocking Items Preventing Cutover"]),
          buildDataTable(
            [
              { key: "gateId", label: "Gate", render: (v) => el("code", null, [v]) },
              { key: "discipline", label: "Discipline" },
              { key: "owner", label: "Owner" },
              { key: "checkName", label: "Failed Gate" },
              { key: "notes", label: "Blocking Notes" },
            ],
            res.blockingFailures,
          ),
        ]),
      );
    }

    const discRows = Object.entries(res.byDiscipline).map(([d, c]) => ({
      discipline: d,
      passed: c.passed,
      failed: c.failed,
      waived: c.waived,
    }));

    blocks.push(
      el("div", { className: "panel-surface" }, [
        el("h3", null, ["Status by Discipline"]),
        buildDataTable(
          [
            { key: "discipline", label: "Discipline" },
            { key: "passed", label: "Passed", render: (v) => makeBadge(String(v), "pass") },
            { key: "failed", label: "Failed", render: (v) => makeBadge(String(v), v > 0 ? "fail" : "pass") },
            { key: "waived", label: "Waived", render: (v) => makeBadge(String(v), v > 0 ? "warn" : "pass") },
          ],
          discRows,
        ),
      ]),
    );

    rgResults.replaceChildren(...blocks);
  }

  document.getElementById("rg-load-demo")?.addEventListener("click", () => {
    if (rgInput) rgInput.value = DATA.demos.releaseGateCsv;
    renderReleaseGate();
    announce("Loaded release gate demo checklist.");
  });
  document.getElementById("rg-run-btn")?.addEventListener("click", renderReleaseGate);
  document.getElementById("rg-copy-btn")?.addEventListener("click", () =>
    copyText(lastRgMarkdown, "Release Gate Verdict"),
  );
  document.getElementById("rg-download-tpl")?.addEventListener("click", () =>
    downloadFile("release-gate-template.csv", BLANK_TEMPLATES.release, "text/csv"),
  );
  wireCsvUpload("rg-dropzone", "rg-file-input", "rg-csv-input", renderReleaseGate);

  /* ================= ENGINE 3: SITECORE MODERNIZATION SCORER ================= */
  const scInput = document.getElementById("sc-csv-input");
  const scResults = document.getElementById("sc-results");

  function renderModernization() {
    if (!scInput || !scResults) return;
    const csv = scInput.value.trim();
    if (!csv) {
      lastScMarkdown = "";
      scResults.replaceChildren(
        el("div", { className: "panel-surface" }, [
          el("p", { className: "muted-copy" }, [
            "Paste a Sitecore component inventory CSV or click Load Demo to score complexity and sequence Strangler-Fig migration waves.",
          ]),
        ]),
      );
      return;
    }
    const res = ENGINES.scoreModernizationCsv(csv);
    lastScMarkdown = res.executiveSummaryMarkdown;

    const overview = el("div", { className: "panel-surface" }, [
      el("h3", null, ["Strangler-Fig Modernization Wave Summary"]),
      el("div", { className: "kpi-row" }, [
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Components Scored"]),
          el("span", { className: "kpi-value" }, [String(res.components.length)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Avg Complexity"]),
          el("span", { className: "kpi-value" }, [res.averageComplexity + "/100"]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Urgent JSS EOL (Jun 2026)"]),
          el("span", { className: "kpi-value" }, [String(res.urgentEolFlags.length)]),
        ]),
      ]),
      buildDataTable(
        [
          {
            key: "recommendedWave",
            label: "Wave",
            render: (w) => makeBadge("Wave " + w, w === 1 ? "pass" : w <= 3 ? "accent" : "warn"),
          },
          { key: "componentId", label: "ID", render: (v) => el("code", null, [v]) },
          { key: "name", label: "Component" },
          { key: "currentStack", label: "Current Stack" },
          {
            key: "complexityScore",
            label: "Complexity",
            render: (s) => makeBadge(s + "/100", s >= 75 ? "fail" : s >= 50 ? "warn" : "pass"),
          },
          { key: "rationale", label: "Migration Drivers" },
        ],
        res.components,
      ),
    ]);

    const wavePanel = el("div", { className: "panel-surface" }, [
      el("h3", null, ["Wave Exit Criteria (XP 10.4 LTS Horizon: Dec 2027)"]),
      buildDataTable(
        [
          { key: "name", label: "Wave" },
          { key: "count", label: "Count" },
          { key: "exitCriteria", label: "Exit Criteria" },
        ],
        res.waveSummary,
      ),
    ]);

    scResults.replaceChildren(overview, wavePanel);
  }

  document.getElementById("sc-load-demo")?.addEventListener("click", () => {
    if (scInput) scInput.value = DATA.demos.sitecoreInventoryCsv;
    renderModernization();
    announce("Loaded Sitecore inventory demo.");
  });
  document.getElementById("sc-run-btn")?.addEventListener("click", renderModernization);
  document.getElementById("sc-copy-btn")?.addEventListener("click", () =>
    copyText(lastScMarkdown, "Sitecore Wave Plan"),
  );
  document.getElementById("sc-download-tpl")?.addEventListener("click", () =>
    downloadFile("sitecore-inventory-template.csv", BLANK_TEMPLATES.sitecore, "text/csv"),
  );
  wireCsvUpload("sc-dropzone", "sc-file-input", "sc-csv-input", renderModernization);

  /* ================= ENGINE 4: WORKSPACE STACK DOCTOR ================= */
  const docWorkspaceInput = document.getElementById("doc-workspace-name");
  const docPathsInput = document.getElementById("doc-paths-input");
  const docResults = document.getElementById("doc-results");
  const docDropzone = document.getElementById("doc-dropzone");
  const docFileInput = document.getElementById("doc-file-input");
  const doctorContentMap = new Map();
  let doctorDemoLoaded = false;

  function renderDoctor() {
    if (!docPathsInput || !docResults) return;
    const rawPaths = docPathsInput.value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (rawPaths.length === 0) {
      lastDoctorReport = null;
      docResults.replaceChildren(
        el("div", { className: "panel-surface" }, [
          el("p", { className: "muted-copy" }, [
            "Drop repository files (package.json, *.csproj, *.tf, *.bicep, Dockerfile, .github/workflows/*.yml), paste repo file paths above, or click Load Demo to detect stacks and recommended guides.",
          ]),
        ]),
      );
      return;
    }

    const workspaceLabel =
      (docWorkspaceInput ? docWorkspaceInput.value.trim() : "") || ".";
    const files = rawPaths.map((filePath) => {
      const normKey = filePath.replace(/\\/g, "/").replace(/^\.\//, "");
      const content =
        doctorContentMap.get(filePath) ?? doctorContentMap.get(normKey);
      return content ? { path: filePath, content } : { path: filePath };
    });

    const report = ENGINES.analyzeWorkspaceFiles(workspaceLabel, files);
    lastDoctorReport = report;

    const stackBadges = report.detectedStacks.map((stack) => {
      const lower = stack.toLowerCase();
      const variant = lower.includes("eol")
        ? "fail"
        : lower.includes("legacy")
          ? "warn"
          : lower.includes("content sdk") || lower.includes("next.js")
            ? "pass"
            : "accent";
      return makeBadge(stack, variant);
    });

    const summaryPanel = el("div", { className: "panel-surface" }, [
      el("div", { className: "panel-head" }, [
        el("h3", null, ["Workspace Stack & Delivery Profile Recommendation"]),
        makeBadge("PROFILE: " + report.recommendedProfile, "accent"),
      ]),
      el("div", { className: "kpi-row" }, [
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Files Inspected"]),
          el("span", { className: "kpi-value" }, [String(files.length)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Detected Stacks"]),
          el("span", { className: "kpi-value" }, [String(report.detectedStacks.length)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Risk Signals"]),
          el("span", { className: "kpi-value" }, [String(report.riskSignals.length)]),
        ]),
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["Priority Guides"]),
          el("span", { className: "kpi-value" }, [String(report.recommendedGuides.length)]),
        ]),
      ]),
      el("div", { className: "reader-meta-row" }, stackBadges),
    ]);

    const blocks = [summaryPanel];

    if (report.riskSignals.length > 0) {
      const signalRows = report.riskSignals.map((sig) => ({
        level: sig.startsWith("CRITICAL") ? "CRITICAL" : "LIFECYCLE",
        signal: sig,
      }));
      blocks.push(
        el("div", { className: "panel-surface" }, [
          el("h3", null, ["Priority Lifecycle & Compliance Risk Signals"]),
          buildDataTable(
            [
              {
                key: "level",
                label: "Priority",
                render: (lvl) => makeBadge(lvl, lvl === "CRITICAL" ? "fail" : "warn"),
              },
              { key: "signal", label: "Signal" },
            ],
            signalRows,
          ),
        ]),
      );
    }

    blocks.push(
      el("div", { className: "panel-surface" }, [
        el("h3", null, ["Recommended Priority Guides"]),
        buildDataTable(
          [
            {
              key: "id",
              label: "Guide",
              render: (gid) => {
                const btn = el("button", { type: "button", className: "guide-ref-btn" }, [gid]);
                btn.addEventListener("click", () => openGuideById(gid));
                return btn;
              },
            },
            { key: "reason", label: "Why Recommended" },
          ],
          report.recommendedGuides,
        ),
      ]),
    );

    blocks.push(
      el("div", { className: "panel-surface" }, [
        el("h3", null, ["Recommended Offline CLI Commands"]),
        el("pre", { className: "pre-output" }, [
          report.recommendedCommands.map((c) => "$ " + c).join("\n"),
        ]),
      ]),
    );

    docResults.replaceChildren(...blocks);
  }

  function loadDoctorDemo() {
    if (!docPathsInput || !DATA.demos.doctorFiles) return;
    doctorContentMap.clear();
    const paths = [];
    for (const item of DATA.demos.doctorFiles) {
      paths.push(item.path);
      if (item.content) doctorContentMap.set(item.path, item.content);
    }
    if (docWorkspaceInput) {
      docWorkspaceInput.value = DATA.demos.doctorWorkspace || "examples/sample-gov-portal";
    }
    docPathsInput.value = paths.join("\n");
    doctorDemoLoaded = true;
    renderDoctor();
  }

  function readAllDirectoryEntries(dirEntry) {
    return new Promise((resolve) => {
      const reader = dirEntry.createReader();
      const all = [];
      function readBatch() {
        reader.readEntries(
          (batch) => {
            if (!batch || batch.length === 0) {
              all.sort((a, b) => a.name.localeCompare(b.name));
              resolve(all);
              return;
            }
            for (const item of batch) all.push(item);
            readBatch();
          },
          () => resolve(all),
        );
      }
      readBatch();
    });
  }

  function readEntryAsFile(fileEntry) {
    return new Promise((resolve) => {
      fileEntry.file(
        (file) => resolve(file),
        () => resolve(null),
      );
    });
  }

  async function collectDroppedEntries(entries, maxFiles) {
    const skipDirs = new Set(["node_modules", ".git", ".tmp", "coverage"]);
    const collected = [];

    async function walkEntry(entry, prefix) {
      if (!entry || collected.length >= maxFiles) return;
      if (entry.isFile) {
        const file = await readEntryAsFile(entry);
        if (file && collected.length < maxFiles) {
          collected.push({
            file,
            relPath: prefix ? prefix + "/" + entry.name : entry.name,
          });
        }
      } else if (entry.isDirectory) {
        if (skipDirs.has(entry.name)) return;
        const nextPrefix = prefix ? prefix + "/" + entry.name : entry.name;
        const children = await readAllDirectoryEntries(entry);
        for (const child of children) {
          if (collected.length >= maxFiles) break;
          await walkEntry(child, nextPrefix);
        }
      }
    }

    const sortedRoots = Array.from(entries || []).sort((a, b) =>
      String((a && a.name) || "").localeCompare(String((b && b.name) || "")),
    );
    const singleRootDir =
      sortedRoots.length === 1 &&
      sortedRoots[0] &&
      sortedRoots[0].isDirectory &&
      !skipDirs.has(sortedRoots[0].name)
        ? sortedRoots[0]
        : null;

    if (singleRootDir) {
      const children = await readAllDirectoryEntries(singleRootDir);
      for (const child of children) {
        if (collected.length >= maxFiles) break;
        await walkEntry(child, "");
      }
    } else {
      for (const entry of sortedRoots) {
        if (collected.length >= maxFiles) break;
        await walkEntry(entry, "");
      }
    }
    return collected;
  }

  function ingestDoctorFiles(fileItems, options) {
    const opts = options || {};
    const incoming = Array.from(fileItems || []).map((item) =>
      item && item.file
        ? item
        : {
            file: item,
            relPath: (item && (item.webkitRelativePath || item.name)) || "",
          },
    );
    if (!docPathsInput) return;
    if (incoming.length === 0) {
      announce(
        "No analyzable repository files found (ignored node_modules, .git, .tmp, coverage).",
      );
      return;
    }

    const hadEmptyPaths = docPathsInput.value.trim().length === 0;
    const demoLabel = DATA.demos.doctorWorkspace || "examples/sample-gov-portal";
    if (doctorDemoLoaded || opts.replaceWorkspace) {
      doctorContentMap.clear();
      docPathsInput.value = "";
      doctorDemoLoaded = false;
    }
    if (
      docWorkspaceInput &&
      (opts.workspaceName ||
        hadEmptyPaths ||
        docWorkspaceInput.value.trim() === "" ||
        docWorkspaceInput.value.trim() === demoLabel)
    ) {
      const firstRel = incoming[0] && incoming[0].relPath;
      docWorkspaceInput.value =
        opts.workspaceName ||
        (firstRel && firstRel.includes("/")
          ? firstRel.split("/")[0] || "uploaded-workspace"
          : "uploaded-workspace");
    }

    const existingPaths = new Set(
      docPathsInput.value
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0),
    );

    let pending = incoming.length;
    function finishOne() {
      pending -= 1;
      if (pending <= 0) {
        docPathsInput.value = Array.from(existingPaths).sort().join("\n");
        renderDoctor();
        announce("Analyzed " + incoming.length + " uploaded file(s) in Workspace Doctor.");
      }
    }

    const maxReadBytes = ENGINES.DOCTOR_MAX_CONTENT_READ_BYTES || 131072;
    const shouldReadContent =
      typeof ENGINES.shouldReadDoctorContent === "function"
        ? ENGINES.shouldReadDoctorContent
        : () => true;

    for (const { file, relPath: rawRel } of incoming) {
      const relPath = String(rawRel || "")
        .replace(/\\/g, "/")
        .replace(/^\.\//, "");
      if (!relPath || !file) {
        finishOne();
        continue;
      }
      existingPaths.add(relPath);
      if (shouldReadContent(relPath) && file.size <= maxReadBytes) {
        const reader = new FileReader();
        reader.onload = () => {
          doctorContentMap.set(relPath, String(reader.result || ""));
          finishOne();
        };
        reader.onerror = () => {
          doctorContentMap.delete(relPath);
          finishOne();
        };
        reader.readAsText(file);
      } else {
        doctorContentMap.delete(relPath);
        finishOne();
      }
    }
  }

  document.getElementById("doc-load-demo")?.addEventListener("click", () => {
    loadDoctorDemo();
    announce("Loaded synthetic sample-gov-portal workspace into Workspace Doctor.");
  });
  document.getElementById("doc-clear-btn")?.addEventListener("click", () => {
    doctorContentMap.clear();
    doctorDemoLoaded = false;
    if (docPathsInput) docPathsInput.value = "";
    if (docWorkspaceInput) docWorkspaceInput.value = "";
    renderDoctor();
    announce("Cleared Workspace Doctor files.");
  });
  document.getElementById("doc-run-btn")?.addEventListener("click", renderDoctor);
  document.getElementById("doc-copy-btn")?.addEventListener("click", () => {
    if (lastDoctorReport) {
      copyText(ENGINES.formatDoctorReport(lastDoctorReport), "Workspace Doctor Report");
    } else {
      announce("Run Workspace Doctor first before copying the report.");
    }
  });
  docFileInput?.addEventListener("change", () => {
    if (docFileInput.files && docFileInput.files.length > 0) {
      ingestDoctorFiles(docFileInput.files);
      docFileInput.value = "";
    }
  });
  if (docDropzone) {
    docDropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      docDropzone.classList.add("is-dragover");
    });
    docDropzone.addEventListener("dragleave", () => {
      docDropzone.classList.remove("is-dragover");
    });
    docDropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      docDropzone.classList.remove("is-dragover");
      const items = e.dataTransfer && e.dataTransfer.items;
      if (items && items.length > 0) {
        const entries = [];
        let hasDirectory = false;
        for (const item of Array.from(items)) {
          if (typeof item.webkitGetAsEntry !== "function") continue;
          const entry = item.webkitGetAsEntry();
          if (entry) {
            entries.push(entry);
            if (entry.isDirectory) hasDirectory = true;
          }
        }
        if (hasDirectory && entries.length > 0) {
          const singleDirName =
            entries.length === 1 && entries[0].isDirectory ? entries[0].name : "";
          collectDroppedEntries(entries, 400).then((collected) =>
            ingestDoctorFiles(collected, {
              replaceWorkspace: Boolean(singleDirName),
              workspaceName: singleDirName || undefined,
            }),
          );
          return;
        }
      }
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        ingestDoctorFiles(e.dataTransfer.files);
      }
    });
  }

  /* ================= OFFLINE CODE / CONFIG / WCAG AUDITOR ================= */
  const audFile = document.getElementById("aud-filename");
  const audSuite = document.getElementById("aud-suite");
  const audLevel = document.getElementById("aud-wcag-level");
  const audSource = document.getElementById("aud-source");
  const audResults = document.getElementById("aud-results");

  function runOfflineAudit() {
    if (!audFile || !audSuite || !audLevel || !audSource || !audResults) return;
    const filename = audFile.value.trim() || "sample.html";
    const source = audSource.value;
    if (!source.trim()) {
      lastAudReport = null;
      audResults.replaceChildren(
        el("div", { className: "panel-surface" }, [
          el("p", { className: "muted-copy" }, [
            "Paste source code, Terraform/Bicep, Dockerfile, Kubernetes YAML, or HTML — or click a Demo button above — to run the 67-rule offline audit.",
          ]),
        ]),
      );
      return;
    }

    const suiteSel = audSuite.value;
    const suites =
      suiteSel === "all"
        ? ["security", "infra", "sitecore", "wcag"]
        : [suiteSel];
    const wcagLevel = audLevel.value;

    const single = ENGINES.scanSingleFileContent(filename, source, suites, {
      wcagLevel,
    });
    const report = ENGINES.buildScanReport({
      target: filename,
      suites,
      filesScanned: 1,
      findings: single.findings,
      pourScore: single.pourScore,
      wcagMode: "mode-a-static",
      wcagLevel,
    });
    lastAudReport = report;

    const gradeVariant =
      report.score >= 90 ? "pass" : report.score >= 70 ? "warn" : "fail";

    const kpis = [
      el("div", { className: "kpi-item" }, [
        el("span", { className: "kpi-label" }, ["Readiness Score"]),
        el("span", { className: "kpi-value" }, [report.score + "/100 (" + report.grade + ")"]),
      ]),
      el("div", { className: "kpi-item" }, [
        el("span", { className: "kpi-label" }, ["Critical / High"]),
        el("span", { className: "kpi-value" }, [
          report.summary.critical + " / " + report.summary.high,
        ]),
      ]),
      el("div", { className: "kpi-item" }, [
        el("span", { className: "kpi-label" }, ["Medium / Low"]),
        el("span", { className: "kpi-value" }, [
          report.summary.medium + " / " + report.summary.low,
        ]),
      ]),
    ];

    if (report.pourScore) {
      kpis.push(
        el("div", { className: "kpi-item" }, [
          el("span", { className: "kpi-label" }, ["WCAG POUR Score"]),
          el("span", { className: "kpi-value" }, [
            report.pourScore.overall +
              "/100 (P" +
              report.pourScore.perceivable +
              " O" +
              report.pourScore.operable +
              " U" +
              report.pourScore.understandable +
              " R" +
              report.pourScore.robust +
              ")",
          ]),
        ]),
      );
    }

    const summaryCard = el("div", { className: "panel-surface" }, [
      el("div", { className: "panel-head" }, [
        el("h3", null, ["Offline Audit Results: " + filename]),
        makeBadge(report.passed ? "PASS (A+)" : report.findings.length + " FINDING(S)", gradeVariant),
      ]),
      el("div", { className: "kpi-row" }, kpis),
      report.findings.length === 0
        ? el("p", { className: "muted-copy" }, [
            "Zero findings detected across " + report.rulesEvaluated + " evaluated rules.",
          ])
        : buildDataTable(
            [
              { key: "ruleId", label: "Rule", render: (v) => el("code", null, [v]) },
              {
                key: "severity",
                label: "Severity",
                render: (s) =>
                  makeBadge(
                    s.toUpperCase(),
                    s === "critical" || s === "high" ? "fail" : s === "medium" ? "warn" : "accent",
                  ),
              },
              { key: "line", label: "Line" },
              { key: "title", label: "Finding" },
              { key: "remediation", label: "Remediation" },
              {
                key: "guideId",
                label: "Guide",
                render: (gid) => {
                  const b = el("button", { type: "button", className: "guide-ref-btn" }, [gid]);
                  b.addEventListener("click", () => openGuideById(gid));
                  return b;
                },
              },
            ],
            report.findings,
          ),
    ]);

    audResults.replaceChildren(summaryCard);
  }

  function loadAuditDemo(key) {
    if (!audFile || !audSource) return;
    audFile.value = key;
    audSource.value = DATA.demos.sampleCode[key] || "";
    runOfflineAudit();
    announce("Loaded demo file " + key + " into offline auditor.");
  }

  document.getElementById("aud-demo-html")?.addEventListener("click", () => loadAuditDemo("portal.html"));
  document.getElementById("aud-demo-tsx")?.addEventListener("click", () => loadAuditDemo("Banner.tsx"));
  document.getElementById("aud-demo-tf")?.addEventListener("click", () => loadAuditDemo("main.tf"));
  document.getElementById("aud-demo-cs")?.addEventListener("click", () => loadAuditDemo("DrawResultsController.cs"));
  document.getElementById("aud-run-btn")?.addEventListener("click", runOfflineAudit);
  document.getElementById("aud-copy-md")?.addEventListener("click", () => {
    if (lastAudReport) copyText(ENGINES.formatScanReport(lastAudReport, "markdown"), "Markdown Audit Report");
    else announce("Run an offline audit first before copying the Markdown report.");
  });
  document.getElementById("aud-copy-sarif")?.addEventListener("click", () => {
    if (lastAudReport) copyText(ENGINES.formatScanReport(lastAudReport, "sarif"), "SARIF 2.1.0 Report");
    else announce("Run an offline audit first before copying the SARIF report.");
  });

  /* ================= ENGINE 5: DELIVERABLE & ADR BUILDER ================= */
  const scafType = document.getElementById("scaf-type");
  const scafTitle = document.getElementById("scaf-title");
  const scafOwner = document.getElementById("scaf-owner");
  const scafSystem = document.getElementById("scaf-system");
  const scafContext = document.getElementById("scaf-context");
  const scafResults = document.getElementById("scaf-results");

  function renderScaffold() {
    if (!scafType || !scafTitle || !scafResults) return;
    const out = ENGINES.buildScaffoldDeliverable({
      type: scafType.value,
      title: scafTitle.value.trim() || "Public-Sector Deliverable",
      owner: scafOwner ? scafOwner.value.trim() : undefined,
      system: scafSystem ? scafSystem.value.trim() : undefined,
      context: scafContext ? scafContext.value.trim() : undefined,
    });
    lastScaffoldOut = out;

    const previewProse = el("div", { className: "reader-prose" });
    renderMarkdownBlocks(previewProse, out.markdown, { skipH1: false });

    const previewPanel = el("div", { className: "panel-surface" }, [
      el("div", { className: "panel-head" }, [
        el("h3", null, ["Formatted Deliverable Preview (" + out.fileName + ")"]),
        makeBadge("Word .doc & AI Ready", "pass"),
      ]),
      previewProse,
    ]);

    const rawPanel = el("div", { className: "panel-surface" }, [
      el("h3", null, ["Raw Markdown Source"]),
      el("pre", { className: "pre-output" }, [out.markdown]),
    ]);

    scafResults.replaceChildren(previewPanel, rawPanel);
  }

  document.getElementById("scaf-generate-btn")?.addEventListener("click", renderScaffold);
  document.getElementById("scaf-download-doc")?.addEventListener("click", () => {
    if (!lastScaffoldOut) renderScaffold();
    if (lastScaffoldOut) {
      downloadFile(
        lastScaffoldOut.fileName.replace(/\.md$/, ".doc"),
        lastScaffoldOut.wordHtmlDoc,
        "application/msword",
      );
    }
  });
  document.getElementById("scaf-copy-md")?.addEventListener("click", () => {
    if (!lastScaffoldOut) renderScaffold();
    if (lastScaffoldOut) copyText(lastScaffoldOut.markdown, "Deliverable Markdown");
  });
  document.getElementById("scaf-copy-ai")?.addEventListener("click", () => {
    if (!lastScaffoldOut) renderScaffold();
    if (lastScaffoldOut) copyText(lastScaffoldOut.copyForAiPrompt, "Copy-for-AI Prompt");
  });

  /* ================= MODE 2: 54 GUIDES + HYBRID SEARCH ================= */
  const guideSearchInput = document.getElementById("guide-search");
  const guideRoleSelect = document.getElementById("guide-role-filter");
  const guideCatSelect = document.getElementById("guide-cat-filter");
  const guideListEl = document.getElementById("guide-list");
  const guideCountHeading = document.getElementById("guide-count-heading");
  const guideReaderEl = document.getElementById("guide-reader");
  const guideTocEl = document.getElementById("guide-toc");

  // Populate category filter
  if (guideCatSelect) {
    const categories = Array.from(new Set(DATA.guides.map((g) => g.category))).sort();
    for (const cat of categories) {
      guideCatSelect.appendChild(el("option", { value: cat }, [cat]));
    }
  }

  function appendInlineMarkdown(container, text) {
    const tokenRegex = /\{\{\s*GUIDE_REF\(\s*['"]([a-z0-9-]+)['"]\s*\)\s*\}\}|\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\n]+)\*/g;
    let lastIdx = 0;
    let match = tokenRegex.exec(text);
    while (match) {
      if (match.index > lastIdx) {
        container.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }
      if (match[1]) {
        const refId = match[1];
        const btn = el("button", { type: "button", className: "guide-ref-btn" }, [refId]);
        btn.addEventListener("click", () => openGuideById(refId));
        container.appendChild(btn);
      } else if (match[2] && match[3]) {
        let safeHref = "";
        try {
          const parsedUrl = new URL(match[3]);
          if (parsedUrl.protocol === "https:") {
            safeHref = parsedUrl.href;
          }
        } catch {}
        if (safeHref) {
          container.appendChild(
            el(
              "a",
              {
                href: safeHref,
                target: "_blank",
                rel: "noopener noreferrer",
              },
              [match[2]],
            ),
          );
        } else {
          container.appendChild(document.createTextNode(match[0]));
        }
      } else if (match[4]) {
        container.appendChild(el("code", null, [match[4]]));
      } else if (match[5]) {
        container.appendChild(el("strong", null, [match[5]]));
      } else if (match[6]) {
        container.appendChild(el("em", null, [match[6]]));
      }
      lastIdx = match.index + match[0].length;
      match = tokenRegex.exec(text);
    }
    if (lastIdx < text.length) {
      container.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
  }

  function splitMdPipeRow(line) {
    return line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
  }

  function renderMarkdownBlocks(container, markdown, options) {
    const opts = options || {};
    const lines = markdown.split(/\r?\n/);
    let currentList = null;
    let inCode = false;
    let codeBuf = [];
    const tocItems = [];
    const seenSlugs = new Set();

    function closeList() {
      if (currentList) {
        container.appendChild(currentList);
        currentList = null;
      }
    }

    function uniqueSlug(prefix, headingText) {
      const base = prefix + headingText.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      let slug = base;
      let n = 2;
      while (seenSlugs.has(slug)) {
        slug = base + "-" + n;
        n += 1;
      }
      seenSlugs.add(slug);
      return slug;
    }

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (line.trim().startsWith("```")) {
        closeList();
        if (inCode) {
          container.appendChild(el("pre", { className: "pre-output" }, [codeBuf.join("\n")]));
          codeBuf = [];
          inCode = false;
        } else {
          inCode = true;
        }
        continue;
      }
      if (inCode) {
        codeBuf.push(line);
        continue;
      }
      if (line.startsWith("# ")) {
        if (opts.skipH1) continue;
        closeList();
        const headingText = line.slice(2).trim();
        container.appendChild(
          el("h4", { className: "preview-doc-title" }, [headingText]),
        );
      } else if (line.startsWith("## ")) {
        closeList();
        const headingText = line.slice(3).trim();
        const slug = uniqueSlug("sec-", headingText);
        if (opts.skipH1) {
          container.appendChild(
            el("h2", { id: opts.collectToc ? slug : null }, [headingText]),
          );
        } else {
          container.appendChild(
            el("h5", { className: "preview-sec-heading" }, [headingText]),
          );
        }
        if (opts.collectToc) tocItems.push({ level: 2, text: headingText, slug });
      } else if (line.startsWith("### ")) {
        closeList();
        const headingText = line.slice(4).trim();
        const slug = uniqueSlug("sub-", headingText);
        if (opts.skipH1) {
          container.appendChild(
            el("h3", { id: opts.collectToc ? slug : null }, [headingText]),
          );
        } else {
          container.appendChild(
            el("h6", { className: "preview-sub-heading" }, [headingText]),
          );
        }
        if (opts.collectToc) tocItems.push({ level: 3, text: headingText, slug });
      } else if (line.trim().startsWith("|")) {
        closeList();
        const tableLines = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          tableLines.push(lines[i]);
          i += 1;
        }
        i -= 1;
        const headers = splitMdPipeRow(tableLines[0] || "");
        const bodyStart =
          tableLines.length > 1 && /^[\s|:-]+$/.test(tableLines[1].trim()) ? 2 : 1;
        const theadRow = el(
          "tr",
          null,
          headers.map((h) => el("th", { scope: "col" }, [h])),
        );
        const bodyRows = [];
        for (let r = bodyStart; r < tableLines.length; r += 1) {
          const cells = splitMdPipeRow(tableLines[r]);
          bodyRows.push(
            el(
              "tr",
              null,
              headers.map((h, idx) => {
                const td = el("td", { "data-label": h });
                appendInlineMarkdown(td, cells[idx] || "");
                return td;
              }),
            ),
          );
        }
        container.appendChild(
          el("div", { className: "table-wrap" }, [
            el("table", { className: "data-table" }, [
              el("thead", null, [theadRow]),
              el("tbody", null, bodyRows),
            ]),
          ]),
        );
      } else if (/^>\s?/.test(line.trim())) {
        closeList();
        const quoteParas = [[]];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
          const quoteText = lines[i].trim().replace(/^>\s?/, "");
          if (quoteText.length === 0) {
            if (quoteParas[quoteParas.length - 1].length > 0) {
              quoteParas.push([]);
            }
          } else {
            quoteParas[quoteParas.length - 1].push(quoteText);
          }
          i += 1;
        }
        i -= 1;
        const bq = el("blockquote");
        for (const paraParts of quoteParas) {
          if (paraParts.length === 0) continue;
          const p = el("p");
          appendInlineMarkdown(p, paraParts.join(" "));
          bq.appendChild(p);
        }
        if (bq.childNodes.length > 0) {
          container.appendChild(bq);
        }
      } else if (/^[-*]\s+/.test(line.trim())) {
        if (!currentList || currentList.tagName !== "UL") {
          closeList();
          currentList = el("ul");
        }
        const trimmed = line.trim();
        const taskMatch = /^[-*]\s+\[([ xX])\]\s+(.*)$/.exec(trimmed);
        if (taskMatch) {
          const checked = taskMatch[1].toLowerCase() === "x";
          const textSpan = el("span", { className: "checklist-text" });
          appendInlineMarkdown(textSpan, taskMatch[2]);
          const li = el("li", { className: "checklist-item" }, [
            el(
              "span",
              {
                className: checked
                  ? "checklist-marker is-checked"
                  : "checklist-marker",
                "aria-hidden": "true",
              },
              [checked ? "[x]" : "[ ]"],
            ),
            el("span", { className: "sr-only" }, [
              checked ? "Completed: " : "Pending: ",
            ]),
            textSpan,
          ]);
          currentList.appendChild(li);
        } else {
          const li = el("li");
          const itemText = trimmed.replace(/^[-*]\s+/, "");
          appendInlineMarkdown(li, itemText);
          currentList.appendChild(li);
        }
      } else if (/^\d+\.\s+/.test(line.trim())) {
        if (!currentList || currentList.tagName !== "OL") {
          closeList();
          currentList = el("ol");
        }
        const li = el("li");
        appendInlineMarkdown(li, line.trim().replace(/^\d+\.\s+/, ""));
        currentList.appendChild(li);
      } else if (line.trim().length > 0) {
        closeList();
        const p = el("p");
        appendInlineMarkdown(p, line.trim());
        container.appendChild(p);
      }
    }
    closeList();
    return tocItems;
  }

  function setActiveTocSlug(slug) {
    if (!guideTocEl) return;
    const links = guideTocEl.querySelectorAll("a.toc-link");
    for (const link of links) {
      if (link.getAttribute("href") === "#" + slug) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  function renderGuideProse(guide) {
    if (!guideReaderEl || !guideTocEl) return;
    if (activeTocObserver) {
      activeTocObserver.disconnect();
      activeTocObserver = null;
    }
    activeGuideId = guide.id;

    const prose = el("div", { className: "reader-prose" });
    const copyAiBtn = el("button", { type: "button", className: "btn-secondary" }, [
      "Copy-for-AI Prompt",
    ]);
    copyAiBtn.addEventListener("click", () => {
      const prompt = [
        "Apply the following authoritative public-sector engineering playbook (" + guide.id + "):",
        "Standards: " + guide.standards.join(", "),
        "Roles: " + guide.roles.join(", "),
        "",
        guide.body,
      ].join("\n");
      copyText(prompt, "Guide AI Prompt (" + guide.id + ")");
    });

    prose.appendChild(
      el("div", { className: "panel-head" }, [
        el("h2", { id: "guide-top" }, [guide.title]),
        copyAiBtn,
      ]),
    );
    prose.appendChild(el("p", { className: "muted-copy" }, [guide.description]));

    const metaBadges = [
      makeBadge(guide.category, "accent"),
      ...guide.roles.map((r) => makeBadge(r.toUpperCase(), "pass")),
      ...guide.standards.slice(0, 4).map((s) => makeBadge(s, null)),
    ];
    prose.appendChild(el("div", { className: "reader-meta-row" }, metaBadges));

    const tocItems = renderMarkdownBlocks(prose, guide.body, {
      skipH1: true,
      collectToc: true,
    });
    guideReaderEl.replaceChildren(prose);

    guideTocEl.replaceChildren(
      ...tocItems.map((t, idx) => {
        const linkAttrs = {
          href: "#" + t.slug,
          className: t.level === 3 ? "toc-link toc-link-h3" : "toc-link",
        };
        if (idx === 0) linkAttrs["aria-current"] = "location";
        const link = el("a", linkAttrs, [t.text]);
        link.addEventListener("click", () => setActiveTocSlug(t.slug));
        return el("li", null, [link]);
      }),
    );

    if ("IntersectionObserver" in window && tocItems.length > 0) {
      const headings = Array.from(prose.querySelectorAll("h2[id], h3[id]"));
      if (headings.length > 0) {
        activeTocObserver = new IntersectionObserver(
          (entries) => {
            const visible = entries
              .filter((entry) => entry.isIntersecting)
              .sort(
                (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
              );
            if (visible[0] && visible[0].target && visible[0].target.id) {
              setActiveTocSlug(visible[0].target.id);
            }
          },
          { rootMargin: "-90px 0px -65% 0px", threshold: 0 },
        );
        for (const h of headings) {
          activeTocObserver.observe(h);
        }
      }
    }
  }

  function renderGuideList() {
    if (!guideListEl || !guideCountHeading) return;
    const query = guideSearchInput ? guideSearchInput.value.trim() : "";
    const role = guideRoleSelect ? guideRoleSelect.value : "all";
    const cat = guideCatSelect ? guideCatSelect.value : "all";

    let items = DATA.guides;
    if (query) {
      const hits = ENGINES.queryHybridIndex(DATA.searchIndex, query, {
        top: 54,
        role: role !== "all" ? role : undefined,
        category: cat !== "all" ? cat : undefined,
      });
      const hitIds = hits.map((h) => h.id);
      const byId = new Map(DATA.guides.map((g) => [g.id, g]));
      items = hitIds.map((id) => byId.get(id)).filter(Boolean);
    } else {
      items = DATA.guides.filter(
        (g) =>
          (role === "all" || g.roles.includes(role)) &&
          (cat === "all" || g.category === cat),
      );
    }

    guideCountHeading.textContent = "Showing " + items.length + " of " + DATA.guides.length + " Guides";

    const nodes = items.map((g) => {
      const btn = el(
        "button",
        {
          type: "button",
          className: "guide-item-btn" + (g.id === activeGuideId ? " is-active" : ""),
        },
        [
          el("span", { className: "guide-item-title" }, [g.title]),
          el("span", { className: "guide-item-meta" }, [
            g.category + " · " + g.roles.join(", "),
          ]),
        ],
      );
      btn.addEventListener("click", () => {
        renderGuideProse(g);
        renderGuideList();
        if (currentMode === "guides") {
          syncUrlHash("guides", g.id);
        }
      });
      return el("li", null, [btn]);
    });

    guideListEl.replaceChildren(...nodes);
  }

  function openGuideById(id) {
    const found = DATA.guides.find((g) => g.id === id);
    if (!found) return;
    if (
      (guideRoleSelect &&
        guideRoleSelect.value !== "all" &&
        !found.roles.includes(guideRoleSelect.value)) ||
      (guideCatSelect &&
        guideCatSelect.value !== "all" &&
        found.category !== guideCatSelect.value) ||
      (guideSearchInput && guideSearchInput.value.trim().length > 0)
    ) {
      if (guideSearchInput) guideSearchInput.value = "";
      if (guideRoleSelect) guideRoleSelect.value = "all";
      if (guideCatSelect) guideCatSelect.value = "all";
    }
    switchMode("guides", { updateHash: false });
    renderGuideProse(found);
    renderGuideList();
    syncUrlHash("guides", found.id);
    guideReaderEl?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }

  guideSearchInput?.addEventListener("input", renderGuideList);
  guideRoleSelect?.addEventListener("change", renderGuideList);
  guideCatSelect?.addEventListener("change", renderGuideList);

  /* ================= MODE 3: STANDARDS & DEADLINES ================= */
  function renderStandardsTab() {
    const tlContainer = document.getElementById("timelines-container");
    if (tlContainer && DATA.standardsData.timelines) {
      tlContainer.replaceChildren(
        buildDataTable(
          [
            {
              key: "deadline",
              label: "Deadline",
              render: (d, r) =>
                makeBadge(d, r.severity === "critical" ? "fail" : "warn"),
            },
            { key: "title", label: "Mandate / Lifecycle Milestone" },
            { key: "framework", label: "Standard / Framework" },
            {
              key: "affectedRoles",
              label: "Roles",
              render: (arr) => arr.join(", "),
            },
            { key: "summary", label: "Impact & Action" },
          ],
          DATA.standardsData.timelines.timelines,
        ),
      );
    }

    const scMatrix = document.getElementById("sitecore-matrix-container");
    if (scMatrix && DATA.standardsData.sitecoreMatrix) {
      scMatrix.replaceChildren(
        buildDataTable(
          [
            { key: "name", label: "Platform" },
            {
              key: "eolDate",
              label: "Lifecycle / EOL",
              render: (v) =>
                makeBadge(
                  v,
                  v === "Evergreen SaaS" ? "pass" : v.startsWith("2026") ? "fail" : "warn",
                ),
            },
            { key: "status", label: "Status" },
            { key: "recommendedStrategy", label: "Recommended Strategy" },
          ],
          DATA.standardsData.sitecoreMatrix.platforms,
        ),
      );
    }

    renderCrosswalk("");
  }

  function renderCrosswalk(filterText) {
    const cwContainer = document.getElementById("crosswalk-container");
    if (!cwContainer || !DATA.standardsData.crosswalk) return;
    const q = filterText.trim().toLowerCase();
    const rows = DATA.standardsData.crosswalk.rules.filter((r) => {
      if (!q) return true;
      const hay = [
        r.ruleId,
        r.suite,
        r.cwe || "",
        (r.nist80053 || []).join(" "),
        r.wlaScs || "",
        r.govRamp || "",
        r.owaspAsvs || "",
        r.wcag || "",
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    cwContainer.replaceChildren(
      buildDataTable(
        [
          { key: "ruleId", label: "Rule", render: (v) => el("code", null, [v]) },
          { key: "suite", label: "Suite" },
          { key: "nist80053", label: "NIST 800-53 Rev 5", render: (a) => (a || []).join(", ") },
          { key: "wlaScs", label: "WLA-SCS:2024" },
          { key: "govRamp", label: "GovRAMP / Mandate" },
          { key: "owaspAsvs", label: "OWASP ASVS", render: (v) => v || "—" },
          { key: "wcag", label: "WCAG 2.1/2.2", render: (v) => v || "—" },
        ],
        rows,
      ),
    );
  }

  document.getElementById("crosswalk-search")?.addEventListener("input", (e) => {
    renderCrosswalk(e.target.value || "");
  });

  /* ================= MODE 4: 67 SCANNER RULES CATALOG ================= */
  const rulesSearch = document.getElementById("rules-search");
  const rulesSuite = document.getElementById("rules-suite-filter");
  const rulesSev = document.getElementById("rules-sev-filter");
  const rulesContainer = document.getElementById("rules-catalog-container");

  function renderRulesCatalog() {
    if (!rulesContainer) return;
    const q = (rulesSearch ? rulesSearch.value : "").trim().toLowerCase();
    const suite = rulesSuite ? rulesSuite.value : "all";
    const sev = rulesSev ? rulesSev.value : "all";

    const filtered = DATA.rules.filter((r) => {
      if (suite !== "all" && r.suite !== suite) return false;
      if (sev !== "all" && r.severity !== sev) return false;
      if (!q) return true;
      const hay = [
        r.id,
        r.title,
        r.description,
        r.cwe || "",
        r.wcag || "",
        r.wlaScs || "",
        (r.nist80053 || []).join(" "),
        r.keepWhenSummary,
        r.dropWhenSummary,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    rulesContainer.replaceChildren(
      buildDataTable(
        [
          { key: "id", label: "Rule ID", render: (v) => el("code", null, [v]) },
          {
            key: "severity",
            label: "Severity",
            render: (s) =>
              makeBadge(
                s.toUpperCase(),
                s === "critical" || s === "high" ? "fail" : s === "medium" ? "warn" : "accent",
              ),
          },
          { key: "suite", label: "Suite" },
          { key: "title", label: "Rule & Control" },
          { key: "keepWhenSummary", label: "keepWhen (Trigger)" },
          { key: "dropWhenSummary", label: "dropWhen (FP Guard)" },
          {
            key: "guideId",
            label: "Playbook",
            render: (gid) => {
              const btn = el("button", { type: "button", className: "guide-ref-btn" }, [gid]);
              btn.addEventListener("click", () => openGuideById(gid));
              return btn;
            },
          },
        ],
        filtered,
      ),
    );
  }

  rulesSearch?.addEventListener("input", renderRulesCatalog);
  rulesSuite?.addEventListener("change", renderRulesCatalog);
  rulesSev?.addEventListener("change", renderRulesCatalog);

  /* ================= KEYBOARD SEARCH SHORTCUT & HASH STATE ================= */
  const crosswalkSearchInput = document.getElementById("crosswalk-search");
  const modeSearchInputs = {
    guides: guideSearchInput,
    standards: crosswalkSearchInput,
    rules: rulesSearch,
  };

  document.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === "Escape") {
      const active = document.activeElement;
      if (active === guideSearchInput && guideSearchInput.value) {
        e.preventDefault();
        guideSearchInput.value = "";
        renderGuideList();
        announce("Cleared guide search.");
      } else if (active === crosswalkSearchInput && crosswalkSearchInput.value) {
        e.preventDefault();
        crosswalkSearchInput.value = "";
        renderCrosswalk("");
        announce("Cleared crosswalk filter.");
      } else if (active === rulesSearch && rulesSearch.value) {
        e.preventDefault();
        rulesSearch.value = "";
        renderRulesCatalog();
        announce("Cleared rules search.");
      }
      return;
    }

    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (currentMode === "overview" || currentMode === "workbench") return;
    const searchEl = modeSearchInputs[currentMode];
    if (!searchEl) return;

    const target = e.target;
    if (
      target instanceof Element &&
      (target.matches("input, textarea, select") ||
        target.isContentEditable ||
        Boolean(target.closest("[contenteditable]")))
    ) {
      return;
    }
    e.preventDefault();
    searchEl.focus();
    searchEl.select();
  });

  function navigateFromOverview(triggerEl) {
    if (!triggerEl) return;
    const targetMode = triggerEl.getAttribute("data-nav-mode");
    const targetTool = triggerEl.getAttribute("data-nav-tool");
    const targetRole = triggerEl.getAttribute("data-nav-role");
    if (!targetMode || !VALID_MODES.has(targetMode)) return;

    const scrollOpt = {
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    };

    if (targetMode === "workbench") {
      switchMode("workbench", { updateHash: false, announce: false });
      if (targetTool && VALID_TOOLS.has(targetTool)) {
        switchTool(targetTool, true);
      } else {
        const fallbackFocus =
          document.querySelector(".subtab-btn.is-active") ||
          document.getElementById("tab-workbench");
        fallbackFocus?.focus({ preventScroll: true });
      }
      syncUrlHash("workbench", activeGuideId, targetTool || activeToolKey);
      modePanels.workbench?.scrollIntoView(scrollOpt);
      announce(
        targetTool
          ? "Opened Team Workbench tool: " + targetTool
          : "Opened Team Workbench",
      );
      return;
    }

    if (targetMode === "guides") {
      if (targetRole && VALID_ROLES.has(targetRole) && guideRoleSelect) {
        if (guideSearchInput) guideSearchInput.value = "";
        if (guideCatSelect) guideCatSelect.value = "all";
        guideRoleSelect.value = targetRole;
        const matching = DATA.guides.filter(
          (g) => targetRole === "all" || g.roles.includes(targetRole),
        );
        const currentActive = DATA.guides.find((g) => g.id === activeGuideId);
        if (
          matching[0] &&
          (!currentActive ||
            (targetRole !== "all" && !currentActive.roles.includes(targetRole)))
        ) {
          renderGuideProse(matching[0]);
        }
        renderGuideList();
      }
      switchMode("guides", { updateHash: false, announce: false });
      syncUrlHash("guides", activeGuideId, activeToolKey);
      modePanels.guides?.scrollIntoView(scrollOpt);
      if (guideSearchInput) {
        guideSearchInput.focus({ preventScroll: true });
      } else if (modePanels.guides) {
        modePanels.guides.setAttribute("tabindex", "-1");
        modePanels.guides.focus({ preventScroll: true });
      }
      announce(
        targetRole && targetRole !== "all"
          ? "Opened 54 Guides filtered by role: " + targetRole
          : "Opened 54 Guides",
      );
      return;
    }

    if (targetMode === "standards" || targetMode === "rules") {
      switchMode(targetMode, { updateHash: false, announce: false });
      syncUrlHash(targetMode, activeGuideId, activeToolKey);
      const targetPanel = modePanels[targetMode];
      targetPanel?.scrollIntoView(scrollOpt);
      if (targetMode === "rules" && rulesSearch) {
        rulesSearch.focus({ preventScroll: true });
      } else {
        const heading = document.getElementById(
          targetMode === "standards" ? "standards-heading" : "rules-heading",
        );
        heading?.focus({ preventScroll: true });
      }
      announce(
        targetMode === "standards"
          ? "Opened Standards and Deadlines"
          : "Opened 67 Scanner Rules",
      );
      return;
    }

    switchMode(targetMode);
  }

  modePanels.overview?.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    const triggerEl = target.closest("[data-nav-mode]");
    if (triggerEl) {
      navigateFromOverview(triggerEl);
    }
  });

  function applyHashState(hashStr) {
    if (!hashStr || hashStr === "#") {
      switchMode("overview", { updateHash: false, announce: false });
      return true;
    }
    const parsed = parseStateHash(hashStr);
    if (!parsed) return false;
    if (parsed.mode === "workbench" && parsed.tool) {
      switchTool(parsed.tool, false);
    }
    if (parsed.mode === "guides") {
      if (parsed.role && guideRoleSelect) {
        if (guideSearchInput) guideSearchInput.value = "";
        if (guideCatSelect) guideCatSelect.value = "all";
        guideRoleSelect.value = parsed.role;
      }
      if (parsed.guide) {
        const found = DATA.guides.find((g) => g.id === parsed.guide);
        if (found) {
          if (
            guideRoleSelect &&
            guideRoleSelect.value !== "all" &&
            !found.roles.includes(guideRoleSelect.value)
          ) {
            guideRoleSelect.value = "all";
          }
          renderGuideProse(found);
        }
      } else if (parsed.role) {
        const matching = DATA.guides.filter(
          (g) => parsed.role === "all" || g.roles.includes(parsed.role),
        );
        if (matching[0]) renderGuideProse(matching[0]);
      }
      renderGuideList();
    }
    switchMode(parsed.mode, { updateHash: false, announce: false });
    return true;
  }

  window.addEventListener("hashchange", () => {
    applyHashState(window.location.hash);
  });

  /* ================= INITIAL HYDRATION ================= */
  const statGuides = document.getElementById("stat-guides");
  const statRules = document.getElementById("stat-rules");
  if (statGuides) statGuides.textContent = String(DATA.guides.length);
  if (statRules) statRules.textContent = String(DATA.rules.length);

  if (piInput) {
    piInput.value = DATA.demos.piPlanCsv;
    renderPiPlan();
  }
  if (rgInput) {
    rgInput.value = DATA.demos.releaseGateCsv;
    renderReleaseGate();
  }
  if (scInput) {
    scInput.value = DATA.demos.sitecoreInventoryCsv;
    renderModernization();
  }
  loadDoctorDemo();
  loadAuditDemo("portal.html");
  renderScaffold();

  if (DATA.guides[0]) {
    renderGuideProse(DATA.guides[0]);
  }
  renderGuideList();
  renderStandardsTab();
  renderRulesCatalog();

  applyHashState(window.location.hash);
  isHydrating = false;
})();
