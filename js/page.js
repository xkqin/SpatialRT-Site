// SpatialRT site: builds one page for a concept and a colourway.
//   index.html  the site itself: the chosen concept and colourway are fixed on its <html> element (data-c, data-k, data-final)
//   page.html   the bid wall's pages: concept and colourway come from the query (?c= and ?k=), with the colourway picker
import {T, M, FILM, CONCEPTS, LINKS} from './data.js?v=17';
import * as fx from './fx.js';
import {player} from './player.js';
const {$, $$, el, fmt, LITE, QS, clamp, ease} = fx;
fx.light(M.light);

const DS = document.documentElement.dataset, FINAL = 'final' in DS && !QS.has('c');
const C = CONCEPTS.find((c) => c.id === (QS.get('c') || DS.c)) || CONCEPTS[0];
let K = (C.ks.find((x) => x[0] === (QS.get('k') || DS.k)) || C.ks[0])[0];
const B = document.body;
B.dataset.c = C.id; B.dataset.k = K;
if (LITE) document.documentElement.classList.add('lite');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const MARK = '<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2.5 27.7 9.25v13.5L16 29.5 4.3 22.75V9.25z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 16v13.5M16 16 4.3 9.25M16 16l11.7-6.75" stroke="currentColor" stroke-width="1.2" opacity=".55"/><path class="mk" d="M16 16l5.85-3.375v6.75L16 22.75zM21.85 12.625 27.7 9.25V16l-5.85 3.375z"/></svg>';
// what a stack is made of: the world, the physics, the card. Drawn in the line weight of the mark.
const ICO = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  env: ICO('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'),
  phys: ICO('<circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9.4" ry="3.9"/><ellipse cx="12" cy="12" rx="9.4" ry="3.9" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.4" ry="3.9" transform="rotate(120 12 12)"/>'),
  gpu: ICO('<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.6" y="9.6" width="4.8" height="4.8" rx="1"/><path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3"/>'),
  // the help block: who answers, and where to ask
  chat: ICO('<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>'),
  people: ICO('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M15.5 5.2a3.2 3.2 0 0 1 0 5.6M17.5 14.4c2 .8 3.5 2.9 3.5 5.6"/>'),
  docs: ICO('<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/>'),
  forum: ICO('<path d="M3 4.5h12v8.5H8l-5 4z"/><path d="M15 8.5h6v8.5l-4-3h-6v-1"/>'),
  issue: ICO('<path d="M8 10a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0z"/><path d="M12 10v8M4 13h4M16 13h4M5 7.5l3 2M19 7.5l-3 2M5 19l3-2M19 19l-3-2M10 6.5 9 4.5M14 6.5l1-2"/>'),
  discord: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.02.06.03.09.02 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12z"/></svg>',
  wechat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8.7 4C4.45 4 1 6.89 1 10.45c0 1.95 1.04 3.7 2.68 4.88l-.68 2.12 2.41-1.22c1.03.31 2.14.48 3.29.48.27 0 .54-.01.8-.03-.18-.57-.28-1.17-.28-1.8 0-3.36 3.19-6.08 7.13-6.08.22 0 .44.01.66.03C16.29 6.08 12.83 4 8.7 4zm-2.6 3.9a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1zm5.2 0a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1zm5.05 2.35c-3.45 0-6.25 2.35-6.25 5.25s2.8 5.25 6.25 5.25c.92 0 1.8-.17 2.6-.47l2.03 1.02-.57-1.78c1.36-.99 2.19-2.43 2.19-4.02 0-2.9-2.8-5.25-6.25-5.25zm-2.15 3.2a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zm4.3 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z"/></svg>',
  arrow: ICO('<path d="M5 12h14M13 6l6 6-6 6"/>'),
};

let no = 0;
const head = (s, tag = 'h2') => `<header class="sh" data-rv><p class="eye"><b>${String(++no).padStart(2, '0')}</b><span>${s.eye}</span></p><${tag}>${s.h}</${tag}><p class="lead">${s.lead}</p></header>`;
const facts = (list, cls = '') => `<ul class="facts ${cls}" data-rv>${list.map((f) => `<li><b>${f.n}</b><span>${f.l}</span></li>`).join('')}</ul>`;
const sec = (id, inner, cls = '') => el(`<section class="sec s-${id} ${cls}" id="${id}"><div class="wrap" data-id="${id}">${inner}</div></section>`);
function segs(root, fn) { $$('button', root).forEach((b) => b.addEventListener('click', () => { $$('button', root).forEach((x) => x.classList.toggle('on', x === b)); fn(b.dataset.d, b); })); }
const stats = () => `<ul class="hstats">${T.stats.map((s) => `<li><p><b data-v="${fmt(s.n, s.d || 0)}"></b><small>${s.u}</small></p><span>${s.l}</span></li>`).join('')}</ul>`;
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
// the paper, its Hugging Face page and the code, as icons in the bar at the top: a page with lines, a hugging face, and GitHub's mark
const DOC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M5.5 2H14l6 6v12.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20.5v-17A1.5 1.5 0 0 1 5.5 2zM7.5 10.8h9v1.7h-9zM7.5 14.4h9v1.7h-9zM7.5 18h5.5v1.7H7.5z"/></svg>';
// a face with eyes and an open smile, two hands holding its cheeks; the mask cuts the features and a thin gap round each hand
const HF_HANDS = '<rect x="1.8" y="15.6" width="6.2" height="4.6" rx="2.3" transform="rotate(-32 4.9 17.9)"/><rect x="16" y="15.6" width="6.2" height="4.6" rx="2.3" transform="rotate(32 19.1 17.9)"/>';
const HF = `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="hf-cut"><rect width="24" height="24" fill="#fff"/><ellipse cx="8.7" cy="8.6" rx="1.2" ry="1.45"/><ellipse cx="15.3" cy="8.6" rx="1.2" ry="1.45"/><path d="M7.3 11.7c.9 2.9 2.7 4.4 4.7 4.4s3.8-1.5 4.7-4.4z"/><g stroke="#000" stroke-width="2.2">${HF_HANDS}</g></mask></defs><circle cx="12" cy="10.8" r="8.8" fill="currentColor" mask="url(#hf-cut)"/><g fill="currentColor">${HF_HANDS}</g></svg>`;
const GH = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';
// links that leave the site open in a new tab
const out = (href, inner, cls = 'btn ghost', label = '') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener"${label ? ` title="${label}" aria-label="${label}"` : ''}>${inner}</a>`;
const cta = () => `<div class="cta"><a class="btn pri" href="#film">${PLAY}Watch the film</a>${out(LINKS.paper, 'Paper')}${out(LINKS.code, 'Code')}<a class="btn ghost" href="docs/">Docs</a>${out(LINKS.discord, `${ICON.discord}Discord`)}<a class="btn ghost" href="#help">${ICON.wechat}WeChat · 微信群</a></div>`;

