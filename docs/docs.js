// SpatialRT docs. One page shell; every page lives in pages.md and is rendered here.
// To change a page, edit pages.md and raise V (and the ?v= in index.html when this file or docs.css change).
const V = '12';
const VERSION = '0.1.0';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MARK = '<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2.5 27.7 9.25v13.5L16 29.5 4.3 22.75V9.25z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 16v13.5M16 16 4.3 9.25M16 16l11.7-6.75" stroke="currentColor" stroke-width="1.2" opacity=".55"/><path class="mk" d="M16 16l5.85-3.375v6.75L16 22.75zM21.85 12.625 27.7 9.25V16l-5.85 3.375z"/></svg>';
const svg = (d, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>', 'i-sun'),
  moon: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>', 'i-moon'),
};
const ADI = {
  note: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  tip: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.4"/>'),
  warning: svg('<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.3"/>'),
  danger: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
};

// The tabs along the top and the page list on the left. The order here is also the order of Previous and Next.
const TABS = [
  {id: 'home', t: 'Home', groups: [{t: '', p: ['index']}]},
  {id: 'start', t: 'Getting started', groups: [{t: '', p: ['installation', 'quickstart', 'two-lines']}]},
  {id: 'guide', t: 'User guide', groups: [{t: 'Simulators', p: ['adapters', 'multi-agent']}, {t: 'Scenes', p: ['capsules', 'baking-guide', 'baking-guide-zh', 'spatial']}, {t: 'Worlds', p: ['spatialworld', 'mutator', 'bench']}]},
  {id: 'hw', t: 'Hardware', groups: [{t: '', p: ['hardware', 'performance', 'porting', 'qualification', 'qualification-zh']}]},
  {id: 'design', t: 'Design', groups: [{t: '', p: ['architecture', 'operator']}]},
  {id: 'api', t: 'API reference', groups: [{t: '', p: ['api', 'cli', 'env']}]},
  {id: 'community', t: 'Community', groups: [{t: '', p: ['contributing', 'help', 'faq']}]},
];
const ORDER = TABS.flatMap((t) => t.groups.flatMap((g) => g.p));
const TAB_OF = Object.fromEntries(TABS.flatMap((t) => t.groups.flatMap((g) => g.p.map((p) => [p, t]))));
const href = (id) => (id === 'index' ? './' : `?p=${id}`);

// ---------- pages.md ----------
function parsePages(src) {
  const pages = new Map();
  const re = /^<!-- page: (\S+) \| (.+?)(?: \| (.+?))? -->$/gm;
  const marks = [];
  let m;
  while ((m = re.exec(src))) marks.push({id: m[1], t: m[2], nav: m[3] || m[2], a: m.index, b: re.lastIndex});
  marks.forEach((k, i) => {
    const md = src.slice(k.b, i + 1 < marks.length ? marks[i + 1].a : src.length).replace(/^\n+|\s+$/g, '');
    pages.set(k.id, {id: k.id, t: k.t, nav: k.nav, md});
  });
  return pages;
}

