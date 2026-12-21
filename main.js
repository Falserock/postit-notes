/*
 * Post-It-Notes by Katy
 * Colour the full background for each section of a note so it looks like a Post-it.
 */

const { Plugin, PluginSettingTab, Setting, MarkdownView, Notice, editorLivePreviewField } = require("obsidian");
const { EditorView, Decoration, WidgetType, ViewPlugin } = require("@codemirror/view");
const { StateField, StateEffect, RangeSetBuilder } = require("@codemirror/state");

const PALETTE = {
  red: "#ff5252", crimson: "#dc143c", coral: "#ff7f6e", salmon: "#fa8072",
  berry: "#d85a7f", strawberry: "#ff99b8", blush: "#ffc1cc", petal: "#ffd9e8",
  pink: "#ff6fae", rose: "#f48fb1", mauve: "#d1a3b8", plum: "#b06fa8",
  orange: "#ff9a3c", peach: "#ffb88c", apricot: "#ffd0a6", terracotta: "#e07a5f",
  amber: "#ffbf00", marigold: "#ffcf48", yellow: "#ffd000", butter: "#fff3b0",
  lemon: "#fff176", cream: "#fff8dc", lime: "#c6ef3e", matcha: "#b7d39c",
  green: "#3ddc84", emerald: "#1fa971", moss: "#8fa973", forest: "#5d8a66",
  mint: "#7fffd4", sage: "#9caf88", pistachio: "#cce2b4", eucalyptus: "#a3c9c0",
  teal: "#20b2aa", cyan: "#26c6da", aqua: "#8ce0ea", ice: "#c8f0f4",
  sky: "#6ec6ff", blue: "#4aa3ff", periwinkle: "#b4c5ff", denim: "#7592c8",
  navy: "#3f51b5", indigo: "#6c63ff", lavender: "#b39ddb", lilac: "#dcd0ff",
  purple: "#a074ff", violet: "#8e44ad", magenta: "#e040fb", orchid: "#da8ee7",
  brown: "#a1887f", cocoa: "#8d6e63", mocha: "#b08968", tan: "#d2b48c",
  sand: "#e6d5a8", oatmeal: "#ede4d3", gray: "#9aa0a6", slate: "#78909c",
};