// ------------------------------------------------------------------------------------------------ sections
const S = {
  updates() {
    const u = T.updates;
    const lnk = (l) => `<a class="up-a" href="${l.href}"${/^https?:/.test(l.href) ? ' target="_blank" rel="noopener"' : ''}>${l.t} &rarr;</a>`;
    return sec('updates', `${head(u)}
      <ul class="up-list" data-rv>${u.items.map((it) => `<li class="up-card${it.hi ? ' hi' : ''}">
        <p class="up-tag">${it.tag}</p>
        <h3>${it.title}</h3>
        ${it.titleZh ? `<p class="up-zh-t">${it.titleZh}</p>` : ''}
        <p class="up-b">${it.body}</p>
        ${it.bodyZh ? `<p class="up-b zh">${it.bodyZh}</p>` : ''}
        <div class="up-links">${it.links.map(lnk).join('')}</div>
      </li>`).join('')}</ul>`);
  },

  bottleneck() {
    const b = T.bottleneck;
    return sec('bottleneck', `${head(b)}
      <div class="clock" data-rv><div class="clock-bar"><i><span>rendering and IPC</span><b>over 95 %</b></i><u><span>everything else</span></u></div><p><span>where the wall-clock of embodied RL goes</span><span class="rest">everything else: under 5 %</span></p></div>
      <div class="cards3">${b.cards.map((c) => `<article class="card ${c.win ? 'win' : 'lose'}" data-rv><p class="big"><b>${c.n}</b><small>${c.u}</small></p><p>${c.l}</p></article>`).join('')}</div>`);
  },

  capsule() {
    const c = T.capsule, cross = [[4, 2, 1], [3, 1, 2], [0, 2, 2], [2, 3, 2], [1, 4, 2], [5, 2, 3]];
    const s = sec('capsule', `${head(c)}
      <div class="split">
        <div class="pano" data-rv data-face="0"><canvas></canvas>
          <div class="hud tl"><span>one probe of a capsule</span><span>six faces, colour + radial depth</span></div>
          <div class="cross">${cross.map(([f, x, y]) => `<i data-f="${f}" style="grid-area:${y}/${x};background-image:url(${M.face('rgb', f)})"><u style="background-image:url(${M.face('dep', f)})"></u></i>`).join('')}</div>
          <div class="seg pano-seg"><button class="on" data-d="0">sRGB</button><button data-d="1">Radial depth</button></div>
          <p class="hint"><svg viewBox="0 0 24 24"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${c.hint}</p>
        </div>
        ${facts(c.facts, 'col')}
      </div>
      <div class="c64" data-rv>
        <figure class="c64-f"><div class="c64-v"><div class="c64-g">${Array.from({length: 64}, (_, i) => `<i style="--d:${(i >> 3) + (i & 7)}"></i>`).join('')}</div></div><figcaption><span>${c.one.tag[0]}</span><span>${c.one.tag[1]}</span></figcaption></figure>
        <div class="c64-t"><h3>${c.one.h}</h3><p>${c.one.lead}</p></div>
      </div>`);
    const st = fx.pano($('.pano', s), M.face);
    segs($('.pano-seg', s), (d) => { st.dt = +d; $('.pano', s).classList.toggle('dep', d === '1'); });
    fx.panel($('.c64-v', s), M.one64.src, M.one64.poster);
    return s;
  },

  // three lists side by side: environments, physics engines, GPUs. Each has a readout of what the paper says about the chosen row.
  compat() {
    const c = T.compat, chip = (k) => `<em class="st ${k}">${c.st[k]}</em>`;
    const s = sec('compat', `${head(c)}
      <div class="cpx" data-rv>
        <p class="cp-key">${c.key.map(([k, d]) => `<span>${chip(k)}${d}</span>`).join('')}</p>
        <div class="cp-grid">${c.cols.map((col) => `<article class="cp cp-${col.id}">
          <header class="cp-h">${ICON[col.id]}<h3>${col.t}</h3><p>${col.sub}</p></header>
          <div class="cp-out">${col.rows.map((r) => `<div class="cp-e"><span><b>${r.t || r.n}</b>${chip(r.s)}</span><p class="cp-big"><b>${r.big}</b><small>${r.u}</small></p><p>${r.e}</p></div>`).join('')}<i class="cp-bar"></i></div>
          <ul class="cp-rows">${col.rows.map((r) => `<li class="${r.add ? 'add' : r.tags ? 'wide' : ''}"><button data-s="${r.s}" aria-pressed="false"><i></i><b>${r.n}</b>${r.tags ? `<span class="tags">${r.tags.map((t) => `<u>${t}</u>`).join('')}</span>` : `<span>${r.d}</span>`}${chip(r.s)}</button></li>`).join('')}</ul>
        </article>`).join('')}</div>
      </div>`);
    const ps = $$('.cp', s).map((p, k) => picker(p, c.cols[k].rows));
    // one clock for the three lists: on every beat the next list in turn moves on, so no two of them ever change at the same moment
    if (!LITE) { let k = 0, id = 0; fx.watch($('.cp-grid', s), () => { id = setInterval(() => ps[k++ % ps.length].turn(), BEAT); }, () => { clearInterval(id); ps.forEach((x) => x.rest()); }); }
    return s;
  },

  // the invitation that goes with the lists, and what each kind of addition has to provide
  join() {
    const c = T.join;
    return sec('join', `${head(c)}
      <ul class="jn" data-rv>${c.rows.map(([k, n, d]) => `<li>${ICON[k]}<b>${n}</b><span>${d}</span></li>`).join('')}</ul>
      <div class="flow-pipe" data-rv><span>${c.pipe[0]}</span><i></i><b>${c.pipe[1]}</b><i></i><b>${c.pipe[2]}</b><i></i><span>${c.pipe[3]}</span></div>
      <p class="jn-foot" data-rv><span>${c.foot}</span>${out(LINKS.contribute, c.btn)}</p>`);
  },

  // where to ask & join the community (Discord + WeChat QR + Docs + Issues)
  help() {
    const c = T.help;
    const card = (l) => {
      const ext = /^https?:|\.png(\?|$)/.test(l.href || '');
      const inner = `<i class="hp-i">${ICON[l.ico]}</i><span class="hp-t"><b>${l.t}</b><span>${l.d}</span></span>${l.href ? ICON.arrow : '<em>soon</em>'}`;
      return `<li>${l.href ? `<a class="hp-c" href="${l.href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>` : `<span class="hp-c off">${inner}</span>`}</li>`;
    };
    const qrBox = c.qr ? `<div class="hp-qr"><a class="hp-qr-img" href="${c.qr.src}" target="_blank" rel="noopener" title="${c.qr.t}"><img src="${c.qr.src}" alt="${c.qr.t}" loading="lazy"></a><div class="hp-qr-t"><b>${c.qr.t}</b><span>${c.qr.d}</span><small>${c.qr.sub}</small></div></div>` : '';
    return sec('help', `<div class="hp" data-rv>
      <div class="hp-l">
        <p class="hp-pill"><i></i>${c.pill}</p>
        <h2>${c.h}<span>${c.h2}</span></h2>
        <p class="lead">${c.lead}</p>
        <ul class="hp-f">${c.feats.map(([k, t]) => `<li>${ICON[k]}<span>${t}</span></li>`).join('')}</ul>
        ${qrBox}
      </div>
      <div class="hp-r"><ul>${c.links.map(card).join('')}</ul><p class="hp-n">${c.note}</p></div>
    </div>`);
  },

  operator() {
    const c = T.operator;
    const s = sec('operator', `${head(c)}
      <div class="split op">
        <div class="pipe" data-rv>
          <div class="io"><b>${c.io[0]}</b><span>${c.io[1]}</span></div>
          <ol class="kern">${c.kernels.map(([n, d], i) => `<li><em>${i + 1}</em><code>${n}</code><p>${d}</p></li>`).join('')}</ol>
          <div class="io out"><b>${c.io[2]}</b><span>${c.io[3]}</span></div>
        </div>
        <figure class="rast" data-rv><canvas></canvas><figcaption><span>tile <b class="rt-n">0</b> of <b class="rt-m">0</b></span><span>engine off, 16 x 16 px tiles</span></figcaption></figure>
      </div>
      <div class="ly" data-rv><h3 class="ly-h">${c.layersH}</h3>
        <div class="ly-g">${c.layers.map(([t, d], i) => `<figure class="ly-c${i === 3 ? ' out' : ''}"><div class="ly-v"><canvas></canvas>${i ? `<i class="ly-op">${['+', '&rarr;', '='][i - 1]}</i>` : ''}</div><figcaption><b>${t}</b><span>${d}</span></figcaption></figure>`).join('')}</div>
      </div>
      ${facts(c.facts)}`);
    rasterIn($('.rast', s), s);
    fx.layers($('.ly', s), $$('.ly-c canvas', s), M.layers, M.pairs.air);
    return s;
  },

  proof() {
    const c = T.proof, b = T.blind;
    const s = sec('proof', `${head(c)}
      <div class="proofx" data-rv>
        <div class="cmp"><canvas></canvas>
          <div class="cmp-tag l"><b>${c.on[0]}</b><span>${c.on[1]}</span></div>
          <div class="cmp-tag r"><b>${c.off[0]}</b><span>${c.off[1]}</span></div>
          <div class="cmp-knob"><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
          <div class="cmp-live"><i></i><b>${c.live[0]}</b><span>${c.live[1]}</span></div>
          <div class="cmp-load"><i></i><span>${c.loading}</span></div>
        </div>
        <div class="cmp-side">
          <button class="kill" aria-pressed="false"><i></i><span>Unreal Engine 5.8.2</span><b>${c.sw[0]}</b></button>
          <div class="seg" data-r="pair">${Object.entries(M.pairs).map(([id, p], i) => `<button class="${i ? '' : 'on'}" data-d="${id}">${p.name}</button>`).join('')}</div>
          <div class="seg" data-r="view"><button class="on" data-d="0">Colour</button><button data-d="1">Metric depth</button></div>
          <p class="foot pair-note">${M.pairs.air.note}</p>
          <ul class="facts col">${c.facts.map((f) => `<li><b>${f.n}</b><span>${f.l}</span></li>`).join('')}</ul>
          <p class="foot">${c.foot}</p>
        </div>
      </div>
      <div class="blind" data-rv>
        <div class="bl-h"><h3>${b.h}</h3><p>${b.lead}</p><p class="bl-msg">${b.ask}</p><p class="bl-score"></p><button class="btn ghost bl-next" hidden>Next view</button></div>
        <div class="bl-pair"><button data-s="0"><i></i><em></em></button><button data-s="1"><i></i><em></em></button></div>
      </div>`);
    const st = fx.compare($('.cmp', s), M.pairs.air, {warm: Object.values(M.pairs)}), kb = $('.kill', s), tr = $('.cmp-tag.r', s);
    // the switch only changes when it is pressed itself: choosing another pair or the depth view leaves the engine as it is.
    // Off, the picture goes on moving in colour over the whole frame (fx.compare); only the labels say that the engine is gone.
    kb.onclick = () => { st.kill(!st.killed); kb.setAttribute('aria-pressed', st.killed); $('b', kb).textContent = st.killed ? c.sw[1] : c.sw[0]; };
    segs($('[data-r=pair]', s), (d) => { st.setPair(M.pairs[d]); $('.pair-note', s).textContent = M.pairs[d].note; });
    segs($('[data-r=view]', s), (d) => { st.depth = d === '1'; const t = st.depth ? c.dep : c.off; tr.innerHTML = `<b>${t[0]}</b><span>${t[1]}</span>`; });
    blind($('.blind', s));
    return s;
  },

  wall(o = {}) {
    const c = T.wall;
    const s = sec('wall', `${o.pin ? '' : head(c)}
      <div class="wallx ${o.pin ? 'pin' : ''}" ${o.pin ? '' : 'data-rv'}>
        <canvas></canvas>
        <div class="wall-dim"></div>
        ${o.pin ? `<div class="wall-head">${o.hero || head(c)}</div>` : ''}
        <div class="hud tl">${c.hud.map((x) => `<span>${x}</span>`).join('')}</div>
        <div class="hud bl"><b class="fpsn">${fmt(M.wall.fps)}</b><span>FPS, ${c.fpsNote}</span><span class="posed">${fmt(M.wall.fpsPosed)} ${c.posedNote}</span></div>
        <div class="hud br"><span class="camn"></span></div>
        <div class="wall-cap"><b></b><span></span></div>
        <div class="wall-ui"><button class="btn pri dive">Dive in</button><input type="range" min="0" max="1000" value="0" aria-label="Zoom"><div class="seg"><button class="on" data-d="0">Colour</button><button data-d="1">Depth</button></div></div>
      </div>`, o.pin ? 'pinned' : '');
    const host = $('.wallx', s), cap = $('.wall-cap', s), camn = $('.camn', s), rng = $('input', s), dim = $('.wall-dim', s), wh = $('.wall-head', s), dive = $('.dive', s);
    let lastN = -1;
    const st = fx.wall(host, M.wall, {cover: !!o.pin, onZoom(z) {
      const cv = $('canvas', host), across = (px, cap) => Math.min(cap, 2 * Math.ceil(Math.max(0, px / z.s - 1.02) / 2) + 1), n = across(cv.width, 128) * across(cv.height, 64);
      const single = z.s > Math.min(cv.width, cv.height) * 0.62, key = single ? -1 : n;
      if (key !== lastN) { lastN = key; cap.firstChild.textContent = single ? 'camera 4,031' : fmt(n); const tight = cv.clientWidth < 520; cap.lastChild.textContent = single ? (tight ? 'row 31, column 63' : 'row 31, column 63 of the wall') : (n >= 8192 ? (tight ? 'cameras, one A800' : 'cameras on one A800, all rendering') : (tight ? 'of 8,192 in view' : 'of 8,192 cameras in view')); }
      const [hx, hy] = z.hov; camn.textContent = hx >= 0 && hx < 128 && hy >= 0 && hy < 64 ? `camera ${fmt(hy * 128 + hx)}` : '';
      if (!o.pin && document.activeElement !== rng) rng.value = Math.round(z.zt * 1000);
      if (!o.pin) { const lab = z.zt > 0.5 ? 'Pull back' : 'Dive in'; if (dive.textContent !== lab) dive.textContent = lab; }
    }});
    fx.liveNumber($('.fpsn', s), M.wall.fps, M.wall.fps - 2600, M.wall.fpsMax);
    rng.addEventListener('input', () => { st.auto = 0; st.zt = rng.value / 1000; });
    $('.dive', s).onclick = () => { st.auto = st.zt > 0.5 ? -1 : 1; };
    segs($('.seg', host), (d) => { st.dt = +d; });
    if (o.pin) fx.loop(s, () => {
      const p = fx.pinProgress(s);
      const a = o.hero ? 0.16 : 0.1;
      st.zt = ease((p - 0.5) / 0.46);
      st.dt = ease((p - a - 0.08) / 0.1) * (1 - ease((p - 0.4) / 0.08));
      const hd = 1 - ease((p - 0.02) / (a - 0.02));
      dim.style.opacity = (o.hero ? 0.92 : 0.7) * hd; if (wh) { wh.style.opacity = hd; wh.style.transform = `translateY(${-(1 - hd) * 60}px) scale(${1 - (1 - hd) * 0.04})`; wh.style.pointerEvents = hd < 0.3 ? 'none' : ''; }
      host.classList.toggle('live', hd < 0.25);
    });
    else if (o.auto && !LITE) st.auto = 1, setInterval(() => { if (st.auto === 0) st.auto = st.zt > 0.5 ? -1 : 1; }, 5200);
    return s;
  },

  speed() {
    const c = T.speed, lg = (v) => (Math.log10(v) - 1) / (Math.log10(2e6) - 1);
    return sec('speed', `${head(c)}
      <ol class="bars" data-rv>${c.bars.map((b) => `<li class="${b.k}" style="--w:${(lg(b.v) * 100).toFixed(1)}%"><span class="bl">${b.l}</span><i><u></u></i><b>${b.s || fmt(b.v, b.v % 1 ? 1 : 0)}<small> FPS</small></b>${b.tag ? `<em>${b.tag}</em>` : '<em></em>'}</li>`).join('')}</ol>
      <p class="axis" data-rv>frames per second, log scale</p>
      ${facts(c.facts)}`);
  },

  world() {
    const c = T.world;
    const s = sec('world', `${head(c)}
      <div class="wd" data-rv>
        <div class="wd-stage"><video muted playsinline preload="none"></video><div class="wd-live"><i></i>live UE 5.8.2 capture</div><div class="wd-cap"><b></b><span></span></div><div class="wd-prog"><i></i></div></div>
        <div class="wd-thumbs">${M.world.map((w, i) => `<button data-i="${i}" style="background-image:url(${w.poster})"><span>${w.t}</span></button>`).join('')}</div>
      </div>
      <ul class="facts count" data-rv>${c.facts.map((f) => `<li><b data-v="${typeof f.n === 'number' ? fmt(f.n) : f.n}"></b><span>${f.l}</span></li>`).join('')}</ul>
      <div class="wd-more" data-rv>
        <div><h3>Five kinds of robot</h3><ul class="list">${c.robots.map((r) => `<li>${r}</li>`).join('')}</ul></div>
        <div><h3>SpatialWorld-Bench v1.0</h3><ul class="tracks">${c.tracks.map(([n, v]) => `<li><span>${n}</span><i style="--w:${v / 9}%"></i><b>${v}</b></li>`).join('')}</ul></div>
        <p class="zoo">${c.zoo}</p>
      </div>`);
    reel($('.wd-stage', s), $$('.wd-thumbs button', s));
    return s;
  },

  // streets and interiors: the 528 pictures, the plan of the venues, the take from the street into a lobby (fx.rooms)
  rooms() {
    const c = T.rooms;
    const s = sec('rooms', `${head(c)}
      <div class="ix" data-rv>
        <div class="ix-stage"><canvas></canvas><div class="ix-cap"><b class="ix-n">0</b><span class="ix-l"></span></div><div class="ix-load"><i></i><span>loading the pictures</span></div><div class="ix-prog"><i></i></div></div>
        <div class="ix-bar"><div class="seg">${c.modes.map((m, i) => `<button class="${i ? '' : 'on'}" data-d="${i}">${m.b}</button>`).join('')}</div><p class="ix-note">${c.note}</p></div>
      </div>`);
    fx.rooms($('.ix-stage', s), M.rooms, {num: $('.ix-n', s), lab: $('.ix-l', s), prog: $('.ix-prog i', s), segs: $$('.ix-bar button', s)}, c.modes, M.world.find((w) => w.id === 'lobby'));
    return s;
  },

  rl() {
    const c = T.rl;
    return sec('rl', `${head(c)}
      <div class="cards3">${c.big.map((b) => `<article class="card win" data-rv><p class="big"><b>${b.n}</b>${b.tag ? `<small>${b.tag}</small>` : ''}</p><p>${b.l}</p></article>`).join('')}</div>
      <div class="zero" data-rv><h3>${c.zeroH}</h3><ul>${c.zero.map(([a, n, d]) => `<li><span>${a}</span><b>${n}</b><em>${d}</em></li>`).join('')}</ul></div>`);
  },

  // the two calls, numbered 1 and 2 (comments carry no number), and what the paper measured on one A800 with them and without
  code() {
    const c = T.code; let n = 0;
    const s = sec('code', `${head(c)}
      <div class="codex" data-rv><div class="win-bar"><i></i><i></i><i></i><span>${c.file}</span></div>
        <pre>${c.lines.map(([k, t]) => `<span class="ln ${k}"><em>${k === 'k' ? ++n : ''}</em><code data-type>${esc(t)}</code></span>`).join('')}</pre>
        <div class="code-pick"><span>${c.pick}</span><div class="seg">${c.runs.map((r, i) => `<button class="${i ? '' : 'on'}" data-d="${i}">${r.n}</button>`).join('')}</div></div>
        <p class="code-run"><span>${c.runs[0].c}</span><b>${c.runs[0].v}</b></p>
      </div><p class="code-note" data-rv><span class="cr-n">${c.runs[0].note}</span> ${c.note}</p>`);
    fx.typer($('.codex', s));
    segs($('.code-pick .seg', s), (d) => { const r = c.runs[+d]; $('.code-run span', s).textContent = r.c; $('.code-run b', s).textContent = r.v; $('.cr-n', s).textContent = r.note; });
    return s;
  },

  film() {
    const c = T.film, s = sec('film', `${head(c)}<div class="film-host" data-rv></div>`);
    player($('.film-host', s), FILM);
    return s;
  },
};

