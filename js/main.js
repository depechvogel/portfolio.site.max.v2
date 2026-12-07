/* ==========================================================
   MAX.OS — system script
   ----------------------------------------------------------
   Loaded by every page. Builds the shared parts of the OS:
   menu bar (with back button), contact window, page
   transition, CRT effect toggle, clock, icons, window
   dragging and tabs.

   Every page tells this script where it is with attributes
   on <body>:
     data-root  path back to the site root ("./", "../", "../../")
     data-nav   which menu item is active ("work", "piv", ...)
     data-app   which app this page is (used for styling)

   The back button points to the last link in the page's
   path line (max.os / work / qwiek → back goes to work).
   ========================================================== */

(() => {
  /* ---------- settings ---------- */

  const CONFIG = {
    email: "maxjanotten@gmail.com",
    linkedin: "https://www.linkedin.com/in/max-otten-81474a243",
    linkedinLabel: "max-otten",
  };

  const NAV_ITEMS = [
    { id: "work", label: "Work", href: "work/" },
    { id: "piv", label: "PI&V", href: "piv/" },
    { id: "development", label: "Development", href: "development/" },
  ];

  // page transition timing (ms) — keep in sync with css/style.css
  const SHUTTER_CLOSE = 320;
  const SHUTTER_HOLD = 220; // how long it stays shut before opening
  const SHUTTER_OPEN = 360;

  /* ---------- basics ---------- */

  const html = document.documentElement;
  const body = document.body;
  const ROOT = body.dataset.root || "./";
  const ACTIVE = body.dataset.nav || "";
  const isDesktopWidth = () => window.matchMedia("(min-width: 761px)").matches;
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // localStorage / sessionStorage can throw (private mode, embeds)
  const makeStore = (area) => ({
    get(key) {
      try {
        return window[area].getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window[area].setItem(key, value);
      } catch {
        /* ignore */
      }
    },
    remove(key) {
      try {
        window[area].removeItem(key);
      } catch {
        /* ignore */
      }
    },
  });
  const store = makeStore("localStorage");
  const session = makeStore("sessionStorage");

  /* ---------- icons ----------
     Drawn on an 88×88 grid. Straight lines stay crisp, diagonal
     lines (class "d") are drawn smooth. */

  const ICONS = {
    folder:
      '<path class="f s d" d="M10 74V24H36L48 36H76V74H10Z"/><path class="n s" d="M18 66H68" opacity=".15"/>',
    doc:
      '<path class="f s d" d="M24 10H52L66 24V76H24V10Z"/><path class="n s" d="M52 10V24H66"/><path class="n s" d="M34 38H56M34 48H56M34 58H50" opacity=".32"/>',
    photo:
      '<path class="f s d" d="M18 16H62L72 26V72H18V16Z"/><path class="n s" d="M62 16V26H72"/><rect class="n s" x="28" y="32" width="34" height="28" opacity=".22"/><path class="k d" d="M31 56L41 44L48 51L54 45L60 56Z" opacity=".38"/>',
    link:
      '<rect class="f s" x="16" y="20" width="56" height="44"/><path class="n s" d="M16 32H72"/><rect class="k" x="22" y="24" width="4" height="4" opacity=".34"/><rect class="k" x="30" y="24" width="4" height="4" opacity=".34"/><rect class="k" x="38" y="24" width="4" height="4" opacity=".34"/><path class="n s" d="M28 44H58M28 52H50" opacity=".24"/>',
    mail:
      '<rect class="f s" x="14" y="22" width="60" height="44"/><path class="n s d" d="M16 24L44 46L72 24"/>',
    cone:
      '<path class="a d" d="M38 14H50L64 70H24Z"/><path class="w d" d="M34 30H54L56 38H32ZM29.5 48H58.5L60.5 56H27.5Z"/><path class="n s d" d="M38 14H50L64 70H24Z"/><rect class="f s" x="14" y="70" width="60" height="8"/>',
  };

  function renderIcons(scope = document) {
    scope.querySelectorAll("[data-icon]:not([data-icon-ready])").forEach((el) => {
      const shape = ICONS[el.dataset.icon];
      if (!shape) return;
      el.innerHTML = `<svg viewBox="0 0 88 88" shape-rendering="crispEdges" aria-hidden="true">${shape}</svg>`;
      el.setAttribute("data-icon-ready", "");
    });
  }

  /* ---------- frame + CRT effect ---------- */

  function buildChrome() {
    const fx = document.createElement("div");
    fx.className = "fx-layer";
    fx.setAttribute("aria-hidden", "true");

    const frame = document.createElement("div");
    frame.className = "crt-frame";
    frame.setAttribute("aria-hidden", "true");

    body.append(fx, frame);
  }

  function setFx(on) {
    html.classList.toggle("fx-off", !on);
    document.querySelectorAll("[data-fx-toggle]").forEach((btn) => {
      btn.textContent = `FX: ${on ? "ON" : "OFF"}`;
      btn.setAttribute("aria-pressed", String(on));
    });
    store.set("maxos-fx", on ? "on" : "off");
  }

  /* ---------- page transition: split shutter ----------
     Leaving: two black halves close over the screen, then the
     next page loads. Arriving: the page starts closed (set by
     the tiny script in <head>) and opens right away, without
     waiting for images. */

  function navigate(url) {
    if (reducedMotion()) {
      window.location.href = url;
      return;
    }
    session.set("maxos-shutter", "1");
    html.classList.remove("shutter-in", "shutter-open");
    html.classList.add("shutter-close");
    setTimeout(() => (window.location.href = url), SHUTTER_CLOSE);
  }

  function openShutter() {
    session.remove("maxos-shutter");
    if (!html.classList.contains("shutter-in")) return;
    setTimeout(() => {
      html.classList.add("shutter-open");
      setTimeout(() => html.classList.remove("shutter-in", "shutter-open"), SHUTTER_OPEN + 40);
    }, SHUTTER_HOLD);
  }

  function wireTransitions() {
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a[href]");
      if (!link || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return;
      if (!/^https?:$/.test(url.protocol)) return;
      event.preventDefault();
      navigate(url.href);
    });

    // coming back with the browser's back button: never stay closed
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) html.classList.remove("shutter-close", "shutter-in", "shutter-open");
    });
  }

  /* ---------- menu bar ---------- */

  function buildMenubar() {
    const bar = document.querySelector("[data-menubar]");
    if (!bar) return;

    const links = NAV_ITEMS.map(
      (item) =>
        `<a class="menu-link" href="${ROOT}${item.href}"${
          item.id === ACTIVE ? ' aria-current="page"' : ""
        }>${item.label}</a>`
    ).join("");

    // back = one folder up, taken from the path line on the page
    const pathLinks = document.querySelectorAll(".path a");
    const parent = pathLinks[pathLinks.length - 1];
    const back = parent
      ? `<a class="menu-back" href="${parent.getAttribute("href")}" aria-label="Back to ${parent.textContent}"><span aria-hidden="true">←</span><span class="menu-back-text">Back</span></a>`
      : "";

    bar.innerHTML = `
      ${back}
      <a class="sys-btn" href="${ROOT}" aria-label="MAX.OS, back to the desktop">MAX.OS</a>
      <nav class="menu-nav" aria-label="Main">${links}</nav>
      <span class="menu-spacer"></span>
      <button class="menu-tool menu-tool--fx" type="button" data-fx-toggle title="Toggle the CRT screen effect">FX: ON</button>
      <button class="menu-tool menu-tool--ink" type="button" data-contact-open>Contact</button>
      <span class="menu-clock" data-clock aria-hidden="true">--:--</span>
      <button class="menu-tool menu-toggle" type="button" aria-expanded="false" aria-controls="menuDrawer" data-menu-toggle>Menu</button>
      <div class="menu-drawer" id="menuDrawer" hidden>
        <nav class="menu-nav" aria-label="Main">${links}</nav>
        <button class="menu-tool" type="button" data-fx-toggle>FX: ON</button>
      </div>
    `;

    const toggle = bar.querySelector("[data-menu-toggle]");
    const drawer = bar.querySelector(".menu-drawer");

    const setDrawer = (open) => {
      drawer.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    };

    toggle.addEventListener("click", () => setDrawer(drawer.hidden));
    document.addEventListener("click", (event) => {
      if (!drawer.hidden && !bar.contains(event.target)) setDrawer(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) setDrawer(false);
    });
    window.addEventListener("resize", () => {
      if (isDesktopWidth() && !drawer.hidden) setDrawer(false);
    });
  }

  function startClock() {
    const clock = document.querySelector("[data-clock]");
    if (!clock) return;
    const format = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });
    const tick = () => (clock.textContent = format.format(new Date()));
    tick();
    setInterval(tick, 20000);
  }

  /* ---------- window shutter ----------
     The page transition, sized to one window: two halves close
     over the rect, `swap` runs while it's shut (show or remove the
     window behind it), then they open again. rect is in viewport
     coordinates: {left, top, width, height}. */

  const WIN_SHUTTER = { close: 260, hold: 160, open: 310 }; // keep in sync with .win-shutter in style.css
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function shutter(rect, swap) {
    if (reducedMotion() || !rect) {
      await swap?.();
      return;
    }
    const el = document.createElement("div");
    el.className = "win-shutter is-closing";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = "<span></span><span></span>";
    Object.assign(el.style, {
      left: `${Math.round(rect.left)}px`,
      top: `${Math.round(rect.top)}px`,
      width: `${Math.round(rect.width)}px`,
      height: `${Math.round(rect.height)}px`,
    });
    body.append(el);
    await sleep(WIN_SHUTTER.close);
    el.className = "win-shutter is-shut";
    await swap?.();
    await sleep(WIN_SHUTTER.hold);
    el.className = "win-shutter is-opening";
    await sleep(WIN_SHUTTER.open);
    el.remove();
  }

  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };

  /* ---------- clear glass ----------
     The CRT layer (scanlines + dots) covers the whole screen.
     Photos you're meant to look at get a hole cut in it, so they
     stay sharp while everything around them keeps the effect.
     clearGlass(el) cuts a hole over el and keeps following it
     (scrolling, dragging, resizing); clearGlass(el, false) closes it. */

  const glass = new Set();
  let glassFrame = 0;
  let glassKey = "";

  function setFxMask(fx, holes) {
    const s = fx.style;
    if (!holes.length) {
      ["maskImage", "maskPosition", "maskSize", "maskRepeat", "maskComposite"].forEach((p) => {
        s[p] = "";
        s[`webkit${p[0].toUpperCase()}${p.slice(1)}`] = "";
      });
      return;
    }
    const base = fx.getBoundingClientRect();
    const full = "linear-gradient(#000 0 0)";
    const image = [full, ...holes.map(() => full)].join(", ");
    const position = ["0 0", ...holes.map((r) => `${Math.round(r.left - base.left)}px ${Math.round(r.top - base.top)}px`)].join(", ");
    const size = ["100% 100%", ...holes.map((r) => `${Math.round(r.width)}px ${Math.round(r.height)}px`)].join(", ");
    s.webkitMaskImage = s.maskImage = image;
    s.webkitMaskPosition = s.maskPosition = position;
    s.webkitMaskSize = s.maskSize = size;
    s.webkitMaskRepeat = s.maskRepeat = "no-repeat";
    // holes are merged first (add), then cut out of the full layer (exclude),
    // so overlapping holes never cancel each other out
    s.webkitMaskComposite = ["xor", ...holes.map(() => "source-over")].join(", ");
    s.maskComposite = ["exclude", ...holes.map(() => "add")].join(", ");
  }

  // a window lying on top of a photo keeps its CRT effect: cut it out of the hole
  const zOf = (el) => Number(getComputedStyle(el).zIndex) || 0;

  function coversOf(el) {
    const own = el.closest("dialog.os-window, .pd-max");
    const z = own ? zOf(own) : 0;
    return [...document.querySelectorAll("dialog.os-window[open]")]
      .filter((d) => d !== own && zOf(d) > z && getComputedStyle(d).visibility !== "hidden")
      .map((d) => d.firstElementChild.getBoundingClientRect());
  }

  function subtractRect(r, c) {
    const top = Math.max(r.top, c.top);
    const bottom = Math.min(r.bottom, c.bottom);
    const left = Math.max(r.left, c.left);
    const right = Math.min(r.right, c.right);
    if (top >= bottom || left >= right) return [r];
    const box = (l, t, rr, b) => ({ left: l, top: t, right: rr, bottom: b, width: rr - l, height: b - t });
    return [
      box(r.left, r.top, r.right, top), // above
      box(r.left, bottom, r.right, r.bottom), // below
      box(r.left, top, left, bottom), // left
      box(right, top, r.right, bottom), // right
    ].filter((p) => p.width >= 1 && p.height >= 1);
  }

  function glassTick() {
    glassFrame = 0;
    const fx = document.querySelector(".fx-layer");
    if (!fx) return;
    const holes = [];
    for (const el of glass) {
      if (!el.isConnected) {
        glass.delete(el);
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      let parts = [r];
      for (const c of coversOf(el)) parts = parts.flatMap((p) => subtractRect(p, c));
      holes.push(...parts);
    }
    const key = holes.map((r) => [r.left, r.top, r.width, r.height].map(Math.round).join(",")).join(";");
    if (key !== glassKey) {
      glassKey = key;
      setFxMask(fx, holes);
    }
    if (glass.size) glassFrame = requestAnimationFrame(glassTick);
  }

  function clearGlass(el, on = true) {
    if (!el) return;
    if (on) glass.add(el);
    else glass.delete(el);
    if (!glassFrame) glassFrame = requestAnimationFrame(glassTick);
  }

  const glassIn = (scope, on) => scope.querySelectorAll("[data-glass]").forEach((el) => clearGlass(el, on));

  /* ---------- windows (contact, portrait, ...) ----------
     <dialog class="os-dialog os-window"> opens as a normal
     window on the page: no dark overlay, draggable, click to
     bring it to the front, Esc or × to close. It zooms open
     from the button or icon that opened it.
     data-place="menu" puts it top right, under the menu bar. */

  let zTop = 120;

  function placeWindow(dialog, source) {
    const win = dialog.firstElementChild;
    const w = win.offsetWidth;
    const h = win.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const minTop = 8 + 52 + 16;
    let left;
    let top;
    if (!isDesktopWidth()) {
      left = (vw - w) / 2;
      top = minTop;
    } else if (dialog.dataset.place === "menu" || !source) {
      left = vw - w - 28;
      top = minTop;
    } else {
      const r = source.getBoundingClientRect();
      left = r.left - w - 24;
      if (left < 24) left = r.right + 24;
      top = r.top - 20;
    }
    left = Math.max(16, Math.min(left, vw - w - 16));
    top = Math.max(minTop, Math.min(top, vh - h - 16));
    dialog.style.left = `${Math.round(left)}px`;
    dialog.style.top = `${Math.round(top)}px`;
  }

  function toFront(dialog) {
    zTop += 1;
    dialog.style.zIndex = String(zTop);
  }

  async function openDialog(dialog, source = null) {
    if (!dialog) return;
    if (!dialog.classList.contains("os-window")) {
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (dialog.open) {
      if (!dialog._busy) toFront(dialog);
      return;
    }
    if (dialog._busy) return;
    dialog._busy = true;
    dialog.style.translate = "";
    dialog.classList.add("is-preparing");
    dialog.show();
    toFront(dialog);
    placeWindow(dialog, source);
    // the shutter closes where the window will be, and opens on it
    await shutter(rectOf(dialog.firstElementChild), () => dialog.classList.remove("is-preparing"));
    dialog._busy = false;
    if (!dialog.open) return;
    (dialog.querySelector("[data-close]") || dialog).focus({ preventScroll: true });
    glassIn(dialog, true); // photos inside skip the CRT layer
  }

  async function closeDialog(dialog) {
    if (!dialog || !dialog.open || dialog._busy) return;
    if (!dialog.classList.contains("os-window")) {
      dialog.close();
      return;
    }
    dialog._busy = true;
    glassIn(dialog, false);
    await shutter(rectOf(dialog.firstElementChild), () => dialog.close());
    dialog._busy = false;
  }

  function wireDialog(dialog) {
    if (dialog.dataset.wired) return;
    dialog.dataset.wired = "1";

    // modal fallback: click on the backdrop closes
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog && !dialog.classList.contains("os-window")) closeDialog(dialog);
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeDialog(dialog);
    });
    dialog.addEventListener("pointerdown", () => {
      if (dialog.classList.contains("os-window")) toFront(dialog);
    });

    dialog.querySelectorAll("[data-close]").forEach((btn) =>
      btn.addEventListener("click", () => closeDialog(dialog))
    );

    makeDraggable(dialog);
  }

  // Esc closes the front-most open window
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const open = [...document.querySelectorAll("dialog.os-window[open]")];
    if (!open.length) return;
    open.sort((a, b) => Number(b.style.zIndex || 0) - Number(a.style.zIndex || 0));
    event.preventDefault();
    closeDialog(open[0]);
  });

  // drag a window around by its title bar (desktop only)
  function makeDraggable(dialog) {
    const handle = dialog.querySelector("[data-drag-handle]");
    if (!handle) return;

    let startX = 0;
    let startY = 0;
    let baseX = 0;
    let baseY = 0;
    let dragging = false;

    handle.addEventListener("pointerdown", (event) => {
      if (!isDesktopWidth() || event.button !== 0 || event.target.closest("button, a")) return;
      dragging = true;
      dialog.classList.add("is-dragging");
      const [x = "0px", y = "0px"] = (dialog.style.translate || "").split(" ");
      baseX = parseFloat(x) || 0;
      baseY = parseFloat(y) || 0;
      startX = event.clientX;
      startY = event.clientY;
      handle.setPointerCapture(event.pointerId);
    });

    handle.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const dx = baseX + event.clientX - startX;
      const dy = baseY + event.clientY - startY;
      dialog.style.translate = `${dx}px ${dy}px`;
    });

    const stop = () => {
      dragging = false;
      dialog.classList.remove("is-dragging");
    };
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  }

  /* ---------- contact window ---------- */

  let contactDialog = null;

  function buildContact() {
    const dialog = document.createElement("dialog");
    dialog.className = "os-dialog os-window";
    dialog.id = "contactDialog";
    dialog.dataset.place = "menu";
    dialog.setAttribute("aria-labelledby", "contactTitle");
    dialog.innerHTML = `
      <article class="window contact-window">
        <div class="window-bar" data-drag-handle>
          <div class="window-controls" aria-hidden="true"><span></span><span></span><span></span></div>
          <p class="title">contact.app</p>
          <div class="bar-end"><button class="win-close" type="button" data-close aria-label="Close contact window">×</button></div>
        </div>
        <div class="window-body">
          <p class="system-label">/max.os/contact</p>
          <h2 class="contact-title" id="contactTitle">Say hi</h2>
          <p class="contact-text">Internship, project, question, or just want to talk prototypes? Send me a message.</p>
          <div class="contact-rows">
            <div class="contact-row">
              <div>
                <p class="k">email</p>
                <p class="v">${CONFIG.email}</p>
              </div>
              <div class="contact-actions">
                <button class="btn" type="button" data-copy-email>Copy</button>
                <a class="btn btn--ink" href="mailto:${CONFIG.email}">Mail</a>
              </div>
            </div>
            <div class="contact-row">
              <div>
                <p class="k">linkedin</p>
                <p class="v">${CONFIG.linkedinLabel}</p>
              </div>
              <div class="contact-actions">
                <a class="btn btn--ink" href="${CONFIG.linkedin}" target="_blank" rel="noopener noreferrer">Open</a>
              </div>
            </div>
          </div>
          <p class="contact-status" data-contact-status aria-live="polite">&gt; ready</p>
        </div>
      </article>
    `;
    body.append(dialog);
    wireDialog(dialog);
    contactDialog = dialog;

    const status = dialog.querySelector("[data-contact-status]");
    const copyBtn = dialog.querySelector("[data-copy-email]");

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(CONFIG.email);
        status.textContent = "> email copied to clipboard";
        copyBtn.textContent = "Copied";
      } catch {
        status.textContent = `> copy failed, the address is ${CONFIG.email}`;
      }
      setTimeout(() => (copyBtn.textContent = "Copy"), 1800);
    });

    document.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-contact-open]");
      if (!btn) return;
      if (contactDialog.open && btn.closest(".menubar")) closeDialog(contactDialog);
      else openContact(btn);
    });
  }

  function openContact(source = null) {
    if (!contactDialog) return;
    contactDialog.querySelector("[data-contact-status]").textContent = "> ready";
    openDialog(contactDialog, source);
  }

  /* ---------- tabs (any [data-tabs] block) ---------- */

  function wireTabs(scope = document) {
    scope.querySelectorAll("[data-tabs]").forEach((group) => {
      const tabs = [...group.querySelectorAll('[role="tab"]')];
      const select = (tab, focus = false) => {
        tabs.forEach((t) => {
          const on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          const panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      };

      tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => select(tab));
        tab.addEventListener("keydown", (event) => {
          const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
          if (!(event.key in keys)) return;
          event.preventDefault();
          select(tabs[(i + keys[event.key] + tabs.length) % tabs.length], true);
        });
      });

      select(tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0]);
    });
  }

  /* ---------- start ---------- */

  buildChrome();
  buildMenubar();
  buildContact();
  setFx(store.get("maxos-fx") !== "off");
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-fx-toggle]")) setFx(html.classList.contains("fx-off"));
  });
  startClock();
  renderIcons();
  wireTabs();
  wireTransitions();
  document.querySelectorAll("dialog.os-dialog").forEach(wireDialog);
  openShutter();

  // shared helpers for the page scripts in js/apps/
  window.MAXOS = {
    root: ROOT,
    config: CONFIG,
    store,
    session,
    renderIcons,
    openDialog,
    closeDialog,
    wireDialog,
    navigate,
    openContact,
    shutter,
    rectOf,
    clearGlass,
    setFx: (on) => setFx(on),
    isFxOn: () => !html.classList.contains("fx-off"),
  };
})();