const MASCOTS = {
  bunny: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 22 L28 16 L22 27 Z" fill="#fff" stroke="#6b4f4b" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M25 28 Q31 35 38 30" fill="none" stroke="#6b4f4b" stroke-width="1.4" stroke-dasharray="2,2"/>
    <ellipse cx="44" cy="27" rx="5.5" ry="13" transform="rotate(-12 44 27)" fill="#fff" stroke="#6b4f4b" stroke-width="2"/>
    <ellipse cx="44" cy="28" rx="2.8" ry="8" transform="rotate(-12 44 28)" fill="#ffd1dc"/>
    <ellipse cx="58" cy="29" rx="5.5" ry="13" transform="rotate(14 58 29)" fill="#fff" stroke="#6b4f4b" stroke-width="2"/>
    <ellipse cx="58" cy="30" rx="2.8" ry="8" transform="rotate(14 58 30)" fill="#ffd1dc"/>
    <ellipse cx="51" cy="49" rx="18" ry="15" fill="#fff" stroke="#6b4f4b" stroke-width="2"/>
    <path d="M37 62 Q51 56 65 62 L63 74 L39 74 Z" fill="#ffe680" stroke="#6b4f4b" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="44" cy="49" r="2.2" fill="#4a3735"/>
    <path d="M55 48 Q58 45 61 48" fill="none" stroke="#4a3735" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="40" cy="53" rx="3.2" ry="1.8" fill="#ffb3c6"/>
    <ellipse cx="62" cy="53" rx="3.2" ry="1.8" fill="#ffb3c6"/>
    <path d="M49 52 Q51 55 53 52" fill="none" stroke="#4a3735" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`,

  chick: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <path d="M62 34 Q59 46 57 52" fill="none" stroke="#6b4f4b" stroke-width="1.4"/>
    <ellipse cx="62" cy="22" rx="10" ry="12" fill="#ff7675" stroke="#6b4f4b" stroke-width="2"/>
    <path d="M60 34 L64 34 L62 37 Z" fill="#ff7675" stroke="#6b4f4b" stroke-width="1.2"/>
    <ellipse cx="58" cy="18" rx="2.5" ry="4" fill="#ffb8b8" opacity="0.7"/>
    <ellipse cx="40" cy="51" rx="17" ry="16" fill="#ffe066" stroke="#6b4f4b" stroke-width="2"/>
    <path d="M37 35 Q40 28 43 35" fill="#ffe066" stroke="#6b4f4b" stroke-width="2" stroke-linecap="round"/>
    <path d="M23 50 Q18 46 25 56" fill="#ffd43b" stroke="#6b4f4b" stroke-width="2"/>
    <path d="M56 50 Q62 46 58 56" fill="#ffd43b" stroke="#6b4f4b" stroke-width="2"/>
    <circle cx="34" cy="48" r="2.2" fill="#4a3735"/>
    <circle cx="46" cy="48" r="2.2" fill="#4a3735"/>
    <polygon points="37,51 43,51 40,56" fill="#ff922b" stroke="#6b4f4b" stroke-width="1.5" stroke-linejoin="round"/>
    <ellipse cx="30" cy="52" rx="2.8" ry="1.6" fill="#ffa8a8"/>
    <ellipse cx="50" cy="52" rx="2.8" ry="1.6" fill="#ffa8a8"/>
    <rect x="31" y="65" width="7" height="7" rx="3" fill="#74c69d" stroke="#6b4f4b" stroke-width="1.6"/>
    <rect x="42" y="65" width="7" height="7" rx="3" fill="#74c69d" stroke="#6b4f4b" stroke-width="1.6"/>
  </svg>`,

  frog: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <path d="M58 54 L63 26" stroke="#4c7a49" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="60" cy="22" r="5" fill="#74c69d" stroke="#4c7a49" stroke-width="1.5"/>
    <circle cx="67" cy="23" r="5" fill="#74c69d" stroke="#4c7a49" stroke-width="1.5"/>
    <circle cx="61" cy="29" r="5" fill="#74c69d" stroke="#4c7a49" stroke-width="1.5"/>
    <circle cx="68" cy="29" r="5" fill="#74c69d" stroke="#4c7a49" stroke-width="1.5"/>
    <ellipse cx="42" cy="53" rx="18" ry="14" fill="#95d5b2" stroke="#4c7a49" stroke-width="2"/>
    <circle cx="31" cy="40" r="6.5" fill="#95d5b2" stroke="#4c7a49" stroke-width="2"/>
    <circle cx="53" cy="40" r="6.5" fill="#95d5b2" stroke="#4c7a49" stroke-width="2"/>
    <circle cx="31" cy="40" r="2.2" fill="#2d422d"/>
    <circle cx="53" cy="40" r="2.2" fill="#2d422d"/>
    <ellipse cx="29" cy="50" rx="3.2" ry="1.8" fill="#ffb3c6"/>
    <ellipse cx="55" cy="50" rx="3.2" ry="1.8" fill="#ffb3c6"/>
    <path d="M36 50 Q42 56 48 50" fill="none" stroke="#2d422d" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="42" cy="60" rx="10" ry="6" fill="#d8f3dc"/>
    <circle cx="17" cy="65" r="5" fill="#ff6b6b" stroke="#4a3735" stroke-width="1.6"/>
    <circle cx="15" cy="64" r="1" fill="#4a3735"/>
    <circle cx="19" cy="66" r="1" fill="#4a3735"/>
  </svg>`,

  cat: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="54" width="14" height="14" rx="4" fill="#e9d8fd" stroke="#6b4f4b" stroke-width="1.8"/>
    <path d="M24 57 Q29 57 29 61 Q29 65 24 65" fill="none" stroke="#6b4f4b" stroke-width="1.8"/>
    <path d="M14 50 Q16 46 14 42" fill="none" stroke="#b39ddb" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M20 49 Q22 45 20 41" fill="none" stroke="#b39ddb" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="51" cy="59" rx="19" ry="11" fill="#fff" stroke="#6b4f4b" stroke-width="2"/>
    <polygon points="34,47 38,34 45,42" fill="#fff" stroke="#6b4f4b" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="56,42 63,34 65,47" fill="#fff" stroke="#6b4f4b" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="49" cy="52" rx="16" ry="12" fill="#fff" stroke="#6b4f4b" stroke-width="2"/>
    <path d="M40 52 Q43 55 46 52" fill="none" stroke="#4a3735" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M52 52 Q55 55 58 52" fill="none" stroke="#4a3735" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="38" cy="55" rx="2.8" ry="1.5" fill="#ffd1dc"/>
    <ellipse cx="60" cy="55" rx="2.8" ry="1.5" fill="#ffd1dc"/>
    <path d="M47 55 Q49 57 51 55" fill="none" stroke="#4a3735" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`,

  panda: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <line x1="16" y1="30" x2="32" y2="54" stroke="#8d6e63" stroke-width="2.2" stroke-linecap="round"/>
    <polygon points="16,20 18.5,26 25,26 19.5,30 21.5,36 16,32.5 10.5,36 12.5,30 7,26 13.5,26" fill="#ffe066" stroke="#6b4f4b" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="66" cy="59" rx="11" ry="6" transform="rotate(-20 66 59)" fill="#d97a4a" stroke="#6b4f4b" stroke-width="2"/>
    <circle cx="35" cy="37" r="6" fill="#d97a4a" stroke="#6b4f4b" stroke-width="2"/>
    <circle cx="59" cy="37" r="6" fill="#d97a4a" stroke="#6b4f4b" stroke-width="2"/>
    <ellipse cx="47" cy="50" rx="17" ry="15" fill="#d97a4a" stroke="#6b4f4b" stroke-width="2"/>
    <ellipse cx="47" cy="54" rx="11" ry="8" fill="#fff5eb"/>
    <circle cx="40" cy="49" r="2.2" fill="#4a3735"/>
    <circle cx="54" cy="49" r="2.2" fill="#4a3735"/>
    <ellipse cx="47" cy="52" rx="2.5" ry="1.8" fill="#4a3735"/>
    <ellipse cx="36" cy="54" rx="2.8" ry="1.6" fill="#ffb3a7"/>
    <ellipse cx="58" cy="54" rx="2.8" ry="1.6" fill="#ffb3a7"/>
  </svg>`,

  puppy: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="30" cy="45" rx="6" ry="12" transform="rotate(16 30 45)" fill="#d7ccc8" stroke="#6b4f4b" stroke-width="2"/>
    <ellipse cx="62" cy="45" rx="6" ry="12" transform="rotate(-16 62 45)" fill="#d7ccc8" stroke="#6b4f4b" stroke-width="2"/>
    <ellipse cx="46" cy="47" rx="16" ry="14" fill="#f5ebe0" stroke="#6b4f4b" stroke-width="2"/>
    <circle cx="40" cy="46" r="5" fill="none" stroke="#6b4f4b" stroke-width="1.6"/>
    <circle cx="52" cy="46" r="5" fill="none" stroke="#6b4f4b" stroke-width="1.6"/>
    <line x1="45" y1="46" x2="47" y2="46" stroke="#6b4f4b" stroke-width="1.6"/>
    <circle cx="40" cy="46" r="1.8" fill="#4a3735"/>
    <circle cx="52" cy="46" r="1.8" fill="#4a3735"/>
    <ellipse cx="46" cy="51" rx="2.4" ry="1.6" fill="#4a3735"/>
    <path d="M24 62 L46 66 L68 62 L64 72 L46 75 L28 72 Z" fill="#fff" stroke="#6b4f4b" stroke-width="1.8" stroke-linejoin="round"/>
    <line x1="46" y1="66" x2="46" y2="75" stroke="#6b4f4b" stroke-width="1.6"/>
  </svg>`
};