// the CUDA side of the aerial pair, assembled tile by tile
function rasterIn(fig, root, opt = {}) {
  const st = fx.raster(fig, M.pairs.air.src, {poster: M.pairs.air.poster, crop: [1 / 3, 1 / 3], tile: 16, ...opt});
  const a = $('.rt-n', root), b = $('.rt-m', root);
  if (a) fx.loop(fig, () => { a.textContent = fmt(st.done); b.textContent = fmt(st.tiles); });
  return st;
}

// One list of the compatibility module and its readout. The chosen row shows what the paper says about it. Until somebody chooses,
// the list walks through its measured rows by itself: on each of its turns (every third beat of the module's clock) it moves on,
// and the line under the readout fills in between. It waits while the pointer or the focus is inside it.
const BEAT = 1750;
function picker(p, rows) {
  const bs = $$('.cp-rows button', p), es = $$('.cp-e', p);
  const tour = rows.map((r, i) => (r.s === 'm' ? i : -1)).filter((i) => i >= 0);
  let cur = 0, auto = tour.length > 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches, hov = false, foc = false, armed = false;
  const show = (i) => { cur = i; bs.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); }); es.forEach((e, j) => e.classList.toggle('on', j === i)); };
  const rest = () => { armed = false; p.classList.remove('run'); };
  bs.forEach((b, i) => b.addEventListener('click', () => { auto = false; rest(); show(i); }));
  p.addEventListener('pointerenter', () => { hov = true; rest(); });
  p.addEventListener('pointerleave', () => { hov = false; });
  p.addEventListener('focusin', () => { foc = true; rest(); });
  p.addEventListener('focusout', () => { foc = false; });
  p.style.setProperty('--dwell', 3 * BEAT + 'ms');
  show(0);
  return {rest, turn() {
    if (!auto || hov || foc) return;
    if (armed) show(tour[(tour.indexOf(cur) + 1) % tour.length]);
    p.classList.remove('run'); void p.offsetWidth; p.classList.add('run'); armed = true;
  }};
}

