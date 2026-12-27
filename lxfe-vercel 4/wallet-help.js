// Shown when someone taps Connect Wallet in a browser that has no wallet, which is every visitor
// arriving from TikTok or another app's built-in browser. A plain link the visitor taps is the most
// reliable way to reach MetaMask from there, and the copied address works when that is blocked.
window.lxfeWalletHelp = function () {
  if (document.getElementById('wallet-help')) return;
  // iPads describe themselves as a Mac, but no Mac has a touch screen.
  const phone = /iPhone|iPad|Android/i.test(navigator.userAgent) || (/Mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const here = location.host + location.pathname;
  const el = (tag, css, text) => { const e = document.createElement(tag); e.style.cssText = css; if (text) e.textContent = text; return e; };
  const btn = 'display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:50px;padding:0 18px;border-radius:12px;font:700 15px Lato,sans-serif;letter-spacing:.03em;text-decoration:none;cursor:pointer;';
  const gold = btn + 'border:1px solid #f1dfae;background:linear-gradient(135deg,#FFF3C4 0%,#D4AF37 55%,#9A7418 100%);color:#160728';
  const dark = btn + 'border:1px solid #b8902e;background:rgba(22,10,42,.78);color:#f1dfae';

  const wrap = el('div', 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;padding:16px;box-sizing:border-box;background:rgba(6,2,14,.72)');
  wrap.id = 'wallet-help';
  const card = el('div', 'width:100%;max-width:440px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:24px 20px 20px;border-radius:20px;border:1px solid #b8902e;background:linear-gradient(180deg,#24103f,#12071f);color:#f3ead9;box-shadow:0 20px 60px rgba(0,0,0,.6)');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'wallet-help-title');
  const title = el('h2', "margin:0;font:600 28px/1.15 'Cormorant Garamond',serif;color:#fff8e6", 'You need a wallet to go further');
  title.id = 'wallet-help-title';
  const line = 'margin:0;font:400 15px/1.55 Lato,sans-serif;color:#eadfd0';
  card.append(title, el('p', line, phone
    ? 'LXFE lives on Ethereum. Open this page inside the MetaMask app and you can connect there.'
    : 'LXFE lives on Ethereum. Install MetaMask in this browser, then come back to this page and connect.'));

  const opener = document.activeElement;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey, true); if (opener && opener.focus) opener.focus(); };
  const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };

  const main = el('a', gold, phone ? 'Open in MetaMask' : 'Get MetaMask');
  main.href = phone ? 'https://link.metamask.io/dapp/' + here : 'https://metamask.io/download/';
  if (!phone) { main.target = '_blank'; main.rel = 'noopener noreferrer'; }
  card.append(main);

  if (phone) {
    const copy = el('button', dark, 'Copy this page’s link');
    copy.type = 'button';
    copy.onclick = async () => {
      const url = 'https://' + here;
      let ok = false;
      try { await navigator.clipboard.writeText(url); ok = true; } catch (e) {
        const t = el('textarea', 'position:fixed;opacity:0'); t.value = url; card.append(t); t.select();
        try { ok = document.execCommand('copy'); } catch (e2) {}
        t.remove();
      }
      copy.textContent = ok ? 'Copied' : url;
    };
    card.append(copy, el('p', line + ';font-size:14px', 'If MetaMask doesn’t open, copy the link, open the MetaMask app yourself, and paste it into the browser there.'));
    const get = el('a', 'align-self:center;padding:8px;font:700 14px Lato,sans-serif;color:#f1dfae;text-decoration:underline', 'I don’t have MetaMask yet');
    get.href = 'https://metamask.io/download/';
    card.append(get);
  }
  const x = el('button', 'align-self:center;min-height:44px;padding:0 20px;border:0;background:none;font:400 14px Lato,sans-serif;color:#d7c9b8;cursor:pointer', 'Not now');
  x.type = 'button';
  x.onclick = close;
  card.append(x);
  wrap.onclick = e => { if (e.target === wrap) close(); };
  document.addEventListener('keydown', onKey, true);
  wrap.append(card);
  document.body.append(wrap);
  main.focus({ preventScroll: true });
};