// ---------- markdown ----------
const RESERVED = ['docs', 'top'];
const PAIRS = {
  'baking-guide': {zh: 'baking-guide-zh', en: 'baking-guide'},
  'baking-guide-zh': {zh: 'baking-guide-zh', en: 'baking-guide'},
  qualification: {zh: 'qualification-zh', en: 'qualification'},
  'qualification-zh': {zh: 'qualification-zh', en: 'qualification'},
};
const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9\u4e00-\u9fff\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-') || 'section';
function uniq(set, id) {
  let k = id, n = 2;
  while (set.has(k)) k = `${id}-${n++}`;
  set.add(k);
  return k;
}
const H = /^(#{2,4})\s+(.+?)(?:\s+\{#([\w-]+)\})?\s*$/;
const LI = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
const RAW = /^<(div|p|ul|ol|table|section|figure|nav|details|h[1-6]|a|span)\b/i;
const indentOf = (l) => l.match(/^\s*/)[0].length;
const blank = (l) => /^\s*$/.test(l);
const isBlockStart = (l) => /^\s*```/.test(l) || H.test(l) || /^!!!\s/.test(l) || /^\s*\|/.test(l) || /^>\s?/.test(l) || LI.test(l) || /^-{3,}\s*$/.test(l) || RAW.test(l);
const cells = (s) => s.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));

function renderMd(md, ctx) {
  const L = md.split('\n');
  const out = [];
  let i = 0;
  while (i < L.length) {
    const line = L[i];
    if (blank(line)) { i++; continue; }
    let m = line.match(/^(\s*)```([\w-]*)(?:\s+title="([^"]*)")?\s*$/);
    if (m) {
      const cut = m[1].length, buf = [];
      i++;
      while (i < L.length && !/^\s*```\s*$/.test(L[i])) { buf.push(L[i].slice(Math.min(cut, indentOf(L[i])))); i++; }
      i++;
      out.push(codeBlock(buf.join('\n'), m[2] || 'text', m[3]));
      continue;
    }
    m = line.match(H);
    if (m) {
      const lv = m[1].length, html = inline(m[2]);
      const id = uniq(ctx.ids, m[3] || slugify(m[2]));
      if (lv <= 3) ctx.toc.push({lv, id, html: html.replace(/<[^>]+>/g, '')});
      out.push(`<h${lv} id="${id}">${html}<a class="hl" href="#${id}" aria-label="Link to this section">#</a></h${lv}>`);
      i++;
      continue;
    }
    m = line.match(/^!!!\s+(\w+)(?:\s+"([^"]*)")?\s*$/);
    if (m) {
      const type = ADI[m[1]] ? m[1] : 'note';
      const title = m[2] != null ? m[2] : m[1][0].toUpperCase() + m[1].slice(1);
      const buf = [];
      i++;
      while (i < L.length && (blank(L[i]) || /^ {4}/.test(L[i]))) { buf.push(L[i].slice(4)); i++; }
      while (buf.length && blank(buf[buf.length - 1])) buf.pop();
      out.push(`<div class="ad ad-${type}"><p class="ad-t">${ADI[type]}${inline(title)}</p>${renderMd(buf.join('\n'), ctx)}</div>`);
      continue;
    }
    if (/^-{3,}\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
    if (/^\s*\|/.test(line) && i + 1 < L.length && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])) {
      const head = cells(line);
      const al = cells(L[i + 1]).map((c) => (/^:-+:$/.test(c) ? 'c' : /-:$/.test(c) ? 'r' : ''));
      i += 2;
      const rows = [];
      while (i < L.length && /^\s*\|/.test(L[i])) { rows.push(cells(L[i])); i++; }
      const at = (j) => (al[j] ? ` class="${al[j]}"` : '');
      out.push(`<div class="tw"><table><thead><tr>${head.map((c, j) => `<th${at(j)}>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${head.map((_, j) => `<td${at(j)}>${inline(r[j] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < L.length && /^>\s?/.test(L[i])) { buf.push(L[i].replace(/^>\s?/, '')); i++; }
      out.push(`<blockquote>${renderMd(buf.join('\n'), ctx)}</blockquote>`);
      continue;
    }
    if (LI.test(line)) {
      const [html, ni] = list(L, i, ctx);
      out.push(html);
      i = ni;
      continue;
    }
    if (RAW.test(line)) {
      const buf = [];
      while (i < L.length && !blank(L[i])) { buf.push(L[i]); i++; }
      out.push(buf.join('\n'));
      continue;
    }
    const buf = [];
    while (i < L.length && !blank(L[i]) && (buf.length === 0 || !isBlockStart(L[i]))) { buf.push(L[i].trim()); i++; }
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return out.join('\n');
}

function list(L, i, ctx) {
  const m0 = L[i].match(LI);
  const ind = m0[1].length, ord = /\d/.test(m0[2]), start = ord ? parseInt(m0[2], 10) : 1;
  let items = '';
  while (i < L.length) {
    const m = L[i].match(LI);
    if (!m || m[1].length !== ind || /\d/.test(m[2]) !== ord) break;
    const cut = m[0].length - m[3].length;
    const body = [m[3]];
    i++;
    while (i < L.length) {
      const l = L[i];
      if (blank(l)) {
        let j = i + 1;
        while (j < L.length && blank(L[j])) j++;
        if (j < L.length && indentOf(L[j]) > ind) { while (i < j) { body.push(''); i++; } continue; }
        break;
      }
      const li = indentOf(l);
      if (li > ind) { body.push(l.slice(Math.min(cut, li))); i++; continue; }
      if (isBlockStart(l)) break;
      body.push(l.trim());
      i++;
    }
    items += `<li>${renderMd(body.join('\n'), ctx).replace(/^<p>([\s\S]*?)<\/p>(?=\n|$)/, '$1')}</li>`;
  }
  const tag = ord ? 'ol' : 'ul';
  return [`<${tag}${ord && start !== 1 ? ` start="${start}"` : ''}>${items}</${tag}>`, i];
}

function inline(s) {
  const hold = [];
  const put = (h) => `\u0001${hold.push(h) - 1}\u0002`;
  s = s.replace(/`([^`]+)`/g, (_, c) => put(`<code>${esc(c)}</code>`));
  s = s.replace(/<(kbd|sub|sup)>/g, (_, t) => put(`<${t}>`)).replace(/<\/(kbd|sub|sup)>/g, (_, t) => put(`</${t}>`));
  s = s.replace(/<span class="([\w -]+)">/g, (_, c) => put(`<span class="${c}">`)).replace(/<\/span>/g, () => put('</span>'));
  s = s.replace(/<br\s*\/?>/g, () => put('<br>'));
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => put(`<a href="${h}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>`) + t + put('</a>'));
  s = s.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])_([^_\s][^_]*?)_(?=$|[\s).,;:!?])/g, '$1<em>$2</em>');
  const back = (x) => x.replace(/\u0001(\d+)\u0002/g, (_, n) => back(hold[+n]));
  return back(s);
}