// a playlist of live captures on one stage
function reel(stage, thumbs, {onShow} = {}) {
  const v = $('video', stage), cap = $('.wd-cap', stage), prog = $('.wd-prog i', stage);
  let i = -1, vis = false, w = null;
  const show = (n) => {
    i = (n + M.world.length) % M.world.length; w = M.world[i];
    stage.style.backgroundImage = `url(${w.poster})`; stage.classList.remove('on');
    thumbs.forEach((b, k) => b.classList.toggle('on', k === i));
    if (cap) { cap.firstChild.textContent = w.t; cap.lastChild.textContent = w.n; cap.classList.remove('pop'); void cap.offsetWidth; cap.classList.add('pop'); }
    onShow?.(w, i);
    if (LITE) return;
    v.src = w.from ? `${w.src}#t=${w.from}` : w.src; if (vis) v.play().catch(() => {});
  };
  // a clip may play only part of its take (from / to, in seconds): the reel moves on at `to`
  const end = () => { if (w?.to && v.currentTime >= w.to) show(i + 1); };
  v.addEventListener('playing', () => stage.classList.add('on'));
  v.addEventListener('ended', () => show(i + 1));
  v.addEventListener('timeupdate', end);
  thumbs.forEach((b) => b.addEventListener('click', () => show(+b.dataset.i)));
  fx.watch(stage, () => { vis = true; if (!LITE) v.play().catch(() => {}); }, () => { vis = false; v.pause(); });
  fx.loop(stage, () => {
    end();
    if (!prog) return;
    const a = w?.from || 0, b = Math.min(w?.to || Infinity, v.duration || 0);
    prog.style.width = (b > a ? clamp((v.currentTime - a) / (b - a), 0, 1) * 100 : 0) + '%';
  });
  show(0);
  return {show};
}

