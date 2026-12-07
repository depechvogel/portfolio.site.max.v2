/* ==========================================================
   MAX.OS — desktop (home page)
   ----------------------------------------------------------
   terminal.app: plays a short boot sequence every time you
   open the desktop, then accepts commands (help, ls, open work, ...).
   Click the terminal or press Enter to skip the boot.
   The boot text and the commands are all below, easy to edit.
   ========================================================== */

(() => {
  const { root, config, navigate, openDialog, openContact, setFx, isFxOn } = window.MAXOS;

  const term = document.querySelector("[data-terminal]");
  if (!term) return;

  const log = term.querySelector("[data-term-log]");
  const form = term.querySelector("[data-term-form]");
  const input = term.querySelector("[data-term-input]");
  const portrait = document.getElementById("portraitDialog");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- the boot sequence ----------
     type: "sys" bold line · "dim" grey line · "cmd" typed command
           "load" line with dots + result · "out" normal line
           "hint" grey italic line · "gap" empty line            */

  const BOOT = [
    { type: "sys", text: "MAX.OS 3.0" },
    { type: "cmd", text: "boot max.otten" },
    { type: "load", text: "loading portfolio", result: "ok" },
    { type: "load", text: "mounting /work", result: "4 folders" },
    { type: "hint", text: "type 'help' to look around" },
  ];

  /* ---------- places you can open ---------- */

  const PLACES = {
    home: "",
    desktop: "",
    "~": "",
    work: "work/",
    qwiek: "work/qwiek/",
    internship: "work/qwiek/",
    bep: "work/bep/",
    "bachelor-projects": "work/bachelor-projects/",
    bachelor: "work/bachelor-projects/",
    projects: "work/bachelor-projects/",
    "personal-projects": "work/personal-projects/",
    personal: "work/personal-projects/",
    piv: "piv/",
    "pi&v": "piv/",
    development: "development/",
    dev: "development/",
  };

  const LISTINGS = {
    "": ["work/", "piv.txt", "development.txt", "portrait.jpeg", "contact.app", "linkedin.url"],
    work: ["qwiek/", "bep/", "bachelor-projects/", "personal-projects/"],
  };

  /* ---------- output helpers ---------- */

  const DOTS_WIDTH = window.matchMedia("(max-width: 480px)").matches ? 24 : 28;
  let skipping = reduce;

  const scrollDown = () => (term.scrollTop = term.scrollHeight);

  function line(text = "", cls = "") {
    const p = document.createElement("p");
    if (cls) p.className = cls;
    p.textContent = text;
    log.append(p);
    scrollDown();
    return p;
  }

  const wait = (ms) => (skipping ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));

  async function typeInto(p, text, speed = 26) {
    if (skipping) {
      p.textContent = text;
      return;
    }
    p.classList.add("typing");
    for (let i = 1; i <= text.length; i++) {
      if (skipping) break;
      p.textContent = text.slice(0, i);
      await wait(speed);
    }
    p.textContent = text;
    p.classList.remove("typing");
  }

  async function loadLine(text, result) {
    const p = line(text + " ");
    const dots = Math.max(3, DOTS_WIDTH - text.length);
    if (!skipping) {
      for (let i = 0; i < dots; i += 3) {
        p.textContent = `${text} ${".".repeat(Math.min(i + 3, dots))}`;
        await wait(14);
      }
    }
    p.textContent = `${text} ${".".repeat(dots)} `;
    const res = document.createElement("span");
    res.className = "ok";
    res.textContent = result;
    p.append(res);
    scrollDown();
    await wait(70);
  }

  async function runBoot() {
    for (const step of BOOT) {
      if (step.type === "gap") {
        line();
        await wait(60);
      } else if (step.type === "cmd") {
        const p = line("", "cmd");
        await wait(140);
        await typeInto(p, step.text);
        await wait(180);
      } else if (step.type === "load") {
        await loadLine(step.text, step.result);
      } else {
        line(step.text, step.type);
        await wait(step.type === "sys" ? 160 : 90);
      }
    }
    ready();
  }

  function skip() {
    if (term.classList.contains("is-ready")) return;
    skipping = true;
  }

  function ready() {
    term.classList.add("is-ready");
    log.setAttribute("aria-live", "polite");
    skipping = false;
  }

  /* ---------- commands ---------- */

  const clean = (name = "") =>
    name.trim().toLowerCase().replace(/^\.?\/+/, "").replace(/^work\/(?=.)/, "").replace(/\/+$/, "").replace(/\.(txt|app|url|jpeg|jpg)$/, "");

  function open(target) {
    const name = clean(target);
    if (!name) return line("usage: open <name>   (try: open work)", "dim");
    if (name === "portrait") {
      line("opening portrait.jpeg");
      return openDialog(portrait, document.querySelector("[data-portrait-open] .icon"));
    }
    if (name === "contact") {
      line("opening contact.app");
      return openContact();
    }
    if (name === "linkedin") {
      line("opening linkedin in a new tab");
      return window.open(config.linkedin, "_blank", "noopener");
    }
    if (name in PLACES) {
      line(`opening /${PLACES[name] || ""}`, "ok");
      return setTimeout(() => navigate(root + PLACES[name]), 250);
    }
    line(`no such file or folder: ${target}`, "err");
  }

  const COMMANDS = {
    help() {
      [
        "ls [folder]     list files",
        "open <name>     open a file or folder (try: open qwiek)",
        "cd <folder>     same as open",
        "whoami          who made this",
        "contact         open contact.app",
        "linkedin        open my linkedin",
        "fx              toggle the crt effect",
        "date            date and time",
        "clear           clear the screen",
      ].forEach((t) => line(t));
    },
    ls(args) {
      const where = clean(args[0] || "");
      const list = LISTINGS[where];
      if (list) return line(list.join("   "));
      if (where in PLACES) return line(`open it to see what's inside: open ${where}`, "dim");
      line(`ls: cannot access '${args[0]}': no such folder`, "err");
    },
    dir(args) {
      COMMANDS.ls(args);
    },
    open(args) {
      open(args.join(" "));
    },
    cd(args) {
      if (!args.length || args[0] === "~" || args[0] === "/") return line("you're already home", "dim");
      if (args[0] === "..") return line("this is the top. there's no going up from here.", "dim");
      open(args.join(" "));
    },
    whoami() {
      line("max otten · industrial design @ tu/e · year 3");
      line("thinks through making: sketch, build, test, repeat");
      line("into health, movement, accessibility and physical-digital interaction");
    },
    contact() {
      line(`email: ${config.email}`);
      openContact();
    },
    email() {
      COMMANDS.contact();
    },
    linkedin() {
      open("linkedin");
    },
    fx() {
      setFx(!isFxOn());
      line(`crt effect: ${isFxOn() ? "on" : "off"}`, "ok");
    },
    date() {
      line(new Date().toLocaleString());
    },
    clear() {
      log.innerHTML = "";
    },
    echo(args) {
      line(args.join(" "));
    },
    hello() {
      line("hi! type 'help' to see what I can do.");
    },
    hi() {
      COMMANDS.hello();
    },
    sudo() {
      line("nice try. you are not root here.", "err");
    },
    rm() {
      line("permission denied. nothing gets deleted on my watch.", "err");
    },
    exit() {
      line("there is no exit. only work/.", "dim");
    },
    coffee() {
      line("brewing... error: no coffee machine connected.", "err");
    },
  };

  /* ---------- input ---------- */

  const history = [];
  let historyIndex = 0;

  function run(raw) {
    const text = raw.trim();
    line(text, "cmd");
    if (!text) return;
    history.push(text);
    historyIndex = history.length;
    const [cmd, ...args] = text.split(/\s+/);
    const fn = COMMANDS[cmd.toLowerCase()];
    if (fn) fn(args);
    else if (clean(cmd) in PLACES) open(cmd);
    else line(`command not found: ${cmd}. type 'help'.`, "err");
    scrollDown();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    run(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" && history.length) {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
    } else if (event.key === "ArrowDown" && history.length) {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || "";
    } else if (event.key === "Tab" && input.value.trim()) {
      // simple tab completion for commands and places
      const parts = input.value.split(/\s+/);
      const last = parts[parts.length - 1].toLowerCase();
      const pool = parts.length === 1 ? Object.keys(COMMANDS) : Object.keys(PLACES);
      const match = pool.find((k) => k.startsWith(last) && k !== last);
      if (match) {
        event.preventDefault();
        parts[parts.length - 1] = match;
        input.value = parts.join(" ");
      }
    }
  });

  // clicking anywhere in the terminal: skip the boot or focus the prompt
  term.addEventListener("click", () => {
    if (!term.classList.contains("is-ready")) skip();
    else if (!window.getSelection().toString()) input.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (event) => {
    if (!term.classList.contains("is-ready") && (event.key === "Enter" || event.key === "Escape" || event.key === " ")) skip();
  });

  /* ---------- portrait.jpeg ---------- */

  document.querySelectorAll("[data-portrait-open]").forEach((btn) =>
    btn.addEventListener("click", () => openDialog(portrait, btn.querySelector(".icon") || btn))
  );

  runBoot();
})();