function mascotForColor(name) {
  const n = (name || "").toLowerCase();
  if (/red|crimson|coral|salmon|berry|straw|blush|petal|pink|rose|mauve|plum/.test(n)) return MASCOTS.bunny;
  if (/amber|marigold|yellow|butter|lemon|cream|lime/.test(n)) return MASCOTS.chick;
  if (/matcha|green|emerald|moss|forest|mint|sage|pistachio|eucalyptus/.test(n)) return MASCOTS.frog;
  if (/lavender|lilac|purple|violet|magenta|orchid/.test(n)) return MASCOTS.cat;
  if (/orange|peach|apricot|terracotta|brown|cocoa|mocha|tan|sand|oatmeal/.test(n)) return MASCOTS.panda;
  return MASCOTS.puppy;
}

const OLD_OPEN = /^\s*%%bg:([^%\s]+)%%\s*$/;
const OLD_CLOSE = /^\s*%%\/bg%%\s*$/;
const NEW_OPEN = /^\s*--(\S+?)--\s*$/;
const BARE = /^\s*--\s*$/;
let KNOWN = new Set();
let KNOWN_VER = 0;
function setKnown(colors) { KNOWN = new Set(Object.keys(colors)); KNOWN_VER++; }
function openName(t) {
  let m = OLD_OPEN.exec(t);
  if (m) return m[1];
  m = NEW_OPEN.exec(t);
  if (m && (KNOWN.has(m[1]) || /^#[0-9a-f]{6}$/i.test(m[1]))) return m[1];
  return null;
}
const markerLine = (t) => openName(t) !== null || OLD_CLOSE.test(t) || BARE.test(t);
const REMOVE = "remove colour";
const refresh = StateEffect.define();

function findSections(lines) {
  const out = []; let cur = null;
  lines.forEach((t, i) => {
    const name = openName(t);
    if (name !== null) {
      if (cur && cur.end === null) cur.end = i - 1;
      cur = { open: i, close: null, end: null, color: name };
      out.push(cur);
    } else if (BARE.test(t)) {
      if (cur) { cur.close = i; cur.end = i; cur = null; }
      else { cur = { open: i, close: null, end: null, color: null }; out.push(cur); }
    } else if (cur && OLD_CLOSE.test(t)) {
      cur.close = i; cur.end = i; cur = null;
    }
  });
  if (cur && cur.end === null) cur.end = lines.length - 1;
  return out;
}

// Sections are worked out once per document version and shared by everything that needs them.
const SEC_CACHE = new WeakMap();
function sectionsOfDoc(doc) {
  const hit = SEC_CACHE.get(doc);
  if (hit && hit.ver === KNOWN_VER) return hit.secs;
  const text = doc.toString();
  const secs = (text.includes("%%bg:") || text.includes("--")) ? findSections(text.split("\n")) : [];
  SEC_CACHE.set(doc, { ver: KNOWN_VER, secs });
  return secs;
}

// Build an SVG element from a trusted markup string without using innerHTML.
function svgNode(markup) {
  const parsed = new DOMParser().parseFromString(markup.trim(), "image/svg+xml");
  return document.importNode(parsed.documentElement, true);
}

module.exports = class PostItNotes extends Plugin {
  async onload() {
    try { await this.start(); }
    catch (e) { console.error(e); new Notice("Post-It-Notes failed to start: " + e.message, 20000); }
  }

  async start() {
    const saved = (await this.loadData()) || {};
    this.colors = saved.colorsV3 || { ...PALETTE };
    this.opacity = saved.opacity ?? 0.28;
    this.autoPopup = !!saved.autoPopup;
    this.showMascots = saved.showMascots !== undefined ? !!saved.showMascots : true;
    const plugin = this;
    setKnown(this.colors);
    if (saved.seenVersion !== this.manifest.version) {
      new Notice("Post-It-Notes " + this.manifest.version + " is running ✅", 6000);
      await this.saveAll();
    }
    this.seenVersion = this.manifest.version;

    class PickWidget extends WidgetType {
      constructor(line) { super(); this.line = line; }
      eq(o) { return o.line === this.line; }
      ignoreEvent() { return true; }
      toDOM() {
        const el = document.createElement("span");
        el.className = "postit-pick";
        el.textContent = "🎨 pick colour";
        el.addEventListener("mousedown", (e) => { e.preventDefault(); e.stopPropagation(); plugin.pickAt(this.line); });
        return el;
      }
    }

    class MascotWidget extends WidgetType {
      constructor(colorName) { super(); this.colorName = colorName; }
      eq(o) { return o.colorName === this.colorName; }
      ignoreEvent() { return true; }
      toDOM() {
        const el = document.createElement("span");
        el.className = "postit-mascot-wrap";
        el.appendChild(svgNode(mascotForColor(this.colorName)));
        return el;
      }
    }

    const build = (state) => {
      const doc = state.doc;
      const sections = sectionsOfDoc(doc);
      if (!sections.length) return Decoration.none;
      const live = state.field(editorLivePreviewField, false);
      const b = new RangeSetBuilder();
      for (const s of sections) {
        if (s.color === null) {
          if (s.close !== null) {
            const p = doc.line(s.open + 1).to;
            b.add(p, p, Decoration.widget({ widget: new PickWidget(s.open), side: 1 }));
          }
          continue;
        }
        const color = plugin.resolve(s.color);
        const first = doc.line(s.open + 1), last = doc.line(s.end + 1);
        const touching = state.selection.ranges.some(r => r.to >= first.from && r.from <= last.to);
        const hide = live && !touching;

        const visStart = hide ? Math.min(s.open + 1, s.end) : s.open;
        const visEnd = (hide && s.close !== null) ? Math.max(s.close - 1, visStart) : s.end;

        for (let i = s.open; i <= s.end; i++) {
          const line = doc.line(i + 1);
          const isMarker = i === s.open || i === s.close;

          let posCls = "postit-mid";
          if (visStart === visEnd) posCls = "postit-only";
          else if (i === visStart || (hide && i === s.open)) posCls = "postit-first";
          else if (i === visEnd) posCls = "postit-last";

          if (isMarker && hide) {
            if (line.number < doc.lines) {
              if (i === s.open) {
                b.add(line.from, line.from, Decoration.line({
                  attributes: { class: `postit-line ${posCls}`, style: `background:${color}` }
                }));
              }
              b.add(line.from, line.to + 1, Decoration.replace({}));
              continue;
            }
            if (i - 1 !== s.open && line.from > 0) {
              b.add(line.from - 1, line.to, Decoration.replace({}));
              continue;
            }
          }

          b.add(line.from, line.from, Decoration.line({
            attributes: {
              class: `postit-line ${posCls}` + (isMarker ? " postit-marker-line" : ""),
              style: `background:${color}`
            },
          }));

          if (plugin.showMascots && i === visEnd) {
            b.add(line.to, line.to, Decoration.widget({ widget: new MascotWidget(s.color), side: 1 }));
          }
        }
      }
      return b.finish();
    };

    const field = StateField.define({
      create: (state) => build(state),
      update: (v, tr) => (tr.docChanged || tr.selection || tr.reconfigured || tr.effects.some(e => e.is(refresh))) ? build(tr.state) : v,
      provide: (f) => [EditorView.decorations.from(f), EditorView.atomicRanges.of(view => view.state.field(f))],
    });

    const blockPainter = ViewPlugin.fromClass(class {
      constructor(view) {
        this.view = view; this.queued = false;
        this.mo = new MutationObserver(() => this.schedule());
        this.mo.observe(view.contentDOM, { childList: true, subtree: true });
        this.ro = new ResizeObserver(() => this.schedule());
        this.ro.observe(view.contentDOM);
        this.schedule();
      }
      update() { this.schedule(); }
      destroy() {
        this.dead = true;
        this.mo.disconnect(); this.ro.disconnect();
        this.view.contentDOM.querySelectorAll("[data-postit]").forEach((el) => {
          el.style.background = ""; el.style.clipPath = ""; delete el.dataset.postit;
        });
      }
      schedule() {
        if (this.queued || this.dead) return;
        this.queued = true;
        requestAnimationFrame(() => { this.queued = false; this.paint(); });
      }
      paint() {
        if (this.dead) return;
        const view = this.view, doc = view.state.doc;
        const blocks = view.contentDOM.querySelectorAll(".cm-embed-block");
        if (!blocks.length) return;
        const secs = sectionsOfDoc(doc).filter(s => s.color !== null);
        let rr = null;
        if (secs.length) {
          const ref = view.contentDOM.querySelector(":scope > .cm-line");
          rr = ref ? ref.getBoundingClientRect() : null;
        }
        blocks.forEach((el) => {
          let color = null;
          try {
            if (secs.length) {
              const ln = doc.lineAt(view.posAtDOM(el)).number - 1;
              const s = secs.find(s => ln >= s.open && ln <= s.end);
              if (s) color = plugin.resolve(s.color);
            }
          } catch (e) { return; }
          if (color) {
            const r = el.getBoundingClientRect();
            el.style.background = color;
            const L = rr ? Math.max(0, rr.left - r.left) : 0, R = rr ? Math.max(0, r.right - rr.right) : 0;
            el.style.clipPath = (L || R) ? `inset(-40px ${R}px -40px ${L}px)` : "";
            el.dataset.postit = "1";
          } else if (el.dataset.postit) {
            el.style.background = ""; el.style.clipPath = "";
            delete el.dataset.postit;
          }
        });
      }
    });
    this.registerEditorExtension([field, blockPainter]);

    this.registerMarkdownPostProcessor((el, ctx) => {
      const info = ctx.getSectionInfo(el);
      if (!info) return;
      const lines = info.text.split("\n");
      const secs = findSections(lines);
      let matched = null, content = false;
      for (let i = info.lineStart; i <= info.lineEnd; i++) {
        const t = lines[i];
        if (markerLine(t) || t.trim() === "") continue;
        content = true;
        const s = secs.find(s => i > s.open && i <= s.end && i !== s.close);
        if (s && s.color !== null) { matched = s; break; }
      }
      if (!content) { el.style.display = "none"; return; }
      if (matched) {
        const color = this.resolve(matched.color);
        el.addClass("postit-reading");
        el.style.background = color;
        const isFirst = info.lineStart <= matched.open + 1;
        const isLast = matched.close !== null ? info.lineEnd >= matched.close - 1 : info.lineEnd >= matched.end;
        if (isFirst) el.addClass("postit-first");
        if (isLast) {
          el.addClass("postit-last");
          if (this.showMascots && !el.querySelector(".postit-mascot-wrap")) {
            const m = el.createDiv({ cls: "postit-mascot-wrap" });
            m.appendChild(svgNode(mascotForColor(matched.color)));
          }
        }
      }
    });

    this.addCommand({
      id: "colour-postit", name: "Colour Post-it / selected lines (pick a dot)",
      editorCallback: (editor) => this.openPicker(editor),
    });
    this.addCommand({
      id: "remove-postit-colour", name: "Remove colour from the Post-it I'm in",
      editorCallback: (editor) => this.applyColor(editor, REMOVE),
    });
    this.addRibbonIcon("highlighter", "Colour Post-it", () => {
      const v = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (v) this.openPicker(v.editor);
    });
    this.registerEvent(this.app.workspace.on("editor-menu", (menu, editor) => {
      menu.addItem(i => i.setTitle("Colour Post-it…").setIcon("highlighter").onClick(() => this.openPicker(editor)));
    }));
    this.registerDomEvent(document, "mouseup", () => {
      if (!this.autoPopup || Date.now() - (this._applied || 0) < 500) return;
      setTimeout(() => {
        const v = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (v && v.getMode() === "source" && v.editor.somethingSelected()) this.openPicker(v.editor);
      }, 60);
    });

    this.registerEvent(this.app.workspace.on("editor-change", (editor) => {
      if (this._box) return;
      const ln = editor.getCursor().line;
      if (!BARE.test(editor.getLine(ln))) return;
      const s = findSections(editor.getValue().split("\n")).find(s => s.color === null && s.close !== null && (s.close === ln || s.open === ln));
      if (s) this.openPicker(editor);
    }));

    this.addSettingTab(new PostItSettings(this.app, this));
  }

  onunload() { this.closePicker(); }

  resolve(name) {
    let c = Object.prototype.hasOwnProperty.call(this.colors, name) ? this.colors[name] : name;
    const m = /^#([0-9a-f]{6})$/i.exec(c);
    if (m) {
      const n = parseInt(m[1], 16);
      c = `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${this.opacity})`;
    }
    return c;
  }

  openPicker(editor) {
    this.closePicker();
    const lines = editor.getValue().split("\n");
    const ln = editor.getCursor("from").line;
    const inside = findSections(lines).some(s => ln >= s.open && ln <= s.end);
    const cm = editor.cm;
    const c = cm.coordsAtPos(editor.posToOffset(editor.getCursor("head"))) || cm.dom.getBoundingClientRect();
    const box = document.body.createDiv({ cls: "postit-picker" });
    const addDot = (name, solid, cls) => {
      const d = box.createDiv({ cls: "postit-dot " + (cls || ""), attr: { title: name } });
      if (solid) d.style.background = solid;
      d.addEventListener("mousedown", (e) => {
        e.preventDefault(); e.stopPropagation();
        this.closePicker(); this._applied = Date.now();
        this.applyColor(editor, name);
      });
    };
    if (inside) addDot(REMOVE, null, "postit-none");
    for (const [n, v] of Object.entries(this.colors)) addDot(n, v);
    const r = box.getBoundingClientRect();
    let left = Math.min(c.left, window.innerWidth - r.width - 8);
    let top = c.bottom + 8;
    if (top + r.height > window.innerHeight) top = Math.max(8, c.top - r.height - 8);
    box.style.left = Math.max(8, left) + "px";
    box.style.top = top + "px";
    this._box = box;
    this._off = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !box.contains(e.target)) this.closePicker();
    };
    document.addEventListener("mousedown", this._off, true);
    document.addEventListener("keydown", this._off, true);
  }

  pickAt(line) {
    const v = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!v) return;
    v.editor.setCursor({ line, ch: 0 });
    this.openPicker(v.editor);
  }

  closePicker() {
    if (this._box) { this._box.remove(); this._box = null; }
    if (this._off) {
      document.removeEventListener("mousedown", this._off, true);
      document.removeEventListener("keydown", this._off, true);
      this._off = null;
    }
  }

  applyColor(editor, name) {
    const lines = editor.getValue().split("\n");
    const from = editor.getCursor("from"), to = editor.getCursor("to");
    const s = findSections(lines).find(s => from.line >= s.open && from.line <= s.end);
    if (s) {
      if (name === REMOVE) {
        if (s.close !== null)
          editor.replaceRange("", { line: s.close - 1, ch: lines[s.close - 1].length }, { line: s.close, ch: lines[s.close].length });
        editor.replaceRange("", { line: s.open, ch: 0 }, { line: s.open + 1, ch: 0 });
      } else {
        editor.replaceRange(`--${name}--`, { line: s.open, ch: 0 }, { line: s.open, ch: lines[s.open].length });
      }
      return;
    }
    if (name === REMOVE) return;
    let a = from.line, z = to.line;
    if (z > a && to.ch === 0) z--;
    if (from.line === to.line && from.ch === to.ch) {
      while (a > 0 && lines[a - 1].trim() !== "") a--;
      while (z < lines.length - 1 && lines[z + 1].trim() !== "") z++;
    }
    editor.replaceRange("\n\n--", { line: z, ch: lines[z].length });
    editor.replaceRange(`--${name}--\n\n`, { line: a, ch: 0 });
  }

  async saveAll() {
    setKnown(this.colors);
    await this.saveData({
      colorsV3: this.colors,
      opacity: this.opacity,
      autoPopup: this.autoPopup,
      showMascots: this.showMascots,
      seenVersion: this.manifest.version
    });
    this.app.workspace.iterateAllLeaves(l => {
      if (l.view instanceof MarkdownView) {
        l.view.editor?.cm?.dispatch({ effects: refresh.of(null) });
        l.view.previewMode?.rerender(true);
      }
    });
  }
};