// which one came out of the engine: 48 held-out views, both renders
function blind(root) {
  const H = M.held, bs = $$('.bl-pair button', root), msg = $('.bl-msg', root), sc = $('.bl-score', root), next = $('.bl-next', root);
  const order = [...Array(H.cols * H.rows).keys()].sort(() => Math.random() - 0.5);
  let r = 0, flip = false, right = 0, done = 0, open = true, loaded = false;
  const paint = () => {
    const v = order[r % order.length], x = v % H.cols, y = Math.floor(v / H.cols); flip = Math.random() < 0.5; open = true;
    bs.forEach((b, k) => {
      const ue = (k === 0) !== flip; b.dataset.ue = ue ? 1 : 0; b.className = '';
      $('i', b).style.cssText = `background-image:url(${ue ? H.ue : H.cuda});background-size:${H.cols * 100}% ${H.h / H.tile * 100}%;background-position:${x / (H.cols - 1) * 100}% ${y / (H.h / H.tile - 1) * 100}%`;
      $('em', b).textContent = '';
    });
    msg.textContent = T.blind.ask; next.hidden = true;
  };
  bs.forEach((b) => b.addEventListener('click', () => {
    if (!open) return; open = false; done++;
    const ok = b.dataset.ue === '1'; if (ok) right++;
    bs.forEach((x) => { x.classList.add(x.dataset.ue === '1' ? 'ue' : 'us'); $('em', x).textContent = x.dataset.ue === '1' ? 'live UE 5.8.2' : 'SplitSpace, engine off'; });
    b.classList.add(ok ? 'ok' : 'no');
    msg.textContent = ok ? 'Yes, that one is the engine.' : 'No. That one was drawn with the engine off.';
    sc.textContent = `${right} of ${done} right. A coin gets half.`; next.hidden = false;
  }));
  next.onclick = () => { r++; paint(); };
  const w = fx.watch(root, () => { if (!loaded) { loaded = true; paint(); } });
  if (LITE) { loaded = true; paint(); }
}

