(() => {
  for (const img of document.querySelectorAll(".photo img, .guide-art img, .directory img")) {
    const discard = () => (img.closest(".photo") || img).remove();
    const ready = () => {
      if (img.naturalWidth < 60 || img.naturalHeight < 60) {
        discard();
        return;
      }
      img.classList.toggle("banner", img.naturalWidth > 3 * img.naturalHeight);
      img.classList.add("loaded");
    };
    if (img.complete) ready();
    else {
      img.addEventListener("load", ready, { once: true });
      img.addEventListener("error", discard, { once: true });
    }
  }

  const times = Array.from(document.querySelectorAll("time[datetime]"), el => ({
    el, ms: Date.parse(el.dateTime), absolute: el.textContent,
  }));
  function refreshTimes() {
    const now = Date.now();
    for (const { el, ms, absolute } of times) {
      const minutes = Math.max(0, Math.floor((now - ms) / 60000));
      el.title = absolute;
      el.textContent = minutes < 60 ? minutes + "m ago"
        : minutes < 1440 ? Math.floor(minutes / 60) + "h ago" : absolute.split(",")[0];
    }
  }
  refreshTimes();
  if (times.length) setInterval(refreshTimes, 60000);

  const theme = document.querySelector("#theme");
  if (theme) {
    const root = document.documentElement;
    const system = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => theme.setAttribute("aria-pressed", root.dataset.theme
      ? root.dataset.theme === "dark" : system.matches);
    try {
      const saved = localStorage.getItem("ha-theme");
      if (["light", "dark"].includes(saved)) root.dataset.theme = saved;
    } catch {}
    sync();
    if (system.addEventListener) system.addEventListener("change", sync);
    else system.addListener(sync);
    theme.hidden = false;
    theme.onclick = () => {
      root.dataset.theme = theme.getAttribute("aria-pressed") === "true" ? "light" : "dark";
      sync();
      try { localStorage.setItem("ha-theme", root.dataset.theme); } catch {}
    };
  }

  const menu = document.querySelector("#menu");
  if (menu) {
    const nav = document.querySelector("#sections");
    const inside = target => menu.contains(target) || nav.contains(target);
    const close = () => menu.setAttribute("aria-expanded", "false");
    menu.hidden = false;
    menu.addEventListener("click", () => {
      menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("click", event => {
      if (!inside(event.target) || nav.contains(event.target.closest("a"))) close();
    });
    // WebKit may blur the trigger without focusing the tapped link.
    const closeOutside = event => {
      if (!inside(event.target)) close();
    };
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        close();
        menu.focus();
      }
    });
  }

  // Old dashboard bookmarks linked directly to topic sections.
  const topic = location.hash.slice(1);
  if (topic && location.protocol !== "file:" && !location.search) {
    const link = Array.from(document.querySelectorAll("[data-filter]")).find(a => a.dataset.filter === topic);
    if (link) location.replace(link.href);
  }

  const current = document.querySelector("[data-filter][aria-current]");
  if (current && current.offsetLeft + current.offsetWidth > current.parentElement.clientWidth) {
    current.parentElement.scrollLeft = current.offsetLeft - 24;
  }

  for (const rail of document.querySelectorAll(".filters")) {
    const syncFade = () => rail.classList.toggle("more-right",
      rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 1);
    syncFade();
    rail.addEventListener("scroll", syncFade, { passive: true });
    window.addEventListener("resize", syncFade);
  }

  const guideFilters = document.querySelector(".guide-filters");
  if (guideFilters) {
    const cards = document.querySelectorAll("[data-guide]");
    const buttons = guideFilters.querySelectorAll("button");
    const more = document.querySelector(".guide-more");
    if (more) {
      more.hidden = false;
      const grid = document.querySelector("#guide-grid");
      grid.classList.add("limited");
      more.onclick = () => {
        const limited = grid.classList.toggle("limited");
        more.setAttribute("aria-expanded", !limited);
        more.textContent = limited ? `Show all ${cards.length} guides` : "Show fewer guides";
      };
    }
    guideFilters.hidden = false;
    for (const button of buttons) {
      button.onclick = () => {
        const topic = button.dataset.guideFilter;
        if (more) {
          more.hidden = !!topic;
          document.querySelector("#guide-grid").classList.toggle("limited",
            !topic && more.getAttribute("aria-expanded") === "false");
        }
        for (const card of cards) card.hidden = !!topic && card.dataset.guide !== topic;
        for (const choice of buttons) choice.setAttribute("aria-pressed", choice === button);
      };
    }
  }
})();
