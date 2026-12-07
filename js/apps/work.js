/* ==========================================================
   MAX.OS — work/ (file explorer)
   ========================================================== */

(() => {
  const { store } = window.MAXOS;
  const explorer = document.querySelector("[data-explorer]");
  if (!explorer) return;

  // grid / list view, remembered between visits
  const buttons = explorer.querySelectorAll("[data-view]");
  const setView = (view) => {
    explorer.dataset.view = view;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    store.set("maxos-work-view", view);
  };
  buttons.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  setView(store.get("maxos-work-view") === "list" ? "list" : "grid");

  // project counts come straight from js/data/projects.js
  const data = window.MAXOS_PROJECTS || {};
  explorer.querySelectorAll("[data-count]").forEach((el) => {
    const n = (data[el.dataset.count] || []).length;
    el.textContent = `${n} project${n === 1 ? "" : "s"}`;
  });
})();