// ------------------------------------------------------------------------------------------------ heroes
const newsPill = (n, cls = '') => n ? `<a class="h-news${cls ? ` ${cls}` : ''}" href="${n.href}"${/^https?:/.test(n.href) ? ' target="_blank" rel="noopener"' : ''}><b>${n.tag}</b><span>${n.text}</span><em>${n.cta}</em></a>` : '';
const newsBanner = () => (T.news || T.communityNews) ? `<div class="h-news-list">${newsPill(T.news)}${newsPill(T.communityNews, 'comm')}</div>` : '';
const heroText = (a = T.h1a, b = T.h1b) => `${newsBanner()}<p class="eye"><span>${T.name}</span></p><h1><span>${a}</span> <span class="grad">${b}</span></h1><p class="lead">${T.lead}</p>`;

const HERO = {
  keynote() { no = 0; return S.wall({pin: true, hero: `<div class="kh">${heroText()}${stats()}${cta()}<p class="scrollcue"><i></i>scroll to dive into 8,192 cameras</p></div>`}); },

  operator() {
    const h = el(`<header class="hero h-op"><div class="wrap">
      <div class="h-op-t"><p class="eye"><span>${T.name} / SplitSpace</span></p><h1><span>405 KiB of CUDA.</span> <span class="grad">1.01M FPS.</span></h1><p class="lead">${T.lead}</p>${cta()}</div>
      <div class="win term"><div class="win-bar"><i></i><i></i><i></i><span>a800: ~/spatialrt</span></div><pre class="term-body"></pre></div>
      <div class="win scope"><div class="win-bar"><i></i><i></i><i></i><span>rgbd[0]: 1024 x 1024, engine off</span></div><figure class="rast"><canvas></canvas></figure><p class="scope-foot"><span>tile <b class="rt-n">0</b> / <b class="rt-m">0</b></span><span>top 3 probes per tile</span><span>UE processes alive: 0</span></p></div>
    </div></header>`);
    rasterIn($('.rast', h), h, {period: 7});
    const lines = [['$', 'pgrep -c UnrealEditor'], ['', '0'], ['$', 'python train.py --headless'], ['', '[splitspace] libspatialrt_cuda_sm80.so  405 KiB  4 kernels'], ['', '[capsule]    baked in 2 to 6 s, signed distance field at 2 cm'], ['', '[envs]       65,535 x 80 x 80 RGB-D   11.52 GiB'], ['', '[render]     543,764 FPS'], ['', '[opengl] 0  [vulkan] 0  [rt cores] 0'], ['$', '']];
    const body = $('.term-body', h);
    const row = (p, t) => el(`<span class="tline ${p ? 'cmd' : 'out'}">${p ? `<b>${p}</b> ` : ''}<code>${esc(t)}</code></span>`);
    if (LITE) lines.forEach(([p, t]) => body.append(row(p, t)));
    else { let i = 0; const stepL = () => { if (i >= lines.length) return; const [p, t] = lines[i++], r = row(p, ''); body.append(r); const c = $('code', r); if (!p) { c.textContent = t; setTimeout(stepL, 260); return; } let k = 0; const ty = () => { c.textContent = t.slice(0, ++k); if (k < t.length) setTimeout(ty, 34); else setTimeout(stepL, 420); }; if (t) ty(); else r.classList.add('cur'); }; setTimeout(stepL, 500); }
    return h;
  },

  field() {
    const h = el(`<header class="hero h-field"><div class="field"><canvas></canvas></div><div class="wrap">
      <p class="eye"><span>${T.name}</span></p><h1><span>A world,</span> <span>stored as <em class="grad">light.</em></span></h1><p class="lead">${T.lead}</p>${stats()}${cta()}
      <p class="field-key"><span><i class="k1"></i>probe: six faces of colour and radial depth</span><span><i class="k2"></i>tile: reads its top 3 unoccluded probes</span></p>
    </div></header>`);
    fx.field($('.field', h));
    return h;
  },

  blueprint() {
    // isometric capsule: three visible faces carry the real probe images
    const s = 185, a = 0.866 * s / 512, b = 0.5 * s / 512, c = s / 512, w = 0.866 * s, x1 = 200, y1 = 92, x2 = 532, y2 = 232;
    const face = (f, m, kind = 'rgb') => `<image href="${M.face(kind, f)}" width="512" height="512" transform="matrix(${m.map((x) => x.toFixed(4)).join(' ')})" preserveAspectRatio="none"/>`;
    const cube = (x, y, kind) => `<g>${face(4, [a, b, -a, b, x, y], kind)}${face(3, [a, b, 0, c, x - w, y + 0.5 * s], kind)}${face(0, [a, -b, 0, c, x, y + s], kind)}<path d="M${x} ${y}l${w} ${0.5 * s}v${s}l${-w} ${0.5 * s}l${-w} ${-0.5 * s}v${-s}zM${x} ${y + s}v${s}M${x} ${y + s}l${w} ${-0.5 * s}M${x} ${y + s}l${-w} ${-0.5 * s}" class="ln"/></g>`;
    const span = (x, y) => `<path d="M${x - w} ${y + 2 * s + 26}h${2 * w}M${x - w} ${y + 2 * s + 18}v16M${x + w} ${y + 2 * s + 18}v16"/>`;
    const h = el(`<header class="hero h-blue"><div class="wrap">
      <div class="bp-t"><p class="eye"><span>Sheet 01 / ${T.name}</span></p><h1><span>${T.h1a}</span> <span class="grad">${T.h1b}</span></h1><p class="lead">${T.lead}</p>${cta()}</div>
      <figure class="bp-fig"><svg viewBox="20 0 880 680" role="img" aria-label="A Scene Capsule probe drawn as an isometric cube, colour faces and radial depth faces">
        <g class="iso">${cube(x1, y1, 'rgb')}${cube(x2, y2, 'dep')}</g>
        <g class="dim">
          ${span(x1, y1)}<text x="${x1}" y="${y1 + 2 * s + 52}" text-anchor="middle">six faces, sRGB</text><text x="${x1}" y="${y1 + 2 * s + 76}" text-anchor="middle">baked in 2 to 6 s</text>
          ${span(x2, y2)}<text x="${x2}" y="${y2 + 2 * s + 52}" text-anchor="middle">same probe, radial depth</text>
          <path d="M${x1} ${y1 - 8}v-58h150"/><circle cx="${x1}" cy="${y1 - 8}" r="3"/><text x="${x1 + 158}" y="${y1 - 60}">probe k of M, M in [7, 306]</text>
          <path d="M${x2 + w + 6} ${y2 + s}h46"/><text x="${x2 + w + 60}" y="${y2 + s - 4}">+ exact-EDT</text><text x="${x2 + w + 60}" y="${y2 + s + 18}">ESDF, 2 cm</text>
        </g>
      </svg><figcaption><b>FIG. 1</b>One probe of a Scene Capsule, drawn from the real bake.</figcaption></figure>
      ${stats()}
      <table class="bp-block"><tr><td>TITLE</td><td>${T.name}: rendering as a tensor operation</td></tr><tr><td>OPERATOR</td><td>SplitSpace, 405 KiB, sm_80 and sm_89</td></tr><tr><td>SCALE</td><td>metric</td></tr><tr><td>SHEET</td><td>01 of ${ORDER.blueprint.length + 1}</td></tr></table>
    </div></header>`);
    return h;
  },

  metro() {
    const h = el(`<header class="hero h-metro">
      <div class="wd-stage mt-reel"><video muted playsinline preload="none"></video></div>
      <div class="mt-bar top"></div>
      <div class="mt-bar bot"><span class="tc">00:00:00:00</span><span class="sc"></span><span>live UE 5.8.2 capture, 2.39 : 1</span></div>
      <div class="wrap"><p class="eye"><span>${T.name} presents</span></p><h1><span>A metropolis</span> <span class="grad">you can train in.</span></h1><p class="lead">${T.lead}</p>${cta()}</div>
    </header>`);
    const sc = $('.sc', h), tc = $('.tc', h);
    reel($('.mt-reel', h), [], {onShow: (w, i) => { sc.textContent = `scene ${String(i + 1).padStart(2, '0')}: ${w.t}`; }});
    fx.loop(h, (t) => { const f = Math.floor(t * 30); tc.textContent = [Math.floor(f / 108000), Math.floor(f / 1800) % 60, Math.floor(f / 30) % 60, f % 30].map((x) => String(x).padStart(2, '0')).join(':'); });
    return h;
  },

  // the film first (owner, 12-09: 「介绍片子也放最上面」): the title on the left, the film beside it, the rest of the board under them
  bento() {
    const h = el(`<header class="hero h-bento">
      <div class="bt-top"><div class="bt bt-title">${heroText()}${cta()}</div><div class="bt-reel" id="film"></div></div>
      <div class="bento">
      ${T.stats.map((s, i) => `<div class="bt bt-stat s${i}"><p><b data-v="${fmt(s.n, s.d || 0)}"></b><small>${s.u}</small></p><span>${s.l}</span></div>`).join('')}
      <div class="bt bt-cmp"><div class="cmp"><canvas></canvas><div class="cmp-tag l"><b>ENGINE ON</b></div><div class="cmp-tag r"><b>ENGINE OFF</b></div></div></div>
      <div class="bt bt-wall"><div class="wallx mini"><canvas></canvas><div class="hud bl"><b class="fpsn">${fmt(M.wall.fps)}</b><span>FPS, 8,192 cameras, one A800</span></div></div></div>
    </div></header>`);
    const reel = $('.bt-reel', h), pl = player(reel, FILM, {strip: true});
    // "Watch the film" plays it where it is; play() runs inside the press, so the sound may start
    $('.cta a[href="#film"]', h).addEventListener('click', (e) => {
      e.preventDefault(); pl.start();
      const r = reel.getBoundingClientRect(); if (r.top < 64 || r.bottom > innerHeight) reel.scrollIntoView({behavior: 'smooth', block: 'center'});
    });
    const st = fx.wall($('.wallx', h), M.wall); if (!LITE) { st.auto = 1; setInterval(() => { if (st.auto === 0) st.auto = st.zt > 0.5 ? -1 : 1; }, 4200); }
    fx.liveNumber($('.fpsn', h), M.wall.fps, M.wall.fps - 2600, M.wall.fpsMax);
    fx.compare($('.cmp', h), M.pairs.air);
    return h;
  },
};

