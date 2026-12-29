/* Character-name keyboard bridge. No remote requests or changes to saves.
 * Keep Godot's backing-store dimensions stable while Android's keyboard
 * resizes the WebView. Place a readable real HTML input above the keyboard.
 */
(function () {
  "use strict";
  const canvas = document.getElementById("canvas");
  let active = false, releasedAt = 0, timer = 0, callback = null;
  let row = null, input = null, initial = "";
  let last = {width: 0, height: 0, ratio: 0};
  const supported = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    Boolean(window.Capacitor?.isNativePlatform?.());
  const viewport = () => ({
    width: Math.max(1, Math.round(document.documentElement.clientWidth || window.innerWidth)),
    height: Math.max(1, Math.round(document.documentElement.clientHeight || window.innerHeight)),
    ratio: window.devicePixelRatio || 1
  });
  // Some Android versions update innerHeight, others only visualViewport.
  // Never change canvas size during name entry. Ordinary rotation/resizing
  // outside the keyboard session still resizes its actual backing store.
  function resize() {
    if (active) { layout(); return; }
    if (Date.now() - releasedAt < 500) {
      clearTimeout(timer); timer = setTimeout(resize, 510); return;
    }
    const v = viewport();
    if (last.width === v.width && last.height === v.height && last.ratio === v.ratio)
      return;
    last = v;
    canvas.style.width = v.width + "px";
    canvas.style.height = v.height + "px";
    canvas.width = Math.round(v.width * v.ratio);
    canvas.height = Math.round(v.height * v.ratio);
  }
  function layout() {
    if (!row) return;
    const v = window.visualViewport;
    const width = Math.min(520, Math.max(180, (v?.width || innerWidth) - 24));
    row.style.width = width + "px";
    row.style.top = ((v?.offsetTop || 0) + 8) + "px";
    row.style.left = ((v?.offsetLeft || 0) + ((v?.width || innerWidth) - width) / 2) + "px";
  }
  function finish(value) {
    if (!active) return;
    active = false;
    releasedAt = Date.now();
    const done = callback;
    callback = null;
    row.remove();
    row = input = null;
    if (done) done(value);
    canvas.focus({preventScroll: true});
    clearTimeout(timer);
    timer = setTimeout(resize, 510);
  }
  const open = (text, maxLength, label, done) => {
    if (!supported()) return false;
    if (active) return true;
    initial = String(text);
    callback = done;
    active = true;
    row = document.createElement("form");
    row.style.cssText = "position:fixed;z-index:2147483646;display:flex;align-items:center;gap:6px;padding:8px;box-sizing:border-box;background:#102435;border:2px solid #bf9860;border-radius:8px;box-shadow:0 5px 18px #0009;touch-action:auto";
    input = document.createElement("input");
    input.type = "text";
    input.inputMode = "text";
    input.enterKeyHint = "done";
    input.autocomplete = "off";
    input.autocapitalize = "off";
    input.spellcheck = false;
    input.maxLength = Math.max(1, Number(maxLength));
    input.value = initial;
    input.setAttribute("aria-label", String(label));
    input.style.cssText = "width:0;flex:1;min-width:0;height:48px;box-sizing:border-box;padding:8px;font:600 20px system-ui;color:white;background:#07131f;border:1px solid #bf9860;border-radius:4px;";
    const ok = document.createElement("button");
    ok.type = "submit"; ok.textContent = "✓";
    ok.setAttribute("aria-label", String(label) + " ✓");
    ok.style.cssText = "font:700 20px system-ui;color:#101e24;background:#e8cb88;padding:5px 12px;border:0;border-radius:4px;";
    row.append(input, ok);
    document.body.append(row);
    layout();
    row.addEventListener("submit", event => { event.preventDefault(); finish(input.value); });
    row.addEventListener("keydown", event => {
      if (event.key === "Escape") { event.preventDefault(); finish(initial); }
      event.stopPropagation();
    });
    input.addEventListener("blur", () => {
      setTimeout(() => { if (active && !row.contains(document.activeElement)) finish(input.value); }, 80);
    });
    input.focus({preventScroll: true});
    input.select();
    return true;
  };
  window.NewenName647 = {supported, open, close: () => {if (active) finish(input.value);}, isOpen: () => active};
  window.addEventListener("resize", resize);
  window.visualViewport?.addEventListener("resize", resize);
  window.visualViewport?.addEventListener("scroll", layout);
  resize();
})();
