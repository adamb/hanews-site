(() => {
  for (const img of document.querySelectorAll(".photo img, .guide-art img, .directory img")) {
    const ready = () => {
      if (img.naturalWidth < 60 || img.naturalHeight < 60) {
        img.remove();
        return;
      }
      img.classList.toggle("banner", img.naturalWidth > 3 * img.naturalHeight);
      img.classList.add("loaded");
    };
    if (img.complete) ready();
    else {
      img.addEventListener("load", ready, { once: true });
      img.addEventListener("error", () => img.remove(), { once: true });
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

  const current = document.querySelector("[data-filter][aria-current]");
  if (current && current.offsetLeft + current.offsetWidth > current.parentElement.clientWidth) {
    current.parentElement.scrollLeft = current.offsetLeft - 24;
  }

  for (const rail of document.querySelectorAll(".v1 .filters, .v2 .jump")) {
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

  const search = document.querySelector(".search");
  if (!search) return;
  search.hidden = false;
  const input = search.querySelector("input");
  const rows = Array.from(document.querySelectorAll(".row"), row => ({
    row, text: row.textContent.toLowerCase(),
  }));
  const links = document.querySelectorAll("[data-filter]");
  const highlights = document.querySelector(".highlights");
  const initial = current?.dataset.filter || "";
  let topic = initial;
  function update() {
    const query = input.value.trim().toLowerCase();
    if (highlights) highlights.hidden = !!(topic || query);
    let count = 0;
    for (const { row, text } of rows) {
      row.hidden = (!topic && !query && row.hasAttribute("data-highlight"))
        || (topic && row.dataset.topic !== topic) || !text.includes(query);
      if (!row.hidden) count++;
    }
    document.querySelector(".results h2").textContent = (query ? "Matches" : "Latest stories") + " · " + count;
    document.querySelector("#empty").hidden = count > 0 || !query;
  }
  input.addEventListener("input", update);
  update();
  // A direct topic request only contains that topic. Other links need a full navigation.
  if (initial) return;

  function select(link) {
    topic = link.dataset.filter;
    links.forEach(a => a.removeAttribute("aria-current"));
    link.setAttribute("aria-current", "true");
    update();
  }
  window.addEventListener("popstate", () => {
    const id = new URL(location.href).searchParams.get("topic");
    select(Array.from(links).find(link => link.dataset.filter === id) || links[0]);
  });
  for (const link of links) {
    link.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.protocol !== "file:") history.replaceState(history.state, "", link.href);
      select(link);
      document.querySelector(".workspace").scrollIntoView();
    };
  }
})();