// ------------------------------------------------------------------------------------------------ assemble
const ORDER = {
  keynote: ['updates', 'bottleneck', 'capsule', 'operator', 'compat', 'join', 'proof', 'speed', 'world', 'rooms', 'rl', 'code', 'film', 'help'],
  operator: ['updates', 'bottleneck', 'operator', 'capsule', 'compat', 'join', 'proof', 'wall', 'speed', 'code', 'world', 'rooms', 'rl', 'film', 'help'],
  field: ['updates', 'capsule', 'operator', 'compat', 'join', 'proof', 'wall', 'speed', 'world', 'rooms', 'rl', 'code', 'film', 'help'],
  blueprint: ['updates', 'bottleneck', 'capsule', 'operator', 'compat', 'join', 'proof', 'wall', 'speed', 'world', 'rooms', 'rl', 'code', 'film', 'help'],
  metro: ['updates', 'world', 'rooms', 'bottleneck', 'capsule', 'operator', 'compat', 'join', 'proof', 'wall', 'speed', 'rl', 'code', 'film', 'help'],
  // the film is in the bento hero itself
  bento: ['updates', 'proof', 'wall', 'capsule', 'operator', 'compat', 'join', 'speed', 'world', 'rooms', 'rl', 'code', 'bottleneck', 'help'],
};
const app = $('#app');
app.before(el(`<nav class="nav"><a class="logo" href="#top">${MARK}<span>Spatial<b>RT</b></span></a><div class="nav-l">${T.nav.map(([href, n]) => `<a href="${href}">${n}</a>`).join('')}<span class="nav-ic">${out(LINKS.paper, DOC, 'nav-i', 'Paper on arXiv')}${out(LINKS.hf, HF, 'nav-i', 'Paper page on Hugging Face')}${out(LINKS.code, GH, 'nav-i', 'Code on GitHub')}${out(LINKS.discord, ICON.discord, 'nav-i', 'Join Discord')}<a class="nav-i" href="#help" title="WeChat Group / 微信技术交流群" aria-label="WeChat Group / 微信技术交流群">${ICON.wechat}</a></span></div></nav>`));
app.append(HERO[C.id]());
for (const id of ORDER[C.id]) app.append(id === 'wall' ? S.wall(C.id === 'metro' ? {pin: true} : {}) : S[id]());
app.after(el(`<footer class="ft"><div class="wrap">
  <a class="logo" href="#top">${MARK}<span>Spatial<b>RT</b></span></a><p class="ft-line">${T.foot.line}</p>
  <p class="ft-pills"><a class="btn ghost" href="#film">Film</a><a class="btn ghost" href="docs/">Docs</a><a class="btn ghost" href="blog/">Blog</a>${out(LINKS.paper, 'Paper')}${out(LINKS.hf, 'Hugging Face')}${out(LINKS.code, 'Code')}${out(LINKS.discord, 'Discord')}<a class="btn ghost" href="#help">WeChat · 微信群</a></p>
  <p class="ft-o">${T.orgs.join('<i></i>')}</p><p class="ft-c">${FILM.music}</p>
</div></footer>`));
// colourway picker (part of the bid; every swatch recolours the page at once)
const pick = el(`<div class="kpick" role="group" aria-label="Colourway"><span>${C.n} ${C.en}</span>${C.ks.map(([id, zh, col]) => `<button data-k="${id}" title="${zh}" style="--c:${col}" class="${id === K ? 'on' : ''}"></button>`).join('')}</div>`);
const setK = (k, tell = true) => { if (!C.ks.find((x) => x[0] === k)) return; K = k; B.dataset.k = k; $$('button', pick).forEach((b) => b.classList.toggle('on', b.dataset.k === k)); const u = new URL(location.href); u.searchParams.set('c', C.id); u.searchParams.set('k', k); history.replaceState(null, '', u); if (tell && parent !== window) parent.postMessage({srt: 'k', c: C.id, k}, '*'); };
$$('button', pick).forEach((b) => b.onclick = () => setK(b.dataset.k));
addEventListener('message', (e) => { if (e.data && e.data.srt === 'setk') setK(e.data.k, false); });
if (!QS.has('embed') && !FINAL) B.append(pick);
document.title = `${T.name}: ${T.h1a} ${T.h1b}`;
fx.odometers(); fx.reveals();
const nav = $('.nav'); fx.loop(nav, () => nav.classList.toggle('solid', scrollY > 40));
B.classList.add('ready');