// ---------- code ----------
const PYK = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const CK = new Set('const void int float double char unsigned signed long short struct extern static return if else for while typedef bool true false uint8_t uint16_t uint32_t int32_t int64_t size_t __global__ __device__ __shared__ half'.split(' '));
const word = (set) => (m, code, pos) => {
  const w = m[0];
  if (set.has(w)) return 'k';
  if (code[pos + w.length] === '(') return 'f';
  if (/^[A-Z]/.test(w) && /[a-z]/.test(w)) return 't';
  return '';
};
const RULES = {
  python: [
    [/#[^\n]*/y, 'c'],
    [/[rRbBfFuU]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y, 's'],
    [/@[\w.]+/y, 'd'],
    [/\b(?:0x[\da-fA-F]+|\d[\d_]*(?:\.\d*)?(?:[eE][+-]?\d+)?)\b/y, 'n'],
    [/[A-Za-z_]\w*/y, word(PYK)],
  ],
  bash: [
    [/(?<![^\s])#[^\n]*/y, 'c'],
    [/"(?:\\.|[^"\\])*"|'[^']*'/y, 's'],
    [/\$\{?\w+\}?/y, 'v'],
    [/(?<=^|\n)[ \t]*[A-Z_][A-Z0-9_]*(?==)/y, 'v'],
    [/(?<=^|\n)[ \t]*[A-Za-z_.][\w.\/-]*/y, 'f'],
    [/(?<![^\s])--?[\w-]+/y, 'a'],
    [/(?<![\w.-])\d+(?:\.\d+)*(?![\w.])/y, 'n'],
    [/[A-Za-z_][\w.\/-]*/y, ''],
  ],
  c: [
    [/\/\/[^\n]*|\/\*[\s\S]*?\*\//y, 'c'],
    [/"(?:\\.|[^"\\\n])*"/y, 's'],
    [/#\s*\w+/y, 'd'],
    [/\b(?:0x[\da-fA-F]+|\d+(?:\.\d*)?[fFuUlL]*)\b/y, 'n'],
    [/[A-Za-z_]\w*/y, word(CK)],
  ],
  json: [
    [/"(?:\\.|[^"\\])*"(?=\s*:)/y, 'a'],
    [/"(?:\\.|[^"\\])*"/y, 's'],
    [/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y, 'n'],
    [/\b(?:true|false|null)\b/y, 'k'],
  ],
  toml: [
    [/#[^\n]*/y, 'c'],
    [/\[[^\]\n]*\]/y, 'k'],
    [/"(?:\\.|[^"\\])*"/y, 's'],
    [/(?<=^|\n)[\w.-]+(?=\s*=)/y, 'a'],
    [/\b\d+(?:\.\d+)*\b/y, 'n'],
  ],
};
const ALIAS = {py: 'python', sh: 'bash', shell: 'bash', console: 'bash', cpp: 'c', cuda: 'c', h: 'c'};
function hl(code, lang) {
  const rules = RULES[ALIAS[lang] || lang];
  if (!rules) return esc(code);
  let out = '', plain = '', pos = 0;
  outer: while (pos < code.length) {
    for (const [re, cls] of rules) {
      re.lastIndex = pos;
      const m = re.exec(code);
      if (m && m[0].length) {
        const c = typeof cls === 'function' ? cls(m, code, pos) : cls;
        if (plain) { out += esc(plain); plain = ''; }
        out += c ? `<span class="t-${c}">${esc(m[0])}</span>` : esc(m[0]);
        pos += m[0].length;
        continue outer;
      }
    }
    plain += code[pos++];
  }
  return out + esc(plain);
}
const LANG = {python: 'Python', py: 'Python', bash: 'Shell', sh: 'Shell', c: 'C', json: 'JSON', toml: 'TOML', text: ''};
const codeBlock = (code, lang, title) => `<div class="cb">${title ? `<div class="cb-t">${esc(title)}</div>` : ''}<div class="cb-b"><span>${esc(LANG[lang] ?? lang)}</span><button type="button" data-copy>Copy</button></div><pre><code>${hl(code, lang)}</code></pre></div>`;

