/* ==========================================================
   MAX.OS — project browser
   ----------------------------------------------------------
   Used by work/bachelor-projects/ and work/personal-projects/.
   Reads the projects from js/data/projects.js and renders them
   into an element like:

     <div data-project-grid data-collection="bachelor" data-layout="grid"></div>

   data-layout="grid"  → cards (bachelor projects)
   data-layout="bench" → workbench rows with status (personal)

   Opening a project maximizes its window with a window-sized
   version of the page shutter: it closes, the page makes way for
   the project behind it, and it opens on the project. Only the
   menubar stays. Back / × / Esc / the browser's back button close
   it the same way.

   The window shows the whole project at once:
   - left: a collage of all pictures. The layout is calculated
     from the shapes of the pictures, so every picture is shown
     whole, nothing is cropped and there are no empty bars.
   - right: title, intro and the sections as fold-outs (the first
     one starts open; opening another closes it).
   Click a picture and the others step aside while it grows to
   fill the picture area; ‹ › / ← → (or swipe) flip, click it or
   Esc to go back. Only the photos are cut out of the CRT layer.
   The URL gets ?project=<id>, so you can link to a project.
   ========================================================== */

(() => {
  const { root, shutter, rectOf, clearGlass } = window.MAXOS;
  const mount = document.querySelector("[data-project-grid]");
  if (!mount || !window.MAXOS_PROJECTS) return;

  const GAP = 10; // space between pictures in the collage (px)
  const TEXT_MIN = 420; // narrowest the text column may get (px)
  const TEXT_IDEAL = 460; // what the collage tries to leave for text (px)

  const collection = mount.dataset.collection;
  const layout = mount.dataset.layout || "grid";
  const projects = window.MAXOS_PROJECTS[collection] || [];
  const byId = Object.fromEntries(projects.map((p) => [p.id, p]));

  const FILTER_LABELS = { project: "Semester projects", course: "Courses" };
  const STATUS_CLASS = { shipped: "is-shipped", "in progress": "is-progress", idea: "is-idea" };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = () => window.matchMedia("(max-width: 860px)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const src = (path) => (/^(https?:)?\/\//.test(path) ? path : root + path);
  const pad = (n) => String(n).padStart(2, "0");
  const paragraphs = (text) =>
    (Array.isArray(text) ? text : [text]).map((t) => `<p>${esc(t)}</p>`).join("");

  /* ---------- cards ---------- */

  function thumbHTML(p) {
    const cover = p.thumb || p.images?.[0]?.src;
    if (!cover) return `<span class="bench-thumb-text">${esc(p.title)}</span>`;
    return `<img src="${src(cover)}" alt="" loading="lazy" decoding="async">`;
  }

  function cardHTML(p, i) {
    return `
      <article class="card" style="--i:${i}" data-id="${p.id}">
        <div class="card-bar"><span>card_${pad(i + 1)}</span><span>${esc(p.category)}</span></div>
        <div class="card-thumb">${thumbHTML(p)}</div>
        <div class="card-body">
          <h2 class="card-title"><button class="card-open" type="button" data-open="${p.id}" aria-haspopup="dialog">${esc(p.title)}</button></h2>
          <p class="card-summary">${esc(p.summary)}</p>
        </div>
      </article>`;
  }

  function benchHTML(p, i) {
    return `
      <article class="bench-row" style="--i:${i}" data-id="${p.id}">
        <div class="bench-thumb">${thumbHTML(p)}</div>
        <div class="bench-info">
          <p class="system-label">${esc(p.file)} · ${esc(p.category)}</p>
          <h2 class="bench-title"><button class="card-open" type="button" data-open="${p.id}" aria-haspopup="dialog">${esc(p.title)}</button></h2>
          <p class="bench-summary">${esc(p.summary)}</p>
        </div>
        <div class="bench-side">
          <span class="status ${STATUS_CLASS[p.status] || ""}">${esc(p.status || "")}</span>
        </div>
      </article>`;
  }

  function render(filter = "all") {
    const list = projects.filter((p) => filter === "all" || p.kind === filter);
    mount.innerHTML = list.map(layout === "bench" ? benchHTML : cardHTML).join("");
  }

  mount.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-open]");
    if (btn) toggleProject(btn.dataset.open);
  });

  /* ---------- filters ---------- */

  const filterBar = document.querySelector("[data-filters]");
  if (filterBar) {
    const kinds = [...new Set(projects.map((p) => p.kind).filter(Boolean))];
    const options = [["all", "All", projects.length]].concat(
      kinds.map((k) => [k, FILTER_LABELS[k] || k, projects.filter((p) => p.kind === k).length])
    );
    filterBar.innerHTML = options
      .map(
        ([value, label, count], i) =>
          `<button class="filter-btn" type="button" data-filter="${value}" aria-pressed="${i === 0}">${esc(label)}<span class="count">${count}</span></button>`
      )
      .join("");

    filterBar.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-filter]");
      if (!btn) return;
      filterBar.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      render(btn.dataset.filter);
    });
  }

  /* ---------- collage layout ----------
     Tries every way to split the pictures into rows (and, for up
     to 5 pictures, every order). For a fixed height, each option
     has exactly one width where all rows fill edge to edge. The
     option that comes closest to the target width wins. */

  function permutations(list) {
    if (list.length <= 1) return [list];
    return list.flatMap((item, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [item, ...rest]));
  }

  function rowSplits(order) {
    const n = order.length;
    const out = [];
    for (let mask = 0; mask < 1 << (n - 1); mask++) {
      const rows = [[order[0]]];
      for (let i = 1; i < n; i++) {
        if (mask & (1 << (i - 1))) rows.push([order[i]]);
        else rows[rows.length - 1].push(order[i]);
      }
      out.push(rows);
    }
    return out;
  }

  // mode "height": H is fixed, find the width. mode "width": W is fixed, find the height.
  function planCollage(ratios, { mode, W, H, target, min, max }) {
    const n = ratios.length;
    const ids = ratios.map((_, i) => i);
    const orders = n <= 5 ? permutations(ids) : [ids];
    let best = null;

    for (const order of orders) {
      const moved = order.reduce((sum, id, i) => sum + (id !== i ? 1 : 0), 0);
      for (const rows of rowSplits(order)) {
        if (rows.length > 3) continue;
        const sums = rows.map((r) => r.reduce((s, id) => s + ratios[id], 0));
        let width;
        let height;
        if (mode === "height") {
          const inv = sums.reduce((s, S) => s + 1 / S, 0);
          const gapTerm = rows.reduce((s, r, j) => s + (GAP * (r.length - 1)) / sums[j], 0);
          width = (H - GAP * (rows.length - 1) + gapTerm) / inv;
          height = H;
        } else {
          width = W;
          height = rows.reduce((s, r, j) => s + (W - GAP * (r.length - 1)) / sums[j], 0) + GAP * (rows.length - 1);
        }
        const rowHeights = rows.map((r, j) => (width - GAP * (r.length - 1)) / sums[j]);
        const size = mode === "height" ? width : height;

        let score = Math.abs(size - target) / target;
        if (size < min) score += ((min - size) / target) * 3;
        if (size > max) score += ((size - max) / target) * 3;
        const minRow = Math.min(...rowHeights) / height;
        if (minRow < 0.24) score += (0.24 - minRow) * 6;
        const minTile = Math.min(...rows.flatMap((r, j) => r.map((id) => (rowHeights[j] * ratios[id]) / width)));
        if (minTile < 0.22) score += (0.22 - minTile) * 4;
        score += moved * 0.02 + (order[0] !== 0 ? 0.08 : 0);

        if (!best || score < best.score) best = { score, rows, sums, width, height, rowHeights };
      }
    }

    const tiles = [];
    let y = 0;
    best.rows.forEach((r, j) => {
      let x = 0;
      const h = best.rowHeights[j];
      r.forEach((id, k) => {
        const w = k === r.length - 1 ? best.width - x : h * ratios[id];
        tiles[id] = { x, y, w, h };
        x += w + GAP;
      });
      y += h + GAP;
    });
    return { width: best.width, height: best.height, tiles };
  }

  /* ---------- the project window (opens maximized) ---------- */

  const GROW_MS = 220; // a picture growing / shrinking in the window
  const BAR_H = 46; // room under an enlarged picture for ‹ 01 / 04 ›

  const ICON = {
    prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M10 2L4 8l6 6 1.4-1.4L6.8 8l4.6-4.6z"/></svg>',
    next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M6 2L4.6 3.4 9.2 8l-4.6 4.6L6 14l6-6z"/></svg>',
  };

  const page = document.querySelector("main") || mount.parentElement;
  const html = document.documentElement;
  const host = document.createElement("div");
  host.className = "pd-max";
  host.hidden = true;
  host.innerHTML = `
    <article class="window project-window" role="dialog" aria-labelledby="pdTitle">
      <div class="window-bar">
        <div class="window-controls" aria-hidden="true"><span></span><span></span><span></span></div>
        <p class="title" data-pd="file">project.txt</p>
        <div class="bar-end"><button class="win-close" type="button" data-pd-close aria-label="Close project">×</button></div>
      </div>
      <div class="project-layout" data-pd="layout">
        <section class="pd-media" data-pd="media" aria-label="Pictures">
          <div class="pd-collage" data-pd="collage">
            <div class="pd-tiles" data-pd="tiles"></div>
            <div class="pd-big" data-pd="big" hidden>
              <button class="pd-photo" type="button" data-pd="photo" aria-label="Back to all pictures"><img alt=""></button>
              <div class="pd-bar" data-pd="bar" hidden>
                <button class="pd-step" type="button" data-step="-1" aria-label="Previous picture">${ICON.prev}</button>
                <span class="pd-count" data-pd="count">01 / 01</span>
                <button class="pd-step" type="button" data-step="1" aria-label="Next picture">${ICON.next}</button>
              </div>
            </div>
          </div>
        </section>
        <section class="pd-text">
          <div class="pd-text-inner">
            <p class="pd-category" data-pd="category"></p>
            <h2 id="pdTitle" tabindex="-1" data-pd="title"></h2>
            <p class="pd-lead" data-pd="lead"></p>
            <div class="pd-sections" data-pd="sections"></div>
            <div class="pd-links" data-pd="links"></div>
          </div>
        </section>
      </div>
    </article>`;
  page.after(host);

  const win = host.querySelector(".project-window");
  const $ = (name) => host.querySelector(`[data-pd="${name}"]`);
  const ui = Object.fromEntries(
    ["file", "layout", "media", "collage", "tiles", "big", "photo", "bar", "count", "category", "title", "lead", "sections", "links"].map(
      (n) => [n, $(n)]
    )
  );
  const photoImg = ui.photo.querySelector("img");

  let current = null;
  let currentCard = null;
  let ratios = [];
  let busy = false;
  let pushed = false; // did we add the ?project= history entry ourselves?
  let needSync = false;
  let glassOn = false; // photos cut out of the CRT layer (only while the window is fully open)
  let focused = -1; // index of the enlarged picture, -1 = all pictures
  let moving = false;

  const cardOf = (id) => mount.querySelector(`[data-id="${id}"]`);
  const ratioOf = (img) => (img.w && img.h ? img.w / img.h : null);
  const tiles = () => [...ui.tiles.querySelectorAll(".pd-tile")];
  const images = () => current?.images || [];

  async function ratiosFor(p) {
    return Promise.all(
      (p.images || []).map(
        (img) =>
          ratioOf(img) ||
          new Promise((resolve) => {
            const probe = new Image();
            probe.onload = () => resolve(probe.naturalWidth / probe.naturalHeight || 1);
            probe.onerror = () => resolve(4 / 3);
            probe.src = src(img.src);
          })
      )
    );
  }

  /* ---------- clear glass: only the photos skip the CRT layer ---------- */

  function setGlass(on) {
    glassOn = on;
    const frame = ui.collage.querySelector("iframe");
    if (frame) clearGlass(frame, on);
    tiles().forEach((t) => clearGlass(t, on && focused < 0));
    clearGlass(ui.photo, on && focused >= 0);
  }

  /* ---------- layout ---------- */

  function layoutCollage() {
    if (!current || host.hidden) return;
    const cs = getComputedStyle(ui.media);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);

    if (current.embed) {
      if (narrow()) ui.layout.style.removeProperty("--media-w");
      else {
        const H = ui.layout.clientHeight - padY;
        const w = Math.min(H * 0.72, ui.layout.clientWidth - TEXT_MIN - padX);
        ui.layout.style.setProperty("--media-w", `${Math.round(w + padX)}px`);
      }
      return;
    }

    if (!ratios.length) return;
    let plan;
    if (narrow()) {
      ui.layout.style.removeProperty("--media-w");
      const W = ui.media.clientWidth - padX;
      const target = Math.min(W * 1.05, window.innerHeight * 0.62);
      plan = planCollage(ratios, { mode: "width", W, target, min: W * 0.55, max: window.innerHeight * 0.75 });
    } else {
      const H = ui.layout.clientHeight - padY;
      const total = ui.layout.clientWidth;
      const max = total - TEXT_MIN - padX;
      plan = planCollage(ratios, { mode: "height", H, target: total - TEXT_IDEAL - padX, min: total * 0.4, max });
      if (plan.width > max) {
        const f = max / plan.width;
        plan.width *= f;
        plan.height *= f;
        plan.tiles.forEach((t) => Object.keys(t).forEach((k) => (t[k] *= f)));
      }
      ui.layout.style.setProperty("--media-w", `${Math.round(plan.width + padX)}px`);
    }

    ui.collage.style.width = `${plan.width}px`;
    ui.collage.style.height = `${plan.height}px`;
    tiles().forEach((tile, i) => {
      const t = plan.tiles[i];
      Object.assign(tile.style, { left: `${t.x}px`, top: `${t.y}px`, width: `${t.w}px`, height: `${t.h}px` });
    });
    if (focused >= 0 && !moving) placePhoto(bigRect(focused));
  }

  new ResizeObserver(() => layoutCollage()).observe(ui.layout);

  function fill(p) {
    ui.file.textContent = p.file;
    ui.category.textContent = [p.category, p.status].filter(Boolean).join(" · ");
    ui.title.textContent = p.title;
    ui.lead.textContent = p.lead || "";
    ui.sections.innerHTML = (p.sections || [])
      .map(
        (s, i) =>
          `<details class="pd-acc" name="pd-sections"${i === 0 ? " open" : ""}><summary>${esc(s.title)}</summary><div class="pd-acc-body">${paragraphs(
            s.text
          )}</div></details>`
      )
      .join("");
    ui.links.innerHTML = (p.links || [])
      .map((l) => `<a class="btn btn--ink" href="${esc(src(l.href))}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`)
      .join("");

    win.classList.toggle("has-embed", Boolean(p.embed));
    ui.tiles.innerHTML = p.embed
      ? `<iframe src="${esc(src(p.embed))}" title="${esc(p.title)} live preview" loading="lazy"></iframe>`
      : (p.images || [])
          .map(
            (img, i) =>
              `<button class="pd-tile" type="button" data-index="${i}" aria-label="Enlarge picture ${i + 1}${
                img.caption ? `: ${esc(img.caption)}` : ""
              }"><img src="${src(img.src)}" alt="" decoding="async"></button>`
          )
          .join("");
    ui.collage.style.width = "";
    ui.collage.style.height = "";
    ui.layout.scrollTop = 0;
    ui.layout.querySelector(".pd-text").scrollTop = 0;
  }

  /* ---------- one picture enlarged inside the window ---------- */

  // where an enlarged picture goes: as big as the picture area allows,
  // centred together with the ‹ 01 / 04 › bar right under it
  function bigRect(i) {
    const r = ratios[i] || 4 / 3;
    const bar = images().length > 1 ? BAR_H : 0;
    const W = ui.collage.clientWidth;
    const H = ui.collage.clientHeight - bar;
    let w = W;
    let h = W / r;
    if (h > H) {
      h = H;
      w = H * r;
    }
    return { x: (W - w) / 2, y: (H - h) / 2, w, h };
  }

  const tileRect = (tile) => ({ x: tile.offsetLeft, y: tile.offsetTop, w: tile.offsetWidth, h: tile.offsetHeight });

  function placePhoto(r) {
    Object.assign(ui.photo.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
    ui.bar.style.top = `${r.y + r.h + 14}px`;
  }

  function showPicture(i) {
    const list = images();
    focused = (i + list.length) % list.length;
    photoImg.src = src(list[focused].src);
    photoImg.alt = `${current.title}, picture ${focused + 1} of ${list.length}${list[focused].caption ? `: ${list[focused].caption}` : ""}`;
    ui.count.textContent = `${pad(focused + 1)} / ${pad(list.length)}`;
  }

  async function enlarge(i) {
    const tile = tiles()[i];
    if (!tile || moving || focused >= 0) return;
    moving = true;
    tiles().forEach((t) => clearGlass(t, false));
    showPicture(i);
    placePhoto(tileRect(tile));
    ui.bar.hidden = true;
    ui.big.hidden = false;
    ui.media.classList.add("is-focused");
    void ui.photo.offsetWidth;
    if (!reduce) ui.photo.classList.add("is-moving");
    placePhoto(bigRect(i));
    await wait(GROW_MS);
    ui.photo.classList.remove("is-moving");
    ui.bar.hidden = images().length < 2;
    if (glassOn) clearGlass(ui.photo);
    (ui.bar.hidden ? ui.photo : ui.bar.querySelector('[data-step="1"]')).focus({ preventScroll: true });
    moving = false;
  }

  async function shrink({ instant = false } = {}) {
    if (focused < 0 || (moving && !instant)) return;
    const tile = tiles()[focused];
    clearGlass(ui.photo, false);
    ui.bar.hidden = true;
    if (!instant && !reduce && tile) {
      moving = true;
      ui.photo.classList.add("is-moving");
      placePhoto(tileRect(tile));
      await wait(GROW_MS);
      ui.photo.classList.remove("is-moving");
      moving = false;
    }
    ui.big.hidden = true;
    ui.media.classList.remove("is-focused");
    focused = -1;
    if (glassOn) tiles().forEach((t) => clearGlass(t));
    if (!instant) tile?.focus({ preventScroll: true });
  }

  function step(delta) {
    if (focused < 0 || moving) return;
    showPicture(focused + delta);
    placePhoto(bigRect(focused));
  }

  ui.tiles.addEventListener("click", (event) => {
    const tile = event.target.closest("[data-index]");
    if (tile) enlarge(Number(tile.dataset.index));
  });
  ui.photo.addEventListener("click", () => shrink());
  host.querySelectorAll("[data-step]").forEach((btn) => btn.addEventListener("click", () => step(Number(btn.dataset.step))));

  // swipe on phones
  let touchX = null;
  ui.photo.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  ui.photo.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) {
      e.preventDefault(); // a swipe is not a tap
      step(dx < 0 ? 1 : -1);
    }
    touchX = null;
  });

  /* ---------- open / close ---------- */

  function setUrl(id, mode) {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("project", id);
    else url.searchParams.delete("project");
    history[mode === "push" ? "pushState" : "replaceState"]({ project: id || null }, "", url);
  }

  // when the page comes back, the card you opened should be on screen
  function bringIntoView(card) {
    const r = card.getBoundingClientRect();
    const top = 8 + 52 + 16;
    const bottom = window.innerHeight - 16;
    if (r.top >= top && r.bottom <= bottom) return;
    const y = window.scrollY + r.top - Math.max(top, (window.innerHeight - r.height) / 2);
    window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
  }

  function afterBusy() {
    busy = false;
    if (needSync) {
      needSync = false;
      syncToUrl();
    }
  }

  async function openProject(id, { animate = true, push = true } = {}) {
    const p = byId[id];
    if (!p) return;
    if (busy) {
      needSync = true;
      return;
    }
    busy = true;
    current = p;
    currentCard = cardOf(id);
    ratios = (p.images || []).map(ratioOf);
    if (ratios.some((r) => !r)) ratios = [];
    shrink({ instant: true });
    fill(p);

    // lay the window out (still invisible) so the shutter knows where it goes
    win.classList.remove("is-shown");
    host.hidden = false;
    html.classList.add("pd-open");
    layoutCollage();

    // the shutter closes there; behind it the page goes and the project comes
    const show = () => {
      page.classList.add("is-gone");
      win.classList.add("is-shown");
      if (push) {
        setUrl(id, "push");
        pushed = true;
      }
    };
    if (animate) await shutter(rectOf(host), show); // the whole area under the menubar, so the page swap stays hidden
    else show();

    setGlass(true);
    ui.title.focus({ preventScroll: true });

    if (!ratios.length) {
      ratios = await ratiosFor(p);
      if (current === p) layoutCollage();
    }
    afterBusy();
  }

  async function closeProject({ animate = true } = {}) {
    if (!current) return;
    if (busy) {
      needSync = true;
      return;
    }
    busy = true;
    const card = currentCard?.isConnected ? currentCard : null;
    setGlass(false);

    // the shutter closes over the project; behind it the page comes back
    const hide = () => {
      shrink({ instant: true });
      win.classList.remove("is-shown");
      if (card) bringIntoView(card);
      page.classList.remove("is-gone");
    };
    if (animate) await shutter(rectOf(host), hide);
    else hide();

    host.hidden = true;
    html.classList.remove("pd-open");
    card?.querySelector("[data-open]")?.focus({ preventScroll: true });
    current = null;
    currentCard = null;
    afterBusy();
  }

  // close from the window (×, Esc, menubar Back): undo our history entry if we made one
  function requestClose() {
    if (!current) return;
    if (busy) {
      needSync = true;
      if (pushed) {
        pushed = false;
        history.back();
      } else setUrl(null, "replace");
      return;
    }
    if (pushed) {
      pushed = false;
      history.back(); // popstate does the closing
    } else {
      setUrl(null, "replace");
      closeProject();
    }
  }

  function toggleProject(id) {
    if (busy) return;
    if (current?.id === id) requestClose();
    else if (!current) openProject(id);
  }

  // make the window match the URL (browser back / forward)
  function syncToUrl() {
    if (busy) {
      needSync = true;
      return;
    }
    const id = new URLSearchParams(window.location.search).get("project");
    if (id && byId[id]) {
      if (current?.id === id) return;
      if (current) {
        closeProject({ animate: false }).then(() => openProject(id, { push: false }));
      } else openProject(id, { push: false });
      pushed = history.state?.project === id;
    } else if (current) {
      pushed = false;
      closeProject();
    }
  }

  window.addEventListener("popstate", syncToUrl);

  win.querySelector("[data-pd-close]").addEventListener("click", requestClose);

  // the menubar's Back button closes the project first
  document.addEventListener(
    "click",
    (event) => {
      if (!current || !event.target.closest(".menu-back")) return;
      event.preventDefault();
      event.stopPropagation();
      requestClose();
    },
    true
  );

  // the page behind is gone: the wheel only scrolls what's in the window
  host.addEventListener(
    "wheel",
    (event) => {
      for (let el = event.target; el && el !== host; el = el.parentElement) {
        const oy = getComputedStyle(el).overflowY;
        if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) return;
      }
      event.preventDefault();
    },
    { passive: false }
  );

  // keys: ← → flip an enlarged picture, Esc shrinks it, then closes the window
  document.addEventListener("keydown", (event) => {
    if (!current || event.defaultPrevented) return;
    if (event.key === "Escape") {
      if (focused >= 0) shrink();
      else requestClose();
    } else if (focused >= 0 && event.key === "ArrowLeft") step(-1);
    else if (focused >= 0 && event.key === "ArrowRight") step(1);
  });

  /* ---------- start ---------- */

  render();
  const fromUrl = new URLSearchParams(window.location.search).get("project");
  if (fromUrl && byId[fromUrl]) {
    // let the page settle (and the page shutter open) before opening
    pushed = false;
    setTimeout(() => openProject(fromUrl, { push: false }), reduce ? 0 : 450);
  }

  window.MAXOS.openProject = (id) => toggleProject(id);
  window.MAXOS.closeProject = () => requestClose();
})();
