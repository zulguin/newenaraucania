(() => {
  "use strict";
  for (const buttons of document.querySelectorAll("[data-filters]")) {
    const grid = document.getElementById(buttons.dataset.filters);
    if (!grid) continue;
    const items = Array.from(grid.querySelectorAll("[data-faction]"));
    const choices = Array.from(buttons.querySelectorAll("button[data-show]"));
    const select = choice => {
      choices.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.show === choice)));
      items.forEach(item => item.hidden = choice !== "todos" && choice !== item.dataset.faction);
    };
    buttons.hidden = false;
    buttons.addEventListener("click", event => {
      const button = event.target.closest("button[data-show]");
      if (button && choices.includes(button)) select(button.dataset.show);
    });
    select("originarios");
  }
  const dialog = document.getElementById("gallery-viewer");
  if (dialog && typeof dialog.showModal === "function") {
    const image = dialog.querySelector("img");
    const title = dialog.querySelector("h2");
    let trigger;
    for (const link of document.querySelectorAll("a[data-gallery]")) {
      link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        trigger = link;
        image.src = link.href;
        image.alt = title.textContent = link.dataset.gallery;
        dialog.showModal();
      });
    }
    dialog.addEventListener("click", e => {
      const box = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) dialog.close();
    });
    dialog.addEventListener("close", () => {
      image.removeAttribute("src");
      if (trigger) trigger.focus({ preventScroll: true });
    });
  }
  for (const clip of document.querySelectorAll("video")) {
    clip.addEventListener("play", () => document.querySelectorAll("video").forEach(other => {
      if (other !== clip && !other.paused) other.pause();
    }));
  }
})();
(() => {
  const group=document.querySelector("[data-looks]");
  const grid=document.querySelector("[data-looks-grid]");
  if (!group || !grid) return;
  group.hidden=false;
  group.addEventListener("click", event => {
    const button=event.target.closest("button[data-look]");
    const look=button?.dataset.look;
    if (look!=="base" && look!=="gear") return;
    for (const other of group.querySelectorAll("button[data-look]")) other.setAttribute("aria-pressed",String(other===button));
    for (const image of grid.querySelectorAll("img[data-base][data-gear]")) image.src=image.dataset[look];
  });
})();