class PostItSettings extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const { containerEl } = this, p = this.plugin;
    containerEl.empty();
    new Setting(containerEl).setName("Cute animal mascots")
      .setDesc("Show a flat illustrated cartoon animal in the bottom-right corner of each Post-it.")
      .addToggle(t => t.setValue(p.showMascots).onChange(async v => { p.showMascots = v; await p.saveAll(); }));
    new Setting(containerEl).setName("Show colour dots when I select text")
      .setDesc("Off by default. You can always use the command, the ribbon icon, or right-click → Colour Post-it.")
      .addToggle(t => t.setValue(p.autoPopup).onChange(async v => { p.autoPopup = v; await p.saveAll(); }));
    new Setting(containerEl).setName("Colour strength")
      .setDesc("How strong the background is. Lower = softer pastel.")
      .addSlider(s => s.setLimits(0.05, 0.6, 0.01).setValue(p.opacity).setDynamicTooltip()
        .onChange(async v => { p.opacity = v; await p.saveAll(); }));
    new Setting(containerEl).setName("Colours")
      .setDesc("One per line as name: #hex. Names can't have spaces.")
      .addTextArea(t => {
        t.setValue(Object.entries(p.colors).map(([k, v]) => `${k}: ${v}`).join("\n"));
        t.inputEl.rows = 16; t.inputEl.style.width = "100%";
        t.onChange(async (val) => {
          const out = {};
          val.split("\n").forEach(l => {
            const i = l.indexOf(":");
            if (i > 0) { const k = l.slice(0, i).trim().replace(/\s+/g, "-"), v = l.slice(i + 1).trim(); if (k && v) out[k] = v; }
          });
          p.colors = out; await p.saveAll();
        });
      });
    new Setting(containerEl).setName("Reset colours to the default set")
      .addButton(b => b.setButtonText("Reset").onClick(async () => { p.colors = { ...PALETTE }; await p.saveAll(); this.display(); }));
  }
}
