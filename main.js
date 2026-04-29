/* main.js — loads all data once, wires charts and navigation */

const DATA_FILES = [
  "data/chart1_ai_trust.json",
  "data/chart2_language_gap.json",
  "data/chart3_salary_lang.json",
  "data/chart4_experience_ai.json",
  "data/chart5_roles_heatmap.json",
  "data/chart6_regions.json",
  "data/chart7_satisfaction.json",
  "data/chart8_education_salary.json",
  "data/chart9_loved_wanted.json",
  "data/chart10_clustering.json",
];

const RENDERERS = [
  Chart1.render,
  Chart2.render,
  Chart3.render,
  Chart4.render,
  Chart5.render,
  Chart6.render,
  Chart7.render,
  Chart8.render,
  Chart9.render,
  Chart10.render,
];

Promise.all(DATA_FILES.map(f => d3.json(f)))
  .then(datasets => {
    document.getElementById("loading-overlay").classList.add("hidden");
    datasets.forEach((data, i) => RENDERERS[i](data));
    initNav();
    initResize(datasets);
  })
  .catch(err => {
    document.querySelector(".loading-text").textContent =
      "Error al cargar los datos. Abre el dashboard con un servidor local (ej: python -m http.server).";
    console.error(err);
  });

/* ── shared tooltip ──────────────────────────────────────────── */
window.Tooltip = {
  el: null,
  init() { this.el = document.getElementById("tooltip"); },
  show(html, event) {
    if (!this.el) this.init();
    this.el.innerHTML = html;
    this.el.classList.add("visible");
    this.move(event);
  },
  move(event) {
    if (!this.el) return;
    const pad = 14;
    let x = event.clientX + pad, y = event.clientY + pad;
    const r = this.el.getBoundingClientRect();
    if (x + r.width  > window.innerWidth)  x = event.clientX - r.width  - pad;
    if (y + r.height > window.innerHeight) y = event.clientY - r.height - pad;
    this.el.style.left = x + "px";
    this.el.style.top  = y + "px";
  },
  hide() {
    if (!this.el) return;
    this.el.classList.remove("visible");
  },
};

/* ── active nav on scroll ────────────────────────────────────── */
function initNav() {
  const sections = document.querySelectorAll(".chart-section");
  const navItems = document.querySelectorAll(".nav-item");

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id;
        navItems.forEach(n => {
          n.classList.toggle("active", n.getAttribute("href") === "#" + id);
        });
      }
    });
  }, { threshold: 0.3 });

  sections.forEach(s => obs.observe(s));
}

/* ── redraw on resize (debounced) ────────────────────────────── */
function initResize(datasets) {
  let timer;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      datasets.forEach((data, i) => {
        const wrap = document.querySelector(`#chart${i+1}-wrap`);
        if (wrap) wrap.innerHTML = "";
        RENDERERS[i](data);
      });
    }, 300);
  });
}