async function copyText(t) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(t); return true; }
  } catch (e) { /* fall through */ }
  const ta = document.createElement('textarea');
  ta.value = t;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:-1000px;left:0;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

// ---------- search ----------
const plain = (s) => s.replace(/<[^>]+>/g, ' ').replace(/^!!!\s+\w+\s*/, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]|\{#[\w-]+\}/g, '')
  .replace(/^\s*(?:[-*]|\d+\.)\s+/, '').replace(/\|/g, ' ').replace(/:?-{3,}:?/g, ' ').replace(/^>\s?/, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
function buildIndex(pages) {
  const idx = [];
  for (const p of pages.values()) {
    const ids = new Set(RESERVED);
    let cur = {page: p.id, pt: p.t, id: '', h: p.t, text: []};
    const push = () => idx.push({...cur, text: cur.text.join(' ').replace(/\s+/g, ' ').trim()});
    let code = false;
    for (const l of p.md.split('\n')) {
      if (/^\s*```/.test(l)) { code = !code; continue; }
      const m = !code && l.match(H);
      if (m) { push(); cur = {page: p.id, pt: p.t, id: uniq(ids, m[3] || slugify(m[2])), h: plain(m[2]), text: []}; continue; }
      cur.text.push(code ? l : plain(l));
    }
    push();
  }
  return idx;
}
const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const markTerms = (s, terms) => s.split(new RegExp(`(${terms.map(reEsc).join('|')})`, 'gi')).map((x, k) => (k % 2 ? `<mark>${esc(x)}</mark>` : esc(x))).join('');
function snippet(text, terms) {
  const lc = text.toLowerCase();
  let at = -1;
  for (const t of terms) { const k = lc.indexOf(t); if (k >= 0 && (at < 0 || k < at)) at = k; }
  if (at < 0) return esc(text.slice(0, 150)) + (text.length > 150 ? '…' : '');
  const a = Math.max(0, at - 60), b = Math.min(text.length, at + 110);
  return markTerms((a > 0 ? '…' : '') + text.slice(a, b) + (b < text.length ? '…' : ''), terms);
}
function search(terms) {
  const hits = [];
  for (const e of INDEX) {
    const h = e.h.toLowerCase(), pt = e.pt.toLowerCase(), tx = e.text.toLowerCase();
    let score = e.id ? 0 : 2, ok = true;
    for (const t of terms) {
      const a = h.includes(t), b = pt.includes(t), c = tx.includes(t);
      if (!a && !b && !c) { ok = false; break; }
      score += (a ? 10 : 0) + (b ? 6 : 0) + (c ? 1 + Math.min(8, tx.split(t).length - 1) * 0.25 : 0);
    }
    if (ok) hits.push({e, score});
  }
  return hits.sort((x, y) => y.score - x.score).slice(0, 10);
}

// ---------- page ----------
let PAGES = new Map(), INDEX = [], shown = null;
const root = $('#docs');
const pageOf = (u) => new URLSearchParams(u.search).get('p') || 'index';

function shell() {
  const nav = TABS.map((t) => `<div class="dn-tab" data-tab="${t.id}"><p class="dn-tt">${t.t}</p>${t.groups.map((g) => `${g.t ? `<h4>${g.t}</h4>` : ''}${g.p.filter((id) => PAGES.has(id)).map((id) => `<a href="${href(id)}" data-p="${id}">${esc(PAGES.get(id).nav)}</a>`).join('')}`).join('')}</div>`).join('');
  root.innerHTML = `<header class="dh">
    <button class="dh-ib dh-menu" type="button" aria-label="Pages">${I.menu}</button>
    <a class="dh-logo" href="./">${MARK}<span>Spatial<b>RT</b><em>Docs</em></span></a>
    <span class="dh-ver">v${VERSION}</span>
    <div class="dh-search">${I.search}<input type="text" enterkeyhint="search" placeholder="Search" aria-label="Search the docs" autocomplete="off" spellcheck="false"><kbd>/</kbd><div class="dh-res"></div></div>
    <nav class="dh-links"><a href="../">Project site</a><a href="../blog/">Blog</a><a href="https://discord.gg/b6hfTtGtDU" target="_blank" rel="noopener">Discord</a><a href="?p=help">WeChat / 社区</a><a href="https://arxiv.org/abs/2612.14607" target="_blank" rel="noopener">Paper</a><a href="https://github.com/xkqin/SpatialRT" target="_blank" rel="noopener">Code</a></nav>
    <button class="dh-ib dh-theme" type="button" aria-label="Light or dark">${I.sun}${I.moon}</button>
  </header>
  <nav class="dt">${TABS.map((t) => `<a href="${href(t.groups[0].p[0])}" data-tab="${t.id}">${t.t}</a>`).join('')}</nav>
  <div class="dl"><nav class="dn">${nav}</nav><main class="dc"></main><aside class="dtoc"></aside></div>
  <div class="scrim"></div>`;
}

function prevNext(id) {
  const k = ORDER.indexOf(id);
  if (k < 0) return '';
  const one = (x, cls, lab) => (x && PAGES.has(x) ? `<a class="${cls}" href="${href(x)}"><small>${lab}</small><b>${esc(PAGES.get(x).nav)}</b></a>` : '');
  return `<nav class="dpn">${one(ORDER[k - 1], 'pv', 'Previous')}${one(ORDER[k + 1], 'nx', 'Next')}</nav>`;
}
const FOOT = `<footer class="dfoot"><span>SpatialRT docs for version ${VERSION}. Every measurement on these pages comes from the SpatialRT paper.</span><span><a href="https://discord.gg/b6hfTtGtDU" target="_blank" rel="noopener">Discord</a><a href="?p=help">WeChat · 微信群</a><a href="../blog/">Blog</a><a href="../">Project site</a></span></footer>`;

function render(id) {
  shown = id;
  const p = PAGES.get(id), tab = TAB_OF[id];
  document.body.classList.toggle('home', !!tab && tab.id === 'home');
  $$('.dt a').forEach((a) => a.classList.toggle('on', !!tab && a.dataset.tab === tab.id));
  $$('.dn-tab').forEach((d) => d.classList.toggle('cur', d.dataset.tab === (tab ? tab.id : 'home')));
  $$('.dn a').forEach((a) => a.classList.toggle('on', a.dataset.p === id));
  const main = $('.dc'), toc = $('.dtoc');
  if (!p) {
    main.innerHTML = `<article class="md"><p class="eye">404</p><h1>Page not found</h1><p>There is no page called <code>${esc(id)}</code>. Try the search box, or start from the <a href="./">docs home</a>.</p></article>${FOOT}`;
    toc.innerHTML = '';
    document.title = 'Page not found - SpatialRT Docs';
    return;
  }
  const ctx = {ids: new Set(RESERVED), toc: []};
  const body = renderMd(p.md, ctx).replace(/<span class="mark-slot"><\/span>/g, MARK);
  const pair = PAIRS[id];
  const langBar = pair ? `<div class="lang-bar"><span>Language / 语言</span><a href="${href(pair.en)}" class="${id === pair.en ? 'on' : ''}">English</a><a href="${href(pair.zh)}" class="${id === pair.zh ? 'on' : ''}">简体中文</a></div>` : '';
  const head = /^<div class="hero"/.test(p.md) ? '' : `<p class="eye">${esc(tab ? tab.t : 'SpatialRT')}</p><h1>${inline(p.t)}</h1>${langBar}`;
  main.innerHTML = `<article class="md">${head}${body}</article>${prevNext(id)}${FOOT}`;
  toc.innerHTML = ctx.toc.length ? `<p>On this page</p>${ctx.toc.map((h) => `<a class="l${h.lv}" href="#${h.id}">${h.html}</a>`).join('')}` : '';
  document.title = `${p.t} - SpatialRT Docs`;
  spy();
}

function scrollToHash(hash) {
  const el = hash && hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (el) el.scrollIntoView();
  else window.scrollTo(0, 0);
  spy();
}

let raf = 0;
function spy() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    const links = $$('.dtoc a');
    if (!links.length) return;
    let cur = links[0];
    for (const a of links) {
      const el = document.getElementById(a.getAttribute('href').slice(1));
      if (el && el.getBoundingClientRect().top <= 150) cur = a;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && window.scrollY > 0) cur = links[links.length - 1];
    links.forEach((a) => a.classList.toggle('on', a === cur));
  });
}

function wire() {
  const inp = $('.dh-search input'), res = $('.dh-res');
  const closeNav = () => document.body.classList.remove('nav-open');
  const closeRes = () => res.classList.remove('on');
  let sel = -1;

  document.addEventListener('click', async (ev) => {
    const cp = ev.target.closest('[data-copy]');
    if (cp) {
      const ok = await copyText(cp.closest('.cb').querySelector('code').textContent);
      cp.textContent = ok ? 'Copied' : 'Select and copy';
      cp.classList.toggle('ok', ok);
      setTimeout(() => { cp.textContent = 'Copy'; cp.classList.remove('ok'); }, 1600);
      return;
    }
    if (!ev.target.closest('.dh-search')) closeRes();
    const a = ev.target.closest('a[href]');
    if (!a || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || a.target) return;
    const u = new URL(a.getAttribute('href'), location.href);
    if (u.origin !== location.origin || u.pathname !== location.pathname) return;
    ev.preventDefault();
    if (a.closest('.dh-res')) { closeRes(); inp.blur(); }
    if (u.href !== location.href) history.pushState(null, '', u.href);
    const id = pageOf(u);
    if (id !== shown) render(id);
    scrollToHash(u.hash);
    closeNav();
  });
  window.addEventListener('popstate', () => {
    const id = pageOf(location);
    if (id !== shown) render(id);
    scrollToHash(location.hash);
  });
  window.addEventListener('scroll', spy, {passive: true});
  window.addEventListener('resize', spy, {passive: true});

  const show = () => {
    const q = inp.value.trim();
    if (!q) { closeRes(); res.innerHTML = ''; return; }
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = search(terms);
    sel = hits.length ? 0 : -1;
    res.innerHTML = hits.length
      ? hits.map((x, k) => `<a href="${href(x.e.page)}${x.e.id ? `#${x.e.id}` : ''}"${k === sel ? ' class="on"' : ''}><small>${esc(x.e.pt)}</small><b>${markTerms(x.e.h, terms)}</b>${x.e.text ? `<p>${snippet(x.e.text, terms)}</p>` : ''}</a>`).join('')
      : `<p class="none">Nothing found for “${esc(q)}”.</p>`;
    res.classList.add('on');
  };
  inp.addEventListener('input', show);
  inp.addEventListener('focus', () => { if (inp.value.trim()) show(); });
  inp.addEventListener('keydown', (e) => {
    const links = $$('a', res);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!links.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links.forEach((a, k) => a.classList.toggle('on', k === sel));
      links[sel].scrollIntoView({block: 'nearest'});
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (links[sel]) links[sel].click();
    } else if (e.key === 'Escape') {
      inp.value = '';
      closeRes();
      inp.blur();
    }
  });
  document.addEventListener('keydown', (e) => {
    const typing = /^(input|textarea|select)$/i.test(document.activeElement.tagName);
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); inp.focus(); inp.select(); }
    else if (e.key === 'Escape') closeNav();
  });

  $('.dh-menu').addEventListener('click', () => {
    if (document.body.classList.toggle('nav-open')) {
      const dn = $('.dn'), on = $('.dn a.on');
      if (on && on.offsetParent === dn) dn.scrollTop = Math.max(0, on.offsetTop - dn.clientHeight / 2);
    }
  });
  $('.scrim').addEventListener('click', closeNav);
  $('.dh-theme').addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('srt-docs-theme', t); } catch (e) { /* private mode */ }
  });
}

history.scrollRestoration = 'manual';
root.innerHTML = '<p class="dload">Loading the docs</p>';
fetch(`pages.md?v=${V}`)
  .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
  .then((src) => {
    PAGES = parsePages(src.replace(/\r\n?/g, '\n'));
    INDEX = buildIndex(PAGES);
    shell();
    wire();
    render(pageOf(location));
    requestAnimationFrame(() => scrollToHash(location.hash));
  })
  .catch((e) => { root.innerHTML = `<p class="dload">The docs did not load (${esc(e.message)}). Reload the page to try again.</p>`; });
