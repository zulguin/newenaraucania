(function () {
  'use strict';
  const source = document.currentScript;
  const current = source?.dataset.version;
  const cap = window.Capacitor;
  const version = s => /^v?\d+\.\d+\.\d+$/.test(s || '') ? s.replace(/^v/, '').split('.').map(Number) : null;
  if (!version(current) || cap?.getPlatform?.() !== 'android' || !cap?.isNativePlatform?.()) return;
  const releases = 'https://api.github.com/repos/zulguin/newenaraucania/releases?per_page=30';
  const base = 'https://github.com/zulguin/newenaraucania/releases/download/';
  const compare = (a,b) => { for (let i=0;i<3;i++) if (a[i]!==b[i]) return a[i]-b[i]; return 0; };
  let busy = false, checked = 0, dismissed = '';
  function show(v, href) {
    if (dismissed === v || document.querySelector('#newen-update-notice')?.dataset.version === v) return;
    document.querySelector('#newen-update-notice')?.remove();
    const panel = document.createElement('aside');
    panel.id = 'newen-update-notice';
    panel.dataset.version = v;
    panel.setAttribute('role','status');
    panel.style.cssText = 'position:fixed;z-index:2147483000;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(430px,calc(100vw - 24px));box-sizing:border-box;padding:14px;background:#1c2825;color:#fff0d0;border:2px solid #c6a05d;border-radius:10px;box-shadow:0 8px 30px #0009;font:14px/1.4 system-ui;text-align:left';
    const title = document.createElement('strong');
    title.textContent = 'Actualización disponible: ' + v;
    const msg = document.createElement('p');
    msg.textContent = 'Instálala encima de tu versión, sin desinstalar. Android te pedirá confirmar.';
    msg.style.margin = '7px 0 10px';
    const open = document.createElement('a');
    open.href = href;
    open.textContent = 'Descargar actualización';
    open.style.cssText='display:inline-block;padding:10px;margin-right:6px;border-radius:5px;background:#e0bb73;color:#181412;font-weight:bold;text-decoration:none';
    open.addEventListener('click', e => {
      const browser = cap.Plugins?.Browser;
      if (typeof browser?.open === 'function') {
        e.preventDefault();
        Promise.resolve().then(() => browser.open({url:href})).catch(() => window.location.assign(href));
      }
    });
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Más tarde';
    close.style.cssText='padding:9px;background:#293938;color:#fff;border:1px solid #bca987;border-radius:5px';
    close.onclick = () => { dismissed = v; panel.remove(); };
    panel.append(title,msg,open,close);
    document.body.append(panel);
  }
  async function check(force = false) {
    if (busy || document.hidden || (!force && Date.now() - checked < 60000)) return;
    busy = true;
    const controller = new AbortController();
    const clock = setTimeout(() => controller.abort(), 6500);
    try {
      const result = await fetch(releases,{cache:'no-cache',signal:controller.signal});
      if (!result.ok) return;
      const rows = await result.json();
      if (!Array.isArray(rows)) return;
      checked = Date.now();
      const eligible = [];
      for (const row of rows) {
        if (!row || row.draft !== false || !version(row.tag_name) || !row.tag_name.startsWith('v') || compare(version(row.tag_name),version(current)) <= 0 || !Array.isArray(row.assets)) continue;
        const v = row.tag_name.slice(1), name = 'Newen-Araucania-'+v+'-beta-debug.apk';
        const href = base+row.tag_name+'/'+name;
        if (row.assets.some(a => a?.state === 'uploaded' && a.name === name && a.browser_download_url === href)) eligible.push({v,href});
      }
      eligible.sort((a,b) => compare(version(b.v),version(a.v)));
      if (eligible[0]) show(eligible[0].v, eligible[0].href);
    } catch (_) {
      // Checking must never interrupt startup, offline play, or saves.
    } finally {
      clearTimeout(clock);
      busy = false;
    }
  }
  setTimeout(() => check(), 1500);
  document.addEventListener('visibilitychange', () => {if (!document.hidden) check();});
  window.addEventListener('online', () => check(true));
  setInterval(() => check(), 15 * 60 * 1000);
})();
