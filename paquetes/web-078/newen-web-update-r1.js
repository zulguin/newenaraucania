/* Newen Survival Web: notice only; never reloads a running game, nor writes saves. */
(() => {
  "use strict";
  const shell = document.documentElement;
  const selected = Number(shell.dataset.newenWebBuild);
  const visibleBuild = `.${String(selected).padStart(3, "0")}`;
  const targetBuild = new URL(location.href).searchParams.get("actualizar");
  const current = document.getElementById("newen-build");
  const status = document.getElementById("newen-release-status");
  const ready = document.getElementById("newen-release-open");
  const check = document.getElementById("newen-release-check");
  const gate = document.getElementById("newen-release-gate");
  const gateText = document.getElementById("newen-release-gate-text");
  const headline = document.querySelector("#newen-release-details summary");
  const start = document.getElementById("newen-release-start");
  const again = document.getElementById("newen-release-retry");

  const valid = n => Number.isSafeInteger(n) && n >= 1 && n <= 999999;
  const want = targetBuild === null ? null : Number(targetBuild);
  const gateRequested = want !== null && /^\d{1,6}$/.test(targetBuild) && valid(want);
  const canStart = valid(selected) && (!gateRequested || selected >= want);
  let engineLoaded = false;
  let starting = false;
  let pending = false;

  current.textContent = valid(selected) ? `Web ${visibleBuild}` : "Compilación sin identificar";
  const sameIndex = (id, retry = false) => {
    // Do not use any URL from the bulletin. Use this exact pathname and origin.
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set("actualizar", String(id));
    if (retry) url.searchParams.set("intento", String(Date.now()));
    return url.href;
  };
  if (gateRequested) {
    gate.hidden = false;
    if (!canStart) {
      gateText.textContent = "La partida aún no se abrió. La versión anunciada todavía no llegó a esta página. Puedes reintentar o consultar el sitio oficial.";
      again.href = sameIndex(want, true);
      again.hidden = false;
    } else {
      gateText.textContent = "En la otra pestaña, usa Pausa → Guardar y volver al inicio. Si no aparece un error de guardado, cierra esa pestaña y abre el juego aquí.";
    }
  }
  window.NewenWebLaunch = fn => {
    if (!canStart) return;
    const play = () => { engineLoaded = true; starting = false; gate.hidden = true; fn(); };
    const tryStart = () => {
      if (engineLoaded || starting) return;
      if (!navigator.locks || typeof navigator.locks.request !== "function") { play(); return; }
      starting = true;
      void navigator.locks.request("newen-3d-playing-tab-v1", { ifAvailable: true }, lock => {
        if (!lock) {
          starting = false;
          gate.hidden = false;
          gateText.textContent = "Hay otra pestaña con Newen abierto. Allí usa Pausa → Guardar y volver al inicio, confirma que no hubo un error, cierra la pestaña y vuelve aquí.";
          start.hidden = false;
          return;
        }
        play();
        // The browser releases when the document goes away; no forced closing.
        return new Promise(() => {});
      }).catch(() => {
        if (engineLoaded) return;
        starting = false;
        gate.hidden = false;
        gateText.textContent = "Este navegador no pudo comprobar si hay otra partida abierta. Cierra las otras pestañas de Newen antes de abrir el juego.";
        start.hidden = false;
        start.onclick = play;
      });
    };
    start.hidden = false;
    start.onclick = tryStart;
    if (!gateRequested) tryStart();
  };
  async function probe() {
    if (pending) return;
    pending = true;
    check.disabled = true;
    status.textContent = "Buscando actualización…";
    headline.textContent = "Versión web";
    ready.hidden = true;
    ready.removeAttribute("href");
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6500);
    try {
      if (!valid(selected)) throw new Error();
      const url = new URL("../web-version.json", location.href);
      const resp = await fetch(url, { cache: "no-store", credentials: "same-origin", redirect: "error", signal: ctrl.signal });
      if (!resp.ok) throw new Error();
      const text = await resp.text();
      if (text.length > 1024) throw new Error();
      const release = JSON.parse(text);
      if (release === null || Array.isArray(release) || release.schema !== 1 ||
          release.channel !== "newen-3d-web" || release.state !== "ready" ||
          !valid(release.build)) throw new Error();
      if (release.build > selected) {
        headline.textContent = "Hay actualización";
        status.textContent = `Web .${String(release.build).padStart(3, "0")} disponible. No se cerrará tu juego.`;
        ready.href = sameIndex(release.build);
        ready.hidden = false;
      } else if (release.build === selected) {
        status.textContent = "Coincide con la versión web publicada.";
      } else {
        status.textContent = "Esta compilación es más nueva que la anunciada.";
      }
    } catch (_) {
      status.textContent = "No se pudo comprobar. Reintenta o visita el sitio oficial.";
    } finally {
      clearTimeout(timer);
      pending = false;
      check.disabled = false;
    }
  }
  check.addEventListener("click", probe);
  // No silent upgrade or repeated version downloads.
  void probe();
  setInterval(() => { if (document.visibilityState === "visible") void probe(); }, 120000);
})();
