             
                
              
            
                     
import { WCAG_RULES } from "./rules-wcag.mjs";

                            
            
            
            
            
 

                           
              
                                
                       
                          
               
               
 

                   
                   
                                       
                                        
                
                     
 

const VOID_TAGS                      = new Set([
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

const VALID_ARIA_ROLES                      = new Set([
  "alert",
  "alertdialog",
  "application",
  "article",
  "banner",
  "blockquote",
  "button",
  "caption",
  "cell",
  "checkbox",
  "code",
  "columnheader",
  "combobox",
  "complementary",
  "contentinfo",
  "definition",
  "deletion",
  "dialog",
  "directory",
  "document",
  "emphasis",
  "feed",
  "figure",
  "form",
  "generic",
  "grid",
  "gridcell",
  "group",
  "heading",
  "img",
  "insertion",
  "link",
  "list",
  "listbox",
  "listitem",
  "log",
  "main",
  "marquee",
  "math",
  "menu",
  "menubar",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "meter",
  "navigation",
  "none",
  "note",
  "option",
  "paragraph",
  "presentation",
  "progressbar",
  "radio",
  "radiogroup",
  "region",
  "row",
  "rowgroup",
  "rowheader",
  "scrollbar",
  "search",
  "searchbox",
  "separator",
  "slider",
  "spinbutton",
  "status",
  "strong",
  "subscript",
  "superscript",
  "switch",
  "tab",
  "table",
  "tablist",
  "tabpanel",
  "term",
  "textbox",
  "time",
  "timer",
  "toolbar",
  "tooltip",
  "tree",
  "treegrid",
  "treeitem",
]);

const NAMED_COLORS                            = {
  black: { r: 0, g: 0, b: 0, a: 1 },
  white: { r: 255, g: 255, b: 255, a: 1 },
  red: { r: 255, g: 0, b: 0, a: 1 },
  green: { r: 0, g: 128, b: 0, a: 1 },
  blue: { r: 0, g: 0, b: 255, a: 1 },
  gray: { r: 128, g: 128, b: 128, a: 1 },
  grey: { r: 128, g: 128, b: 128, a: 1 },
  silver: { r: 192, g: 192, b: 192, a: 1 },
  navy: { r: 0, g: 0, b: 128, a: 1 },
  yellow: { r: 255, g: 255, b: 0, a: 1 },
  orange: { r: 255, g: 165, b: 0, a: 1 },
  transparent: { r: 0, g: 0, b: 0, a: 0 },
};

export function parseCssColor(raw        )                   {
  const val = raw.trim().toLowerCase();
  if (!val) return null;
  if (val in NAMED_COLORS) {
    const named = NAMED_COLORS[val];
    return named ? { ...named } : null;
  }
  if (val.startsWith("#")) {
    const hex = val.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt((hex[0] ?? "0") + (hex[0] ?? "0"), 16);
      const g = parseInt((hex[1] ?? "0") + (hex[1] ?? "0"), 16);
      const b = parseInt((hex[2] ?? "0") + (hex[2] ?? "0"), 16);
      const a =
        hex.length === 4
          ? parseInt((hex[3] ?? "f") + (hex[3] ?? "f"), 16) / 255
          : 1;
      if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
      return { r, g, b, a };
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
      return { r, g, b, a };
    }
    return null;
  }

  const rgbMatch =
    /^rgba?\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/.exec(
      val,
    );
  if (rgbMatch) {
    const r = Math.min(255, Math.max(0, Number(rgbMatch[1])));
    const g = Math.min(255, Math.max(0, Number(rgbMatch[2])));
    const b = Math.min(255, Math.max(0, Number(rgbMatch[3])));
    let a = 1;
    if (rgbMatch[4]) {
      a = rgbMatch[4].endsWith("%")
        ? Number(rgbMatch[4].slice(0, -1)) / 100
        : Number(rgbMatch[4]);
    }
    if ([r, g, b, a].some((n) => Number.isNaN(n))) return null;
    return { r, g, b, a: Math.min(1, Math.max(0, a)) };
  }

  const hslMatch =
    /^hsla?\(\s*([0-9.]+)(?:deg)?\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/.exec(
      val,
    );
  if (hslMatch) {
    const h = ((Number(hslMatch[1]) % 360) + 360) % 360;
    const s = Math.min(1, Math.max(0, Number(hslMatch[2]) / 100));
    const l = Math.min(1, Math.max(0, Number(hslMatch[3]) / 100));
    let a = 1;
    if (hslMatch[4]) {
      a = hslMatch[4].endsWith("%")
        ? Number(hslMatch[4].slice(0, -1)) / 100
        : Number(hslMatch[4]);
    }
    if ([h, s, l, a].some((n) => Number.isNaN(n))) return null;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r1 = 0;
    let g1 = 0;
    let b1 = 0;
    if (h < 60) [r1, g1, b1] = [c, x, 0];
    else if (h < 120) [r1, g1, b1] = [x, c, 0];
    else if (h < 180) [r1, g1, b1] = [0, c, x];
    else if (h < 240) [r1, g1, b1] = [0, x, c];
    else if (h < 300) [r1, g1, b1] = [x, 0, c];
    else [r1, g1, b1] = [c, 0, x];
    return {
      r: Math.round((r1 + m) * 255),
      g: Math.round((g1 + m) * 255),
      b: Math.round((b1 + m) * 255),
      a: Math.min(1, Math.max(0, a)),
    };
  }
  return null;
}

export function extractColorFromCssValue(raw        )                   {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const direct = parseCssColor(trimmed);
  if (direct) return direct;

  const funcMatch = /\b(?:rgba?|hsla?)\([^)]*\)/i.exec(trimmed);
  if (funcMatch) {
    const parsed = parseCssColor(funcMatch[0]);
    if (parsed) return parsed;
  }

  const hexMatch = /#[0-9a-fA-F]{3,8}\b/.exec(trimmed);
  if (hexMatch) {
    const parsed = parseCssColor(hexMatch[0]);
    if (parsed) return parsed;
  }

  for (const tok of trimmed.split(/\s+/)) {
    const parsed = parseCssColor(tok);
    if (parsed) return parsed;
  }
  return null;
}

export function compositeAlpha(fg           , bg           )            {
  const alpha = fg.a;
  if (alpha >= 1) return { r: fg.r, g: fg.g, b: fg.b, a: 1 };
  const inv = 1 - alpha;
  return {
    r: Math.round(fg.r * alpha + bg.r * inv),
    g: Math.round(fg.g * alpha + bg.g * inv),
    b: Math.round(fg.b * alpha + bg.b * inv),
    a: 1,
  };
}

function channelToLinear(c        )         {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(color           )         {
  const r = channelToLinear(color.r);
  const g = channelToLinear(color.g);
  const b = channelToLinear(color.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fg           , bg           )         {
  const opaqueBg = compositeAlpha(bg, { r: 255, g: 255, b: 255, a: 1 });
  const opaqueFg = compositeAlpha(fg, opaqueBg);
  const l1 = relativeLuminance(opaqueFg);
  const l2 = relativeLuminance(opaqueBg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function parseAttributes(attrString        )                         {
  const attrs                         = {};
  const attrRegex =
    /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m                         = attrRegex.exec(attrString);
  while (m) {
    const key = (m[1] ?? "").toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? "";
    if (key) attrs[key] = val;
    m = attrRegex.exec(attrString);
  }
  return attrs;
}

export function parseHtmlDom(html        )           {
  const root           = {
    tag: "#document",
    attrs: {},
    children: [],
    parent: null,
    text: "",
    line: 1,
  };

  const stack             = [root];
  const tokenRegex = /<!--[\s\S]*?-->|<\/([a-zA-Z][a-zA-Z0-9-]*)\s*>|<([a-zA-Z][a-zA-Z0-9-]*)(\s+(?:[^>"']|"[^"]*"|'[^']*')*)?\s*(\/?)>|([^<]+)/g;

  let line = 1;
  let lastIndex = 0;
  let match                         = tokenRegex.exec(html);

  while (match) {
    const chunkBefore = html.slice(lastIndex, match.index);
    if (chunkBefore) {
      line += (chunkBefore.match(/\n/g) ?? []).length;
    }
    const tokenLine = line;
    const raw = match[0] ?? "";
    line += (raw.match(/\n/g) ?? []).length;
    lastIndex = match.index + raw.length;

    const currentParent = stack[stack.length - 1] ?? root;

    if (raw.startsWith("<!--")) {
      match = tokenRegex.exec(html);
      continue;
    }

    if (match[1]) {
      // Closing tag
      const closeTag = match[1].toLowerCase();
      for (let i = stack.length - 1; i >= 1; i -= 1) {
        if (stack[i]?.tag === closeTag) {
          stack.length = i;
          break;
        }
      }
    } else if (match[2]) {
      // Opening tag — handle HTML5 optional end-tag auto-closing cleanly
      const tag = match[2].toLowerCase();
      const autoCloseSiblings                                      = {
        p: new Set(["p", "div", "section", "article", "aside", "header", "footer", "main", "nav", "ul", "ol", "table", "form", "h1", "h2", "h3", "h4", "h5", "h6"]),
        li: new Set(["li"]),
        dt: new Set(["dt", "dd"]),
        dd: new Set(["dt", "dd"]),
        option: new Set(["option"]),
        td: new Set(["td", "th", "tr"]),
        th: new Set(["td", "th", "tr"]),
        tr: new Set(["tr"]),
      };
      while (stack.length > 1) {
        const topTag = stack[stack.length - 1]?.tag ?? "";
        const closers = autoCloseSiblings[topTag];
        if (closers && closers.has(tag)) {
          stack.pop();
        } else {
          break;
        }
      }
      const parentAfterClose = stack[stack.length - 1] ?? root;
      const attrStr = match[3] ?? "";
      const selfClosing = Boolean(match[4]) || VOID_TAGS.has(tag);
      const node           = {
        tag,
        attrs: parseAttributes(attrStr),
        children: [],
        parent: parentAfterClose,
        text: "",
        line: tokenLine,
      };
      parentAfterClose.children.push(node);

      if ((tag === "script" || tag === "style") && !selfClosing) {
        const endRegex = new RegExp(`</${tag}\\s*>`, "i");
        const rest = html.slice(lastIndex);
        const endMatch = endRegex.exec(rest);
        if (endMatch) {
          node.text = rest.slice(0, endMatch.index);
          const consumed = rest.slice(0, endMatch.index + endMatch[0].length);
          line += (consumed.match(/\n/g) ?? []).length;
          lastIndex += consumed.length;
          tokenRegex.lastIndex = lastIndex;
        }
      } else if (!selfClosing) {
        stack.push(node);
      }
    } else if (match[5]) {
      const textNode           = {
        tag: "#text",
        attrs: {},
        children: [],
        parent: currentParent,
        text: match[5],
        line: tokenLine,
      };
      currentParent.children.push(textNode);
    }

    match = tokenRegex.exec(html);
  }

  return root;
}

function computeSpecificity(selector        )                           {
  const cleaned = selector.replace(/:not\(([^)]*)\)/g, " $1 ");
  const ids = (cleaned.match(/#[a-zA-Z_-][a-zA-Z0-9_-]*/g) ?? []).length;
  const classes = (cleaned.match(/\.[a-zA-Z_-][a-zA-Z0-9_-]*/g) ?? []).length;
  const attrs = (cleaned.match(/\[[^\]]+\]/g) ?? []).length;
  const pseudos = (cleaned.match(/:(?!:)[a-zA-Z-]+/g) ?? []).length;
  const stripped = cleaned
    .replace(/#[a-zA-Z_-][a-zA-Z0-9_-]*/g, "")
    .replace(/\.[a-zA-Z_-][a-zA-Z0-9_-]*/g, "")
    .replace(/\[[^\]]+\]/g, "")
    .replace(/::?[a-zA-Z-]+(\([^)]*\))?/g, "");
  const tags = (stripped.match(/\b[a-zA-Z][a-zA-Z0-9-]*\b/g) ?? []).filter(
    (t) => t !== "*",
  ).length;
  return [ids, classes + attrs + pseudos, tags];
}

function compareSpecificity(
  a                          ,
  b                          ,
)         {
  if (a[0] !== b[0]) return a[0] - b[0];
  if (a[1] !== b[1]) return a[1] - b[1];
  return a[2] - b[2];
}

function parseDeclarations(block        )                         {
  const decls                         = {};
  for (const part of block.split(";")) {
    const colon = part.indexOf(":");
    if (colon === -1) continue;
    const prop = part.slice(0, colon).trim().toLowerCase();
    const val = part
      .slice(colon + 1)
      .replace(/!important\s*$/i, "")
      .trim();
    if (prop && val) decls[prop] = val;
  }
  return decls;
}

function parseCssRules(cssText        )   
                   
                               
                                 
                                 
  {
  const cleaned = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules            = [];
  const vars                         = {};
  let hasReducedMotionMedia = false;
  let hasMotionDeclarations = false;
  let order = 0;

  function walkBlock(src        , mediaQuery        )       {
    let i = 0;
    while (i < src.length) {
      while (i < src.length && /\s/.test(src[i] ?? "")) i += 1;
      if (i >= src.length) break;

      const braceOpen = src.indexOf("{", i);
      if (braceOpen === -1) break;
      const header = src.slice(i, braceOpen).trim();

      // Match balanced braces
      let depth = 1;
      let j = braceOpen + 1;
      while (j < src.length && depth > 0) {
        if (src[j] === "{") depth += 1;
        else if (src[j] === "}") depth -= 1;
        j += 1;
      }
      const body = src.slice(braceOpen + 1, j - 1);
      i = j;

      if (header.startsWith("@media")) {
        const mq = header.slice(6).trim().toLowerCase();
        if (/prefers-reduced-motion\s*:\s*reduce/.test(mq)) {
          hasReducedMotionMedia = true;
        }
        walkBlock(body, mq);
      } else if (header.startsWith("@")) {
        continue;
      } else {
        const decls = parseDeclarations(body);
        if (
          (decls.transition && decls.transition !== "none") ||
          (decls.animation && decls.animation !== "none") ||
          (decls["scroll-behavior"] &&
            decls["scroll-behavior"].toLowerCase() === "smooth")
        ) {
          if (!/prefers-reduced-motion/.test(mediaQuery)) {
            hasMotionDeclarations = true;
          }
        }
        for (const sel of header.split(",")) {
          const selector = sel.trim();
          if (!selector) continue;
          if (
            (selector === ":root" || selector === "html") &&
            !mediaQuery.includes("prefers-color-scheme: dark") &&
            !mediaQuery.includes("print")
          ) {
            for (const [k, v] of Object.entries(decls)) {
              if (k.startsWith("--")) vars[k] = v;
            }
          }
          rules.push({
            selector,
            declarations: decls,
            specificity: computeSpecificity(selector),
            order: order++,
            mediaQuery,
          });
        }
      }
    }
  }

  walkBlock(cleaned, "");
  return { rules, vars, hasReducedMotionMedia, hasMotionDeclarations };
}

export function resolveCssVars(
  value        ,
  vars                        ,
  depth         = 0,
)         {
  if (!value.includes("var(") || depth > 8) return value.trim();
  let out = "";
  let i = 0;
  let changed = false;

  while (i < value.length) {
    const start = value.indexOf("var(", i);
    if (start === -1) {
      out += value.slice(i);
      break;
    }
    out += value.slice(i, start);
    let pDepth = 1;
    let j = start + 4;
    while (j < value.length && pDepth > 0) {
      if (value[j] === "(") pDepth += 1;
      else if (value[j] === ")") pDepth -= 1;
      j += 1;
    }
    if (pDepth !== 0) {
      out += value.slice(start);
      break;
    }
    const inner = value.slice(start + 4, j - 1);
    const commaIdx = inner.indexOf(",");
    const varName = (commaIdx === -1 ? inner : inner.slice(0, commaIdx)).trim();
    const fallback = commaIdx === -1 ? "" : inner.slice(commaIdx + 1).trim();
    const resolved = vars[varName];
    if (resolved !== undefined) {
      out += resolved;
      changed = true;
    } else {
      out += fallback;
      changed = true;
    }
    i = j;
  }

  if (!changed || out === value) return out.trim();
  return resolveCssVars(out, vars, depth + 1);
}

function matchesSimpleSelector(node          , simple        )          {
  if (node.tag.startsWith("#")) return false;
  const base = simple.replace(/::?[a-zA-Z-]+(\([^)]*\))?/g, "").trim();
  if (!base || base === "*") return true;

  let rest = base;
  const tagMatch = /^[a-zA-Z][a-zA-Z0-9-]*/.exec(rest);
  if (tagMatch) {
    if (node.tag !== tagMatch[0].toLowerCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }

  const idMatches = rest.match(/#[a-zA-Z_-][a-zA-Z0-9_-]*/g) ?? [];
  for (const idSel of idMatches) {
    if ((node.attrs.id ?? "") !== idSel.slice(1)) return false;
  }

  const classMatches = rest.match(/\.[a-zA-Z_-][a-zA-Z0-9_-]*/g) ?? [];
  if (classMatches.length > 0) {
    const nodeClasses = new Set(
      (node.attrs.class ?? "").split(/\s+/).filter(Boolean),
    );
    for (const cls of classMatches) {
      if (!nodeClasses.has(cls.slice(1))) return false;
    }
  }

  const attrRegex = /\[([a-zA-Z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/g;
  let attrMatch                         = attrRegex.exec(rest);
  while (attrMatch) {
    const attrName = (attrMatch[1] ?? "").toLowerCase();
    const expected = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4];
    if (!(attrName in node.attrs)) return false;
    if (expected !== undefined && node.attrs[attrName] !== expected) return false;
    attrMatch = attrRegex.exec(rest);
  }

  return true;
}

function matchesSelector(node          , selector        )          {
  if (
    /::|:(hover|active|focus|focus-visible|focus-within|visited|before|after|checked|disabled|target|invalid|placeholder)\b/.test(
      selector,
    )
  ) {
    return false;
  }
  const parts = selector
    .replace(/\s*>\s*/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return false;
  const last = parts[parts.length - 1] ?? "";
  if (!matchesSimpleSelector(node, last)) return false;

  let cursor = node.parent;
  for (let i = parts.length - 2; i >= 0; i -= 1) {
    const targetPart = parts[i] ?? "";
    let found = false;
    while (cursor && cursor.tag !== "#document") {
      if (matchesSimpleSelector(cursor, targetPart)) {
        found = true;
        cursor = cursor.parent;
        break;
      }
      cursor = cursor.parent;
    }
    if (!found) return false;
  }
  return true;
}

function computeStyleForNode(
  node          ,
  rules           ,
  vars                        ,
)                         {
  const matched = rules
    .filter(
      (r) =>
        !r.mediaQuery.includes("prefers-color-scheme: dark") &&
        !r.mediaQuery.includes("print") &&
        !r.mediaQuery.includes("max-width") &&
        matchesSelector(node, r.selector),
    )
    .sort(
      (a, b) => compareSpecificity(a.specificity, b.specificity) || a.order - b.order,
    );

  const computed                         = {};
  for (const r of matched) {
    for (const [k, v] of Object.entries(r.declarations)) {
      if (!k.startsWith("--")) computed[k] = resolveCssVars(v, vars);
    }
  }
  if (node.attrs.style) {
    const inline = parseDeclarations(node.attrs.style);
    for (const [k, v] of Object.entries(inline)) {
      if (!k.startsWith("--")) computed[k] = resolveCssVars(v, vars);
    }
  }
  return computed;
}

function getEffectiveBackground(
  node          ,
  styleCache                                       ,
)            {
  const chain             = [];
  let cur                  = node;
  while (cur && cur.tag !== "#document") {
    chain.push(cur);
    cur = cur.parent;
  }
  chain.reverse();

  let acc            = { r: 255, g: 255, b: 255, a: 1 };
  for (const el of chain) {
    const st = styleCache.get(el);
    const bgRaw = st?.["background-color"] ?? st?.background;
    if (!bgRaw) continue;
    const parsed = extractColorFromCssValue(bgRaw);
    if (parsed && parsed.a > 0) {
      acc = compositeAlpha(parsed, acc);
    }
  }
  return acc;
}

function parseFontWeightKeyword(raw                    )                {
  if (!raw) return null;
  const norm = raw.trim().toLowerCase();
  if (norm === "bold" || norm === "bolder") return 700;
  if (norm === "normal") return 400;
  if (norm === "lighter") return 300;
  const num = Number(norm);
  return Number.isFinite(num) ? num : null;
}

function getEffectiveFontMetrics(
  node          ,
  styleCache                                       ,
)                                           {
  let fontSize                = null;
  let fontWeight                = null;
  let cur                  = node;
  while (cur && cur.tag !== "#document" && (fontSize === null || fontWeight === null)) {
    const st = styleCache.get(cur);
    if (fontSize === null && st?.["font-size"]) {
      fontSize = parsePx(st["font-size"]);
    }
    if (fontWeight === null && st?.["font-weight"]) {
      fontWeight = parseFontWeightKeyword(st["font-weight"]);
    }
    if (fontWeight === null && /^h[1-6]$|^strong$|^b$|^th$/.test(cur.tag)) {
      fontWeight = 700;
    }
    cur = cur.parent;
  }
  return {
    fontSize: fontSize ?? 16,
    fontWeight: fontWeight ?? 400,
  };
}

function getEffectiveColor(
  node          ,
  styleCache                                       ,
)            {
  let cur                  = node;
  while (cur && cur.tag !== "#document") {
    const st = styleCache.get(cur);
    if (st?.color) {
      const parsed = parseCssColor(st.color);
      if (parsed) return parsed;
    }
    cur = cur.parent;
  }
  return { r: 0, g: 0, b: 0, a: 1 };
}

function getInnerText(node          )         {
  if (node.tag === "#text") return node.text;
  if (node.attrs["aria-hidden"] === "true" || node.tag === "style" || node.tag === "script") {
    return "";
  }
  if (node.tag === "img") return node.attrs.alt ?? "";
  return node.children.map(getInnerText).join(" ").replace(/\s+/g, " ").trim();
}

export function computeAccName(
  node          ,
  idMap                       ,
  labelForMap                       ,
)         {
  if (node.attrs["aria-labelledby"]) {
    const parts = node.attrs["aria-labelledby"]
      .split(/\s+/)
      .map((id) => {
        const ref = idMap.get(id);
        return ref ? getInnerText(ref) : "";
      })
      .filter(Boolean);
    if (parts.length > 0) return parts.join(" ").trim();
  }
  if (node.attrs["aria-label"]?.trim()) {
    return node.attrs["aria-label"].trim();
  }
  if (node.attrs.id && labelForMap.has(node.attrs.id)) {
    const lbl = labelForMap.get(node.attrs.id);
    const txt = lbl ? getInnerText(lbl) : "";
    if (txt) return txt;
  }
  // Ancestor <label>
  let p = node.parent;
  while (p && p.tag !== "#document") {
    if (p.tag === "label") {
      const txt = getInnerText(p);
      if (txt) return txt;
    }
    p = p.parent;
  }
  if (node.tag === "input" && (node.attrs.type === "submit" || node.attrs.type === "button" || node.attrs.type === "reset")) {
    return (node.attrs.value ?? node.attrs.type).trim();
  }
  if (node.tag === "img" || (node.tag === "input" && node.attrs.type === "image")) {
    return (node.attrs.alt ?? "").trim();
  }
  if (node.tag === "svg") {
    const titleEl = node.children.find((c) => c.tag === "title");
    if (titleEl) {
      const t = getInnerText(titleEl);
      if (t) return t;
    }
  }
  const inner = getInnerText(node);
  if (inner) return inner;
  return (node.attrs.title ?? "").trim();
}

function parsePx(val                    )                {
  if (!val) return null;
  const m = /^([0-9.]+)px$/i.exec(val.trim());
  if (m) return Number(m[1]);
  const rem = /^([0-9.]+)rem$/i.exec(val.trim());
  if (rem) return Number(rem[1]) * 16;
  return null;
}

function isLevelIncluded(ruleLevel           , targetLevel           )          {
  const rank                            = { a: 1, aa: 2, aaa: 3 };
  return rank[ruleLevel] <= rank[targetLevel];
}

function isVisuallyHidden(
  node          ,
  styleCache                                       ,
)          {
  let cur                  = node;
  while (cur && cur.tag !== "#document") {
    if (cur.attrs["aria-hidden"] === "true") return true;
    if ("hidden" in cur.attrs) return true;
    if (cur.tag === "dialog" && !("open" in cur.attrs)) return true;
    const cls = cur.attrs.class ?? "";
    if (/\b(sr-only|visually-hidden)\b/.test(cls)) return true;
    const st = styleCache.get(cur);
    if (st && (st.display === "none" || st.visibility === "hidden")) {
      return true;
    }
    cur = cur.parent;
  }
  return false;
}

function hasWcagInertAncestor(node          )          {
  let cur                  = node;
  while (cur && cur.tag !== "#document") {
    if ("inert" in cur.attrs) return true;
    cur = cur.parent;
  }
  return false;
}

                                  
                          
                           
 

export function auditHtmlWcagModeA(
  filePath        ,
  html        ,
  options                                              = {},
)                  {
  const targetLevel            = options.level ?? "aa";
  const ruleMap = new Map(WCAG_RULES.map((r) => [r.id, r]));
  const findings                = [];

  function addFinding(
    ruleId        ,
    line        ,
    message        ,
    snippet        ,
  )       {
    const rule = ruleMap.get(ruleId);
    if (!rule) return;
    if (!isLevelIncluded(rule.wcagLevel ?? "aa", targetLevel)) return;
    findings.push({
      ruleId: rule.id,
      suite: "wcag",
      severity: rule.severity,
      title: rule.title,
      message,
      remediation: rule.remediation,
      filePath,
      line,
      column: 1,
      snippet: snippet.slice(0, 140),
      ...(rule.nist80053 ? { nist80053: rule.nist80053 } : {}),
      ...(rule.wlaScs ? { wlaScs: rule.wlaScs } : {}),
      ...(rule.wcag ? { wcag: rule.wcag } : {}),
      ...(rule.wcagLevel ? { wcagLevel: rule.wcagLevel } : {}),
      ...(rule.pourPrinciple ? { pourPrinciple: rule.pourPrinciple } : {}),
      guideId: rule.guideId,
    });
  }

  const dom = parseHtmlDom(html);
  const allElements             = [];
  function walk(node          )       {
    if (!node.tag.startsWith("#")) allElements.push(node);
    for (const c of node.children) walk(c);
  }
  walk(dom);

  // Collect inline <style> + optional external stylesheet CSS
  const inlineCss = allElements
    .filter((n) => n.tag === "style")
    .map((n) => n.text)
    .join("\n");
  const combinedCss = [options.externalCss ?? "", inlineCss].join("\n");
  const cssom = parseCssRules(combinedCss);

  const styleCache = new Map                                  ();
  for (const el of allElements) {
    styleCache.set(el, computeStyleForNode(el, cssom.rules, cssom.vars));
  }

  const idMap = new Map                  ();
  const duplicateIds = new Set        ();
  const labelForMap = new Map                  ();

  for (const el of allElements) {
    const id = el.attrs.id?.trim();
    if (id) {
      if (idMap.has(id)) {
        duplicateIds.add(id);
        addFinding(
          "WCAG-017",
          el.line,
          `Duplicate id="${id}" detected in document.`,
          `<${el.tag} id="${id}">`,
        );
      } else {
        idMap.set(id, el);
      }
    }
    if (el.tag === "label" && el.attrs.for) {
      labelForMap.set(el.attrs.for.trim(), el);
    }
  }

  // WCAG-001: <html lang>
  const htmlEl = allElements.find((n) => n.tag === "html");
  if (htmlEl) {
    const lang = (htmlEl.attrs.lang ?? "").trim();
    if (!lang || !/^[a-z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(lang)) {
      addFinding(
        "WCAG-001",
        htmlEl.line,
        `Root <html> element is missing a valid BCP-47 lang attribute (found "${lang}").`,
        `<html>`,
      );
    }
  }

  // WCAG-002: <title>
  const titleEl = allElements.find((n) => n.tag === "title");
  if (htmlEl && (!titleEl || !getInnerText(titleEl))) {
    addFinding(
      "WCAG-002",
      titleEl?.line ?? 1,
      "Document is missing a descriptive non-empty <title> element.",
      "<head>",
    );
  }

  // WCAG-004: <main> landmark
  const mains = allElements.filter(
    (n) => n.tag === "main" || n.attrs.role === "main",
  );
  if (htmlEl) {
    if (mains.length === 0) {
      addFinding(
        "WCAG-004",
        1,
        "Document lacks a semantic <main> landmark.",
        "<body>",
      );
    } else if (mains.length > 1) {
      const unlabelled = mains.filter(
        (m) => !m.attrs["aria-label"] && !m.attrs["aria-labelledby"],
      );
      if (unlabelled.length > 0) {
        addFinding(
          "WCAG-004",
          unlabelled[0]?.line ?? 1,
          "Multiple <main> landmarks exist without distinct aria-label attributes.",
          "<main>",
        );
      }
    }
  }

  // WCAG-005: Skip link
  if (htmlEl) {
    const anchors = allElements.filter((n) => n.tag === "a" && n.attrs.href);
    const hasSkip = anchors.slice(0, 5).some((a) => {
      const href = (a.attrs.href ?? "").trim();
      const text = computeAccName(a, idMap, labelForMap).toLowerCase();
      if (!href.startsWith("#") || href.length <= 1) return false;
      const targetId = href.slice(1);
      return (
        idMap.has(targetId) &&
        (text.includes("skip") || text.includes("main") || text.includes("content"))
      );
    });
    if (!hasSkip) {
      addFinding(
        "WCAG-005",
        1,
        "Document lacks an early skip-to-main-content bypass link targeting an existing element id.",
        "<body>",
      );
    }
  }

  // WCAG-006: Heading hierarchy
  const headings = allElements.filter((n) => /^h[1-6]$/.test(n.tag));
  if (htmlEl) {
    const h1s = headings.filter((h) => h.tag === "h1");
    if (h1s.length === 0) {
      addFinding(
        "WCAG-006",
        1,
        "Document is missing a primary <h1> heading.",
        "<body>",
      );
    } else if (h1s.length > 1) {
      addFinding(
        "WCAG-006",
        h1s[1]?.line ?? 1,
        `Document declares ${h1s.length} <h1> elements; prefer a single primary <h1>.`,
        "<h1>",
      );
    }
    let prevLevel = 0;
    for (const h of headings) {
      const level = Number(h.tag.slice(1));
      if (prevLevel > 0 && level > prevLevel + 1) {
        addFinding(
          "WCAG-006",
          h.line,
          `Skipped heading level from <h${prevLevel}> to <h${level}>.`,
          `<${h.tag}>${getInnerText(h)}</${h.tag}>`,
        );
      }
      prevLevel = level;
    }
  }

  // WCAG-011: Focus outline suppression in CSS
  for (const rule of cssom.rules) {
    if (/:focus\b|:focus-visible\b/.test(rule.selector)) {
      const outline = (rule.declarations.outline ?? "").toLowerCase();
      const outlineWidth = (rule.declarations["outline-width"] ?? "").toLowerCase();
      const outlineStyle = (rule.declarations["outline-style"] ?? "").toLowerCase();
      const hasReplacement = Boolean(
        rule.declarations["box-shadow"] ||
          rule.declarations["border-color"] ||
          rule.declarations["background-color"],
      );
      const suppressedProp =
        outline === "none" || outline === "0" || outline === "0px"
          ? `outline: ${outline}`
          : outlineWidth === "0" || outlineWidth === "0px"
            ? `outline-width: ${outlineWidth}`
            : outlineStyle === "none"
              ? `outline-style: ${outlineStyle}`
              : null;
      if (suppressedProp && !hasReplacement) {
        addFinding(
          "WCAG-011",
          1,
          `Focus selector "${rule.selector}" removes outline without providing a visible replacement focus indicator.`,
          `${rule.selector} { ${suppressedProp}; }`,
        );
      }
    }
  }

  // WCAG-021: prefers-reduced-motion safeguard
  if (cssom.hasMotionDeclarations && !cssom.hasReducedMotionMedia) {
    addFinding(
      "WCAG-021",
      1,
      "CSS transitions, animations, or smooth scrolling declared without an @media (prefers-reduced-motion: reduce) safeguard.",
      "<style>",
    );
  }

  const genericLinkTexts = new Set([
    "click here",
    "here",
    "read more",
    "learn more",
    "more",
    "link",
    "details",
  ]);

  let contrastChecksRun = 0;

  for (const el of allElements) {
    const style = styleCache.get(el) ?? {};
    const hidden = isVisuallyHidden(el, styleCache);
    const inert = hasWcagInertAncestor(el);

    // WCAG-003: Image alt text
    if (el.tag === "img" && el.attrs["aria-hidden"] !== "true" && el.attrs.role !== "presentation" && el.attrs.role !== "none") {
      if (!("alt" in el.attrs) && !el.attrs["aria-label"] && !el.attrs["aria-labelledby"]) {
        addFinding(
          "WCAG-003",
          el.line,
          "<img> element is missing an alt attribute.",
          `<img src="${el.attrs.src ?? ""}">`,
        );
      }
    }
    if (el.tag === "input" && el.attrs.type === "image") {
      if (!computeAccName(el, idMap, labelForMap)) {
        addFinding(
          "WCAG-003",
          el.line,
          "<input type=\"image\"> is missing accessible alt text.",
          `<input type="image">`,
        );
      }
    }
    if (el.tag === "svg" && el.attrs.role === "img" && el.attrs["aria-hidden"] !== "true") {
      if (!computeAccName(el, idMap, labelForMap)) {
        addFinding(
          "WCAG-003",
          el.line,
          "<svg role=\"img\"> is missing an accessible name (<title> or aria-label).",
          `<svg role="img">`,
        );
      }
    }

    // WCAG-007: Form controls
    if (
      (el.tag === "input" &&
        !["hidden", "submit", "button", "reset", "image"].includes(
          (el.attrs.type ?? "text").toLowerCase(),
        )) ||
      el.tag === "select" ||
      el.tag === "textarea"
    ) {
      if (!hidden && !inert) {
        const accName = computeAccName(el, idMap, labelForMap);
        if (!accName) {
          addFinding(
            "WCAG-007",
            el.line,
            `Form control <${el.tag}> lacks a programmatic accessible label (AccName 1.2).`,
            `<${el.tag} type="${el.attrs.type ?? ""}" id="${el.attrs.id ?? ""}">`,
          );
        }
      }
    }

    // WCAG-008: Interactive controls accessible name
    if (
      !hidden &&
      !inert &&
      (el.tag === "button" ||
        (el.tag === "a" && "href" in el.attrs) ||
        el.attrs.role === "button" ||
        el.attrs.role === "link")
    ) {
      const accName = computeAccName(el, idMap, labelForMap);
      if (!accName) {
        addFinding(
          "WCAG-008",
          el.line,
          `Interactive <${el.tag}> control has an empty accessible name.`,
          `<${el.tag}>`,
        );
      } else if (el.tag === "a" && genericLinkTexts.has(accName.toLowerCase())) {
        // WCAG-019: Generic link text
        addFinding(
          "WCAG-019",
          el.line,
          `Link text "${accName}" is ambiguous without programmatic destination context.`,
          `<a href="${el.attrs.href ?? ""}">${accName}</a>`,
        );
      }
    }

    // WCAG-009: Non-semantic clickable elements
    if (
      !hidden &&
      !inert &&
      ["div", "span", "p", "li", "section", "article", "tr", "td"].includes(
        el.tag,
      ) &&
      "onclick" in el.attrs
    ) {
      const hasRole = Boolean(el.attrs.role);
      const hasTabindex = "tabindex" in el.attrs;
      if (!hasRole || !hasTabindex) {
        addFinding(
          "WCAG-009",
          el.line,
          `Non-semantic <${el.tag} onclick> lacks keyboard accessibility (role and tabindex="0").`,
          `<${el.tag} onclick="...">`,
        );
      }
    }

    // WCAG-010: Positive tabindex
    if ("tabindex" in el.attrs) {
      const ti = Number(el.attrs.tabindex);
      if (!Number.isNaN(ti) && ti > 0) {
        addFinding(
          "WCAG-010",
          el.line,
          `Positive tabindex="${ti}" disrupts natural keyboard focus order.`,
          `<${el.tag} tabindex="${ti}">`,
        );
      }
    }

    // WCAG-012: Text contrast via CSSOM + alpha-composited sRGB
    const directText = el.children
      .filter((c) => c.tag === "#text")
      .map((c) => c.text.trim())
      .join(" ")
      .trim();
    if (
      !hidden &&
      directText.length > 0 &&
      !["script", "style", "title", "head", "option"].includes(el.tag) &&
      contrastChecksRun < 200
    ) {
      const fg = getEffectiveColor(el, styleCache);
      const bg = getEffectiveBackground(el, styleCache);
      const ratio = contrastRatio(fg, bg);
      const { fontSize, fontWeight } = getEffectiveFontMetrics(el, styleCache);
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const minRatio = isLarge ? 3.0 : 4.5;
      contrastChecksRun += 1;
      if (ratio < minRatio) {
        addFinding(
          "WCAG-012",
          el.line,
          `Text contrast ratio ${ratio}:1 on <${el.tag}> falls below WCAG AA minimum ${minRatio}:1.`,
          `<${el.tag}>${directText.slice(0, 60)}</${el.tag}>`,
        );
      }
    }

    // WCAG-013: Non-text UI border/focus contrast (< 3.0:1) — supports border-color & shorthand border:
    if (
      !hidden &&
      ["input", "select", "textarea", "button"].includes(el.tag)
    ) {
      const borderRaw = style["border-color"] ?? style.border;
      const borderDisabled =
        style["border-width"] === "0" ||
        style["border-width"] === "0px" ||
        /^(none|0|0px)(\s|$)/i.test((style.border ?? "").trim());
      if (borderRaw && !borderDisabled) {
        const borderColor = extractColorFromCssValue(borderRaw);
        if (borderColor && borderColor.a > 0) {
          const parentBg = el.parent
            ? getEffectiveBackground(el.parent, styleCache)
            : { r: 255, g: 255, b: 255, a: 1 };
          const ratio = contrastRatio(borderColor, parentBg);
          if (ratio < 3.0) {
            addFinding(
              "WCAG-013",
              el.line,
              `UI control <${el.tag}> border contrast ${ratio}:1 is below WCAG 1.4.11 minimum 3.0:1.`,
              `<${el.tag}>`,
            );
          }
        }
      }
    }

    // WCAG-014: Target size minimum 24x24px (WCAG 2.2 SC 2.5.8)
    if (
      !hidden &&
      !inert &&
      (el.tag === "button" ||
        el.attrs.role === "button" ||
        (el.tag === "input" &&
          !["hidden", "text", "search", "email"].includes(
            (el.attrs.type ?? "text").toLowerCase(),
          )))
    ) {
      const explicitW = parsePx(style.width);
      const minW = parsePx(style["min-width"]);
      const explicitH = parsePx(style.height);
      const minH = parsePx(style["min-height"]);
      const w =
        explicitW !== null && minW !== null
          ? Math.max(explicitW, minW)
          : explicitW ?? minW;
      const h =
        explicitH !== null && minH !== null
          ? Math.max(explicitH, minH)
          : explicitH ?? minH;
      if ((w !== null && w < 24) || (h !== null && h < 24)) {
        addFinding(
          "WCAG-014",
          el.line,
          `Interactive target <${el.tag}> (${w ?? "auto"}px x ${h ?? "auto"}px) is smaller than WCAG 2.2 minimum 24x24px.`,
          `<${el.tag} class="${el.attrs.class ?? ""}">`,
        );
      }
    }

    // WCAG-015: Viewport zoom disabled
    if (el.tag === "meta" && (el.attrs.name ?? "").toLowerCase() === "viewport") {
      const content = (el.attrs.content ?? "").toLowerCase();
      const maxScaleMatch = /maximum-scale\s*=\s*([0-9.]+)/.exec(content);
      const maxScale = maxScaleMatch ? Number(maxScaleMatch[1]) : null;
      if (
        /user-scalable\s*=\s*(no|0)/.test(content) ||
        (maxScale !== null && !Number.isNaN(maxScale) && maxScale < 2)
      ) {
        addFinding(
          "WCAG-015",
          el.line,
          `Viewport meta "${el.attrs.content ?? ""}" prevents user pinch-to-zoom.`,
          `<meta name="viewport" content="${el.attrs.content ?? ""}">`,
        );
      }
    }

    // WCAG-016: Invalid ARIA role or broken IDREFs
    if (el.attrs.role) {
      const roles = el.attrs.role.trim().split(/\s+/).filter(Boolean);
      for (const r of roles) {
        if (!VALID_ARIA_ROLES.has(r.toLowerCase())) {
          addFinding(
            "WCAG-016",
            el.line,
            `Invalid WAI-ARIA role="${r}" on <${el.tag}>.`,
            `<${el.tag} role="${el.attrs.role}">`,
          );
        }
      }
    }
    for (const refAttr of ["aria-labelledby", "aria-describedby", "aria-controls"]) {
      const val = el.attrs[refAttr];
      if (!val) continue;
      for (const idRef of val.trim().split(/\s+/).filter(Boolean)) {
        if (!idMap.has(idRef)) {
          addFinding(
            "WCAG-016",
            el.line,
            `Broken ${refAttr}="${idRef}" references a non-existent id.`,
            `<${el.tag} ${refAttr}="${val}">`,
          );
        }
      }
    }

    // WCAG-018: Data tables missing <th>
    if (
      el.tag === "table" &&
      el.attrs.role !== "presentation" &&
      el.attrs.role !== "none"
    ) {
      let hasTh = false;
      const checkTh = (n          )       => {
        if (n.tag === "th") hasTh = true;
        for (const c of n.children) checkTh(c);
      };
      checkTh(el);
      if (!hasTh) {
        addFinding(
          "WCAG-018",
          el.line,
          "Data <table> is missing semantic <th scope> header cells.",
          "<table>",
        );
      }
    }

    // WCAG-020: <iframe> missing title
    if (el.tag === "iframe" && el.attrs["aria-hidden"] !== "true") {
      if (!el.attrs.title?.trim() && !el.attrs["aria-label"]?.trim()) {
        addFinding(
          "WCAG-020",
          el.line,
          "Embedded <iframe> is missing a descriptive title attribute.",
          `<iframe src="${el.attrs.src ?? ""}">`,
        );
      }
    }

    // WCAG-022: Autoplay unmuted media or <marquee>/<blink>
    if (
      (el.tag === "video" || el.tag === "audio") &&
      "autoplay" in el.attrs &&
      !("muted" in el.attrs)
    ) {
      addFinding(
        "WCAG-022",
        el.line,
        `Auto-playing <${el.tag} autoplay> without muted interferes with assistive speech output.`,
        `<${el.tag} autoplay>`,
      );
    }
    if (el.tag === "marquee" || el.tag === "blink") {
      addFinding(
        "WCAG-022",
        el.line,
        `Obsolete <${el.tag}> element creates uncontrollable moving/blinking content.`,
        `<${el.tag}>`,
      );
    }
  }

  // Deduplicate identical findings on the same rule/line/snippet
  const uniqueMap = new Map                     ();
  for (const f of findings) {
    const key = `${f.ruleId}:${f.line}:${f.message}`;
    if (!uniqueMap.has(key)) uniqueMap.set(key, f);
  }
  const deduped = [...uniqueMap.values()];

  return {
    findings: deduped,
    pourScore: computePourScore(deduped),
  };
}

export function computePourScore(findings               )                {
  const penalties                         = {
    critical: 18,
    high: 12,
    medium: 7,
    low: 3,
  };
  const pourBuckets = {
    Perceivable: 100,
    Operable: 100,
    Understandable: 100,
    Robust: 100,
  };
  for (const f of findings) {
    const principle = f.pourPrinciple ?? "Robust";
    pourBuckets[principle] = Math.max(
      0,
      pourBuckets[principle] - (penalties[f.severity] ?? 8),
    );
  }
  const overall = Math.round(
    (pourBuckets.Perceivable +
      pourBuckets.Operable +
      pourBuckets.Understandable +
      pourBuckets.Robust) /
      4,
  );
  return {
    perceivable: pourBuckets.Perceivable,
    operable: pourBuckets.Operable,
    understandable: pourBuckets.Understandable,
    robust: pourBuckets.Robust,
    overall,
  };
}
