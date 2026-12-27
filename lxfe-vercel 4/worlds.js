// Creator worlds: a layout, three colors, more pictures and an optional page of the creator's own.
// Everything lives in the token's metadata under properties.world. No contract change, no wallet access from here:
// every money button below is the site's own handler, passed in unchanged by doors.html.
window.LxfeWorlds = (() => {
  const LAYOUTS = { gallery: 'Gallery', story: 'Story', stage: 'Stage' };
  const PALETTES = { 'Fire Rose': ['#16060a', '#f7e6bd', '#d4af37'], Tide: ['#eef3f1', '#0f3d56', '#b8472f'], Arcade: ['#07030f', '#d9f7ff', '#ff3fb4'], Meadow: ['#16291f', '#f0ead2', '#c8b560'], Paper: ['#ffffff', '#111111', '#d7263d'], Dusk: ['#2b1d3f', '#ffe9d6', '#ff9e5e'], Sand: ['#f3dfc1', '#43281c', '#0b7a75'] };
  // Links come from strangers: length first, then patterns that take the same time per letter however long the text is.
  const link = (u, max) => typeof u === 'string' && u.length <= max && /^(ipfs|https):\/\/[^\s"<>\\]+$/i.test(u);
  const isIpfs = u => link(u, 500) && (/^ipfs:/i.test(u) || u.includes('/ipfs/'));
  const isPage = u => link(u, 2000) || (typeof u === 'string' && u.length <= 30000 && /^data:text\/html[;,]\S+$/i.test(u));
  const HEX = /^#[0-9a-f]{6}$/i, MAX = 8, BASE = PALETTES['Fire Rose'];

  const lum = c => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const over = c => ratio(c, '#ffffff') >= ratio(c, '#000000') ? '#ffffff' : '#000000';

  // Metadata is written by strangers. Anything that is not exactly what we expect is dropped.
  function read(m) {
    const w = m && m.properties && m.properties.world;
    if (!w || !Object.keys(LAYOUTS).includes(w.layout)) return null;
    const p = Array.isArray(w.palette) && w.palette.length === 3 && w.palette.every(c => typeof c === 'string' && HEX.test(c)) ? w.palette : BASE;
    const [bg, wanted, accent] = p, ink = ratio(bg, wanted) >= 4.5 ? wanted : over(bg);
    return { layout: w.layout, bg, ink, accent, onAccent: over(accent), label: ratio(bg, accent) >= 4.5 ? accent : ink,
      pictures: (Array.isArray(w.pictures) ? w.pictures : []).slice(0, MAX).filter(isIpfs),
      page: isPage(w.page) ? w.page : '' };
  }

  // What the form saves. Returns {} for the classic page, so nothing extra is stored.
  // loose: for the preview, where half-typed links are left out instead of stopping the creator.
  function draft(d, loose) {
    if (!d || !LAYOUTS[d.layout]) return {};
    const pictures = (d.pics || '').split(/[\s,]+/).filter(Boolean).filter(u => !loose || isIpfs(u)), page = (d.page || '').trim();
    if (pictures.length > MAX && !loose) return { error: 'Add up to ' + MAX + ' more pictures.' };
    if (!pictures.every(isIpfs)) return { error: 'Every extra picture must be an IPFS link (ipfs://… or an https gateway link containing /ipfs/).' };
    if (page && !isPage(page)) return { error: 'Your own page must start with ipfs:// (permanent) or https:// (you can change it later).' };
    const data = { v: 1, layout: d.layout, palette: d.palette || BASE };
    if (pictures.length) data.pictures = pictures;
    if (page) data.page = page;
    return { data };
  }

  function form(R, d, set, preview) {
    const e = R.createElement, label = { fontSize: 10, fontWeight: 700, letterSpacing: '.2em', color: '#e2c16b' }, note = { fontSize: 12, lineHeight: 1.6, color: '#d7c9b8' };
    const field = { width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 10, border: '1px solid rgba(212,175,55,.55)', background: 'rgba(0,0,0,.4)', color: '#fff', fontSize: 15, fontFamily: 'inherit' };
    const bar = (w, h, o = 1) => e('i', { style: { display: 'block', width: w, height: h, background: 'currentColor', opacity: o } });
    const art = {
      '': e('span', { style: { display: 'grid', gridTemplateColumns: '1fr 24px', gap: 6 } }, e('span', { style: { display: 'grid', gap: 5, alignContent: 'start' } }, bar('80%', 7), bar('100%', 3, .6), bar('70%', 3, .6)), bar(24, 38, .8)),
      gallery: e('span', { style: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gridTemplateRows: '17px 17px', gap: 4 } }, e('i', { style: { gridRow: 'span 2', background: 'currentColor' } }), ...[.8, .6, .7, .5].map((o, i) => e('i', { key: i, style: { background: 'currentColor', opacity: o } }))),
      story: e('span', { style: { display: 'grid', gap: 4, justifyItems: 'center' } }, bar('100%', 18), bar('46%', 3, .6), bar('46%', 3, .6), bar('46%', 3, .6)),
      stage: e('span', { style: { display: 'grid', gap: 4 } }, e('span', { style: { height: 28, border: '1px solid currentColor', display: 'grid', placeItems: 'center', fontSize: 11 } }, '▶'), bar('100%', 4, .6)),
    };
    const pick = (k, name) => { const on = (d.layout || '') === k; return e('button', { key: k, type: 'button', 'aria-pressed': on, 'aria-label': 'Layout ' + name, onClick: () => set({ layout: k, palette: d.palette || BASE }), style: { display: 'grid', gap: 10, padding: 12, borderRadius: 12, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', color: on ? '#160728' : '#f1dfae', border: '1px solid ' + (on ? '#f1dfae' : 'rgba(212,175,55,.45)'), background: on ? '#e6c766' : 'rgba(10,4,20,.5)' } }, art[k], e('span', { style: { fontSize: 13, fontWeight: 700 } }, name)); };
    const pal = d.palette || BASE;
    return e('div', { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
      e('span', { style: label }, 'YOUR WORLD · HOW VISITORS SEE YOUR PAGE'),
      e('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 10 } }, pick('', 'Classic'), ...Object.entries(LAYOUTS).map(([k, n]) => pick(k, n))),
      !d.layout ? null : e(R.Fragment, null,
        e('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } }, Object.entries(PALETTES).map(([n, p]) => { const on = p.join() === pal.join(); return e('button', { key: n, type: 'button', 'aria-label': 'Colors ' + n, 'aria-pressed': on, onClick: () => set({ palette: p }), style: { display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px 8px 8px', borderRadius: 999, cursor: 'pointer', font: '700 12px inherit', fontFamily: 'inherit', color: '#fff', background: 'rgba(10,4,20,.5)', border: '1px solid ' + (on ? '#fff' : 'rgba(212,175,55,.35)') } }, e('span', { style: { display: 'flex', borderRadius: 999, overflow: 'hidden' } }, p.map(c => e('i', { key: c, style: { width: 12, height: 20, background: c } }))), n); })),
        e('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 18 } }, ['Background', 'Text', 'Accent'].map((n, i) => e('label', { key: n, style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#eadfd0' } }, e('input', { type: 'color', value: pal[i], 'aria-label': n + ' color', onChange: ev => set({ palette: pal.map((c, k) => k === i ? ev.target.value : c) }), style: { width: 36, height: 30, padding: 0, border: 0, background: 'none', cursor: 'pointer' } }), n))),
        e('label', { htmlFor: 'wPics', style: label }, 'MORE PICTURES · UP TO ' + MAX + ' IPFS LINKS, ONE PER LINE'),
        e('textarea', { id: 'wPics', rows: 3, placeholder: 'ipfs://…', value: d.pics || '', onChange: ev => set({ pics: ev.target.value }), style: { ...field, resize: 'vertical', lineHeight: 1.55 } }),
        e('label', { htmlFor: 'wPage', style: label }, 'YOUR OWN WEB PAGE OR GAME · OPTIONAL'),
        e('input', { id: 'wPage', type: 'url', placeholder: 'ipfs://… or https://…', value: d.page || '', onChange: ev => set({ page: ev.target.value }), style: field }),
        e('span', { style: note }, 'An ipfs:// page can never change. An https:// page is yours to update any time, and stops working if you take it down. Layout, colors and links are fixed once you mint.'),
        preview || null));
  }

  // v: the values doors.html already works out for every door page (prices, labels, buttons). Nothing is recalculated here.
  function view(R, v, pg, w, gw, inside, enter) {
    const e = R.createElement, line = w.ink + '33', pics = [...new Set([pg.artUrl, ...w.pictures].filter(u => isIpfs(u) || (v.preview && /^data:image\//.test(u))).map(gw))];
    const FONT = { gallery: '"Helvetica Neue",Helvetica,Arial,sans-serif', story: 'Georgia,"Times New Roman",serif', stage: 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace' }[w.layout];
    const btn = (label, onClick, solid) => e('button', { onClick, style: { minHeight: 50, padding: '0 22px', borderRadius: w.layout === 'gallery' ? 0 : w.layout === 'story' ? 999 : 4, border: '1px solid ' + (solid ? w.accent : w.ink), background: solid ? w.accent : 'transparent', color: solid ? w.onAccent : w.ink, font: '700 14px ' + FONT, cursor: 'pointer' } }, label);
    const link = (label, href, ext) => e('a', { href, ...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {}), style: { color: w.ink, textDecoration: 'underline', textUnderlineOffset: 3 } }, label);
    const pic = (src, key, style) => e('img', { key, src, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', style: { display: 'block', width: '100%', objectFit: 'cover', background: line, ...style } });
    const sound = pg.audioUrl ? e('button', { onClick: v.cardPlay, 'aria-label': v.cardPlayAria, style: { display: 'inline-flex', alignItems: 'center', gap: 10, padding: 0, border: 0, background: 'none', color: w.ink, font: 'inherit', cursor: 'pointer' } }, e('span', { style: { width: 38, height: 38, borderRadius: 999, display: 'grid', placeItems: 'center', background: w.accent, color: w.onAccent, fontSize: 13 } }, v.cardGlyph), v.cardTime) : null;
    const money = e('div', { style: { display: 'grid', gap: 18, fontFamily: FONT } },
      e('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px 18px' } }, e('strong', { style: { fontSize: 34, lineHeight: 1, marginRight: 'auto' } }, v.pgPrice), btn(v.collectLabel, v.cardCollect, true), btn(v.nextBtnLabel, v.nextGo)),
      v.ownerOn ? e('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 } }, e('label', { htmlFor: 'listP', style: { fontSize: 14 } }, 'You own this door. Sale price in ETH'), e('input', { id: 'listP', type: 'text', inputMode: 'decimal', autoComplete: 'off', placeholder: 'e.g. 0.88', value: v.listP, onChange: v.setListP, style: { flex: '1 1 140px', minWidth: 0, height: 48, padding: '0 12px', boxSizing: 'border-box', border: '1px solid ' + w.ink, background: 'transparent', color: w.ink, font: '16px ' + FONT } }), btn(v.listLabel, v.doList), v.canUnlist ? btn('UNLIST', v.doUnlist) : null) : null,
      e('p', { style: { margin: 0, fontSize: 13, lineHeight: 1.65, maxWidth: '78ch' } }, v.pgSplit, ' ', v.pgNote, v.preview ? '' : ' Minted by ' + v.pgWallet + '.'),
      v.preview ? null : e('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px 22px', fontSize: 13 } }, link('Token on Etherscan', v.pgTokenHref, true), link('View on OpenSea', v.pgOpenseaHref, true), e('a', { href: v.pgLinkHref, onClick: v.copyLink, 'aria-live': 'polite', style: { color: w.ink, textDecoration: 'underline', textUnderlineOffset: 3 } }, v.pgLinkLabel), link('Report this door', v.pgReportHref)));
    // The creator's own page. sandbox without allow-same-origin gives it an address of its own: it cannot read this site,
    // reach the wallet object on it, open windows, or move the visitor elsewhere. It loads only after a click.
    // The line above it is the site's own and stays for as long as that page is open.
    const bar = !inside ? null : e('div', { role: 'note', style: { position: 'sticky', top: 0, zIndex: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 16px', padding: '10px 16px', background: '#160728', color: '#f7e6bd', borderBottom: '2px solid #d4af37', font: '600 14px/1.5 Lato,Arial,sans-serif' } }, e('span', { style: { flex: '1 1 240px' } }, 'You are inside a page made by the creator of Door #' + pg.n + ', not by LXFE. Never type a recovery phrase or approve a payment in here.'), e('button', { onClick: () => enter(false), style: { minHeight: 44, padding: '0 18px', borderRadius: 999, border: '1px solid #d4af37', background: 'transparent', color: '#f7e6bd', font: '700 14px Lato,Arial,sans-serif', cursor: 'pointer' } }, 'Leave this world'));
    const own = !w.page ? null : e('div', { style: inside ? { border: '2px solid #d4af37', borderTop: 0 } : {} }, bar, e('div', { style: { position: 'relative', height: 'min(74vh,680px)', background: '#000' } },
      inside ? e('iframe', { title: 'Page made by ' + v.pgCreator, src: gw(w.page), sandbox: 'allow-scripts', referrerPolicy: 'no-referrer', style: { width: '100%', height: '100%', border: 0, display: 'block', background: '#fff' } })
        : e(R.Fragment, null, pics[0] ? pic(pics[0], 'main', { height: '100%', opacity: .45 }) : null, e('div', { style: { position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 14, padding: 20, textAlign: 'center', color: '#fff', fontFamily: FONT } }, e('button', { onClick: () => enter(true), style: { minHeight: 58, padding: '0 30px', border: 0, borderRadius: 4, background: w.accent, color: w.onAccent, font: '700 18px ' + FONT, cursor: 'pointer' } }, 'Enter this world'), e('span', { style: { fontSize: 13, lineHeight: 1.6, maxWidth: '46ch', textShadow: '0 1px 4px #000' } }, 'Made by the creator, not by LXFE. It cannot read this site. If a wallet window opens in there, close it: LXFE never asks for a payment or a recovery phrase inside a world.')))));
    const root = (style, ...kids) => e('article', { 'data-world': w.layout, style: { position: 'relative', background: w.bg, color: w.ink, fontFamily: FONT, overflowWrap: 'anywhere', ...style } }, ...kids);
    const pad = 'clamp(18px,5vw,72px)', h2 = { margin: 0, overflowWrap: 'anywhere', textWrap: 'balance' }, story = pg.story || '';

    if (w.layout === 'gallery') return root({ padding: `clamp(32px,5vw,64px) ${pad} 72px` },
      e('h2', { style: { ...h2, fontWeight: 800, fontSize: 'clamp(38px,7vw,92px)', lineHeight: .95, letterSpacing: '-.035em', marginBottom: 'clamp(24px,4vw,48px)' } }, v.pgTitle),
      e('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(max(150px,22%),1fr))', gridAutoRows: 'clamp(170px,20vw,250px)', gap: 14 } },
        ...pics.map((p, i) => pic(p, i || 'main', i ? { height: '100%' } : { height: '100%', gridColumn: 'span 2', gridRow: 'span 2', maxWidth: '100%' })),
        e('div', { style: { alignSelf: 'end', display: 'grid', gap: 8, fontSize: 15, lineHeight: 1.5, borderTop: '2px solid ' + w.ink, paddingTop: 12 } }, e('strong', null, v.pgCreator), e('span', null, 'Door #' + pg.n), sound)),
      story ? e('p', { style: { margin: '40px 0', maxWidth: '62ch', fontSize: 19, lineHeight: 1.6, whiteSpace: 'pre-line' } }, story) : null, own, e('div', { style: { borderTop: '1px solid ' + line, paddingTop: 26, marginTop: 40 } }, money));

    if (w.layout === 'story') { const paras = story.split(/\n{2,}/).filter(Boolean), rest = pics.slice(1), gap = Math.max(1, Math.ceil(paras.length / (rest.length || 1)));
      const long = v.pgTitle.length, size = long > 90 ? 'clamp(26px,3.4vw,46px)' : long > 40 ? 'clamp(32px,5vw,68px)' : 'clamp(44px,8vw,112px)';
      return root({ paddingBottom: 72 },
        e('div', { style: { position: 'relative', minHeight: pics[0] ? 'min(80vh,740px)' : 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignItems: 'end' } }, pics[0] ? pic(pics[0], 'main', { position: 'absolute', inset: 0, height: '100%' }) : null, e('div', { style: { position: 'relative', background: `linear-gradient(180deg,${w.bg}00,${w.bg}e6 110px,${w.bg})`, padding: `130px ${pad} 28px`, textAlign: 'center' } }, e('h2', { style: { ...h2, fontWeight: 400, fontSize: size, lineHeight: 1.04 } }, v.pgTitle), e('p', { style: { margin: '14px 0 0', fontStyle: 'italic', fontSize: 20 } }, 'by ' + v.pgCreator + ', behind Door #' + pg.n))),
        e('div', { style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 34, justifyItems: 'center', padding: '44px 0' } }, sound,
          ...paras.flatMap((t, i) => [e('p', { key: 'p' + i, style: { margin: 0, width: 'min(38em,calc(100% - 36px))', fontSize: 22, lineHeight: 1.7, whiteSpace: 'pre-line' } }, t), (i + 1) % gap === 0 && rest.length ? pic(rest.shift(), 'r' + i, { width: 'min(960px,100%)', maxHeight: '80vh' }) : null]), ...rest.map((p, i) => pic(p, 'x' + i, { width: 'min(960px,100%)', maxHeight: '80vh' }))),
        own, e('div', { style: { width: 'min(860px,calc(100% - 36px))', margin: '40px auto 0' } }, money)); }

    return root({ paddingBottom: 60 }, own || (pics[0] ? pic(pics[0], 'main', { height: 'min(74vh,680px)' }) : null),
      e('div', { style: { padding: `28px ${pad} 0`, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: '28px 48px' } },
        e('div', { style: { display: 'grid', gap: 12, alignContent: 'start' } }, e('span', { style: { color: w.label, fontSize: 14 } }, '> door ' + pg.n + ' / ' + v.pgCreator), e('h2', { style: { ...h2, fontSize: 'clamp(30px,4vw,52px)', lineHeight: 1.05 } }, v.pgTitle), sound),
        story ? e('p', { style: { margin: 0, fontSize: 15, lineHeight: 1.75, whiteSpace: 'pre-line' } }, story) : null),
      w.pictures.length ? e('div', { style: { display: 'flex', gap: 10, overflowX: 'auto', padding: `28px ${pad} 0` } }, pics.slice(1).map((p, i) => pic(p, i, { width: 'auto', height: 180, flex: 'none' }))) : null,
      e('div', { style: { margin: `32px ${pad} 0`, padding: 22, border: '1px dashed ' + w.label } }, money));
  }

  // The page at full size, shrunk to fit beside or inside the form. Only for looking: nothing in it can be pressed.
  function frame(R, page) {
    const e = R.createElement;
    const fit = el => { if (el && el.firstChild) el.firstChild.style.zoom = el.clientWidth / window.innerWidth; };
    return e('div', { ref: fit, 'data-world-preview': '', tabIndex: 0, role: 'region', 'aria-label': 'Preview of your page', style: { maxHeight: 'min(72vh,720px)', overflowY: 'auto', overflowX: 'hidden', borderRadius: 16, border: '1px solid rgba(212,175,55,.6)', background: '#120726' } }, e('div', { inert: '', style: { width: '100vw' } }, page));
  }

  // Downloads with a size and a time limit that cover the whole answer.
  async function download(url, max, ms) {
    const stop = new AbortController();
    let timer;
    const late = new Promise((_, no) => { timer = setTimeout(() => { stop.abort(); no(new Error('timeout')); }, ms); });
    const all = async () => {
      const r = await fetch(url, { signal: stop.signal, referrerPolicy: 'no-referrer' });
      if (!r.ok) throw new Error('status ' + r.status);
      const from = r.body.getReader(), parts = [];
      for (let size = 0; ;) {
        const { done, value } = await from.read();
        if (done) break;
        size += value.length; parts.push(value);
        if (size > max) { stop.abort(); throw new Error('too large'); }
      }
      return new Uint8Array(await new Blob(parts).arrayBuffer());
    };
    try { return await Promise.race([all(), late]); } finally { clearTimeout(timer); stop.abort(); }
  }

  // The permanent address of a file on IPFS, whichever gateway the link names. '' for anything else, and for paths that
  // could lead out of it.
  const CID = /^(?:ipfs:\/\/(?:ipfs\/)?|https:\/\/[^/]+\/ipfs\/)((?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{50,110})(?:\/[^?#]*)?)(?:[?#]|$)/;
  function ipfs(u) {
    const m = isIpfs(u) && !/\.\.|%2e|%2f|%5c/i.test(u) && u.match(CID);
    return m ? 'https://ipfs.io/ipfs/' + m[1] : '';
  }

  // Width and height of a PNG, JPEG, GIF or WebP, read the way browsers read them. Anything unusual gives null.
  function measure(b) {
    const v = new DataView(b.buffer), s = (i, n) => String.fromCharCode(...b.subarray(i, i + n));
    if (s(0, 8) === '\x89PNG\r\n\x1a\n') return s(12, 4) === 'IHDR' ? [v.getUint32(16), v.getUint32(20)] : null;
    if (/^GIF8[79]a/.test(s(0, 6))) { // the first frame may be larger than the size in the header
      let i = 13 + (b[10] & 128 ? 6 << (b[10] & 7) : 0);
      while (b[i] === 0x21) { i += 2; while (b[i]) i += b[i] + 1; i++; }
      const n = k => v.getUint16(k, true);
      return b[i] === 0x2c ? [Math.max(n(6), n(i + 1) + n(i + 5)), Math.max(n(8), n(i + 3) + n(i + 7))] : null;
    }
    if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP') {
      if (s(12, 4) === 'VP8X') return [1 + (v.getUint32(24, true) & 0xffffff), 1 + (v.getUint32(26, true) >>> 8)];
      if (s(12, 4) === 'VP8L') { const n = v.getUint32(21, true); return [1 + (n & 0x3fff), 1 + ((n >>> 14) & 0x3fff)]; }
      return s(12, 4) === 'VP8 ' ? [v.getUint16(26, true) & 0x3fff, v.getUint16(28, true) & 0x3fff] : null;
    }
    if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; ;) { // one block after another, nothing in between
      const m = b[i + 1], size = v.getUint16(i + 2);
      if (b[i] !== 0xff || size < 2 || !((m >= 0xc0 && m <= 0xcf) || (m >= 0xda && m <= 0xfe))) return null;
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        let scans = 0; // a usual photo has 1 to 12; thousands would keep a phone busy for minutes
        for (let k = i; (k = b.indexOf(0xda, k + 1)) > 0;) if (b[k - 1] === 0xff && ++scans > 100) return null;
        return [v.getUint16(i + 7), v.getUint16(i + 5)];
      }
      i += 2 + size;
    }
    return null;
  }

  // A creator's art on the door in the tunnel, which every visitor sees before pressing anything. Only a real picture
  // file of a sensible size from IPFS, redrawn small by this page.
  // Returns '' (the dragon door) until it is ready, and for good when any step fails.
  const faces = new Map();
  let turn = Promise.resolve(); // one picture is opened at a time, to stay light on phones, but none holds up the others for long
  async function paint(url) {
    const file = await download(url, 12e6, 20000), size = measure(file);
    if (!size || !size[0] || !size[1] || size[0] * size[1] > 4e7) return '';
    const mine = turn.then(() => shrink(file));
    turn = Promise.race([mine, new Promise(r => setTimeout(r, 8000))]).catch(() => {});
    return mine;
  }
  async function shrink(file) {
    const pic = await createImageBitmap(new Blob([file])), c = document.createElement('canvas');
    c.width = 520; c.height = 760;
    const k = Math.max(c.width / pic.width, c.height / pic.height);
    c.getContext('2d').drawImage(pic, (c.width - pic.width * k) / 2, 0, pic.width * k, pic.height * k);
    pic.close();
    return URL.createObjectURL(await new Promise(r => c.toBlob(r, 'image/jpeg', .86)));
  }
  function face(w, art, ready) {
    const url = w && ipfs(art);
    if (!url) return '';
    if (!faces.has(url)) { faces.set(url, ''); paint(url).then(u => { if (u) { faces.set(url, u); ready(); } }).catch(() => {}); }
    return faces.get(url);
  }

  return { read, draft, form, view, frame, face, isIpfs, ipfs, download };
})();
