(() => {
  "use strict";
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const mobileMenu = one("#mobileNav");
  const menuButton = one(".menu-btn");
  function closeMenu() {
    mobileMenu.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
  }
  menuButton.addEventListener("click", () => {
    mobileMenu.hidden = !mobileMenu.hidden;
    menuButton.setAttribute("aria-expanded", String(!mobileMenu.hidden));
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const dialog = one("dialog[open]");
    if (dialog) { event.preventDefault(); dialog.close(); return; }
    if (!mobileMenu.hidden) { closeMenu(); menuButton.focus(); }
  });
  window.matchMedia("(max-width:850px)").addEventListener("change", closeMenu);
  function syncTheme() {
    all("[data-theme]").forEach(el => el.setAttribute("aria-pressed", String(document.documentElement.classList.contains("asus-light"))));
  }
  syncTheme();
  all("[data-theme]").forEach(el => el.addEventListener("click", () => {
    const enabled = document.documentElement.classList.toggle("asus-light");
    try { localStorage.setItem("pls.invert", enabled ? "1" : "0"); } catch {}
    syncTheme(); closeMenu();
  }));
  all(".dialog-close").forEach(el => el.addEventListener("click", () => el.closest("dialog").close()));
  all("dialog").forEach(el => el.addEventListener("click", e => { if (e.target === el) el.close(); }));
  all("[data-info]").forEach(el => el.addEventListener("click", () => { closeMenu(); one("#siteInfo").showModal(); }));
  const search = one("#siteSearch"), input = one(".searchbox", search), hits = one(".hits", search);
  let searchIndex;
  function searchResults() {
    const q = input.value.trim().toLowerCase();
    const filtered = (searchIndex || []).filter(p => (p.name + " " + p.info).toLowerCase().includes(q)).slice(0, q ? 24 : 6);
    hits.replaceChildren();
    for (const p of filtered) {
      const li = document.createElement("li"), link = document.createElement("a"), box = document.createElement("span");
      link.href = p.href;
      if (p.icon) { const img = document.createElement("img"); img.src = p.icon; img.alt = ""; link.append(img); }
      const title = document.createElement("b"), info = document.createElement("small");
      title.textContent = p.name; info.textContent = p.info; box.append(title, info); link.append(box); li.append(link); hits.append(li);
    }
    if (!filtered.length) {
      const li = document.createElement("li");
      li.textContent = searchIndex ? "No matches. Try an app name, game, or support topic." : "Loading products…";
      hits.append(li);
    }
  }
  all("[data-search]").forEach(el => el.addEventListener("click", async () => {
    closeMenu(); search.showModal(); input.value = ""; input.focus(); searchResults();
    if (!searchIndex) {
      try { const response = await fetch("/assets/asus/search.json"); if (!response.ok) throw Error(); searchIndex = await response.json(); }
      catch { hits.textContent = "Search is unavailable. Browse Apps or Games from the header."; return; }
    }
    searchResults();
  }));
  input.addEventListener("input", searchResults);
  input.addEventListener("keydown", e => { if (e.key === "Enter") one("a", hits)?.click(); });
  const catalogInput = one("#catalogQuery");
  if (catalogInput) {
    const filters = all("[data-filter]");
    let platform = "All";
    function updateCatalog() {
      const q = catalogInput.value.trim().toLowerCase();
      let count = 0;
      for (const card of all("#catalogCards .card")) {
        const match = platform === "All" || (platform === "Browser" ? /chrome|edge/i : new RegExp(platform, "i")).test(card.dataset.platform);
        card.hidden = !match || !card.dataset.title.toLowerCase().includes(q);
        if (!card.hidden) count++;
      }
      filters.forEach(b => b.setAttribute("aria-pressed", String(platform === b.dataset.filter)));
      const heading = filters.find(b => b.dataset.filter === platform).textContent;
      one("#catalogTitle").textContent = heading;
      document.title = heading + " · Pulse Labs Studio";
      all("[data-nav-platform]").forEach(link => {
        if (link.dataset.navPlatform === platform) link.setAttribute("aria-current","page");
        else link.removeAttribute("aria-current");
      });
      const noun = {All:"product",Browser:"Chrome extension",Android:"Android app",Windows:"Windows app"}[platform];
      one("#appCount").textContent = count + " " + noun + (count === 1 ? "" : "s");
      one("#noApps").hidden = count !== 0;
    }
    function restoreFilters() {
      const params = new URLSearchParams(location.search);
      platform = filters.find(b => b.dataset.filter === params.get("platform"))?.dataset.filter || "All";
      catalogInput.value = params.get("q") || ""; updateCatalog();
    }
    function setFilters(push) {
      const url = new URL(location.href);
      if (platform === "All") url.searchParams.delete("platform"); else url.searchParams.set("platform",platform);
      if (catalogInput.value) url.searchParams.set("q",catalogInput.value); else url.searchParams.delete("q");
      history[push ? "pushState" : "replaceState"](null,"",url); updateCatalog();
    }
    filters.forEach(b => b.addEventListener("click", () => {
      platform=b.dataset.filter; setFilters(true);
      // the list moves in on every pick, so a pick is seen even when the first apps stay the same (owner, 2026-12-24: "is just changing colors")
      const list = one("#catalogCards"); list.classList.remove("swap"); void list.offsetWidth; list.classList.add("swap");
    }));
    catalogInput.addEventListener("input", () => setFilters(false));
    window.addEventListener("popstate",restoreFilters); new MutationObserver(updateCatalog).observe(one("#catalogCards"), {childList:true}); restoreFilters();
  }
  const productLinks = all("[data-product-tab]");
  if (productLinks.length) {
    const productBar = one(".product-band");
    const sections = all("[data-panel]");
    let scrollFrame = 0;
    function markCurrentSection() {
      scrollFrame = 0;
      const barBottom = productBar.getBoundingClientRect().bottom + 24;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > barBottom) break;
        current = section;
      }
      productLinks.forEach(link => {
        if (link.dataset.productTab === current.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    function requestMark() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(markCurrentSection);
    }
    function followFragment() {
      const fragment = location.hash.slice(1);
      const alias = {proofs: "deep-dive", pro: document.getElementById("buy") ? "buy" : "overview"};
      const target = document.getElementById(alias[fragment] || fragment);
      if (target) {
        for (let node = target; node; node = node.parentElement) {
          if (node.tagName === "DETAILS") node.open = true;
        }
        requestAnimationFrame(() => target.scrollIntoView({behavior:"instant",block:"start"}));
      }
      requestMark();
    }
    window.addEventListener("hashchange",followFragment);
    window.addEventListener("scroll",requestMark,{passive:true});
    window.addEventListener("resize",requestMark);
    followFragment();
  }
  all(".compare input").forEach(el => el.addEventListener("input", () => {
    el.closest(".compare").style.setProperty("--pos", el.value+"%");
    el.setAttribute("aria-valuetext",el.value+" percent original page");
  }));
  const viewer=one("#photoViewer");
  all("[data-photo]").forEach(b => b.addEventListener("click", () => {
    const img=one("img",viewer); img.src=b.dataset.photo; img.alt=b.dataset.caption;
    one("p",viewer).textContent=b.dataset.caption; viewer.showModal();
  }));
})();
