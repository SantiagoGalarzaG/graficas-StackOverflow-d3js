/* Gráfica 1 — Confianza en IA por Nivel de Experiencia (barras apiladas 100%) */

const Chart1 = (() => {
  const TRUST_COLORS = {
    "Highly distrust":            "#f85149",
    "Somewhat distrust":          "#d29922",
    "Neither trust nor distrust": "#8b949e",
    "Somewhat trust":             "#3fb950",
    "Highly trust":               "#58a6ff",
  };
  const SENT_COLORS = {
    "Very unfavorable": "#f85149",
    "Unfavorable":      "#d29922",
    "Indifferent":      "#8b949e",
    "Favorable":        "#3fb950",
    "Very favorable":   "#58a6ff",
  };
  // Etiquetas en español para el eje Y
  const TRUST_ES = {
    "Highly distrust":            "Desconfío completamente",
    "Somewhat distrust":          "Desconfío algo",
    "Neither trust nor distrust": "Neutral",
    "Somewhat trust":             "Confío algo",
    "Highly trust":               "Confío completamente",
  };
  const SENT_ES = {
    "Very unfavorable": "Muy desfavorable",
    "Unfavorable":      "Desfavorable",
    "Indifferent":      "Indiferente",
    "Favorable":        "Favorable",
    "Very favorable":   "Muy favorable",
  };
  const EXP_ES = {
    "Junior (0-4 yrs)":    "Junior  (0–4 años)",
    "Mid (5-9 yrs)":       "Medio   (5–9 años)",
    "Senior (10-19 yrs)":  "Senior  (10–19 años)",
    "Expert (20+ yrs)":    "Experto (20+ años)",
  };

  let currentData, currentView = "trust";

  function render(data) {
    currentData = data;
    const wrap = document.getElementById("chart1-wrap");
    wrap.innerHTML = "";
    draw(data, wrap, currentView);

    document.querySelectorAll("#chart1-controls .ctrl-btn").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll("#chart1-controls .ctrl-btn")
          .forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentView = btn.dataset.view;
        wrap.innerHTML = "";
        draw(currentData, wrap, currentView);
      };
    });
  }

  function draw(data, wrap, view) {
    // Fuente de datos: siempre por experiencia
    const matrix  = view === "trust" ? data.exp_trust_matrix : data.exp_sent_matrix;
    const catKey  = view === "trust" ? "ai_trust" : "sentiment";
    const cats    = view === "trust" ? data.trust_order : data.sent_order;
    const colors  = view === "trust" ? TRUST_COLORS : SENT_COLORS;
    const catES   = view === "trust" ? TRUST_ES : SENT_ES;
    const groups  = data.exp_order;   // Junior → Experto

    const W = wrap.clientWidth || 860;
    const margin = { top: 30, right: 200, bottom: 55, left: 175 };
    const H = groups.length * 64 + margin.top + margin.bottom;
    const w = W - margin.left - margin.right;
    const h = H - margin.top - margin.bottom;

    const svg = d3.select(wrap).append("svg").attr("width", W).attr("height", H);
    const g   = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    // Normalizar a 100% por grupo
    const grouped = {};
    groups.forEach(grp => {
      grouped[grp] = {};
      let total = 0;
      cats.forEach(c => {
        const row = matrix.find(r => r.experience === grp && r[catKey] === c);
        grouped[grp][c] = row ? row.pct : 0;
        total += grouped[grp][c];
      });
      if (total > 0) cats.forEach(c => { grouped[grp][c] = grouped[grp][c] / total * 100; });
    });

    const x = d3.scaleLinear().domain([0, 100]).range([0, w]);
    const y = d3.scaleBand().domain(groups).range([0, h]).padding(0.32);

    // Cuadrícula
    g.append("g").attr("class","grid")
      .call(d3.axisBottom(x).ticks(5).tickSize(h).tickFormat(""))
      .attr("transform","translate(0,0)");

    // Ejes
    g.append("g").attr("class","axis")
      .call(d3.axisLeft(y).tickSize(0).tickFormat(d => EXP_ES[d] || d))
      .select(".domain").remove();
    g.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(d => d + "%"));

    // Barras apiladas
    groups.forEach(grp => {
      let cumulative = 0;
      cats.forEach(cat => {
        const pct = grouped[grp][cat];
        if (pct <= 0) { cumulative += pct; return; }

        const rect = g.append("rect")
          .attr("x", x(cumulative)).attr("y", y(grp))
          .attr("width", 0).attr("height", y.bandwidth())
          .attr("fill", colors[cat]).attr("rx", 2).attr("opacity", 0.9);

        rect.transition().duration(560).delay(groups.indexOf(grp) * 90)
          .attr("width", x(pct));

        // Etiqueta dentro si hay espacio
        if (pct >= 7) {
          g.append("text")
            .attr("x", x(cumulative) + x(pct)/2)
            .attr("y", y(grp) + y.bandwidth()/2 + 4)
            .attr("text-anchor","middle")
            .attr("fill","rgba(255,255,255,0.92)").attr("font-size","10.5px").attr("font-weight","600")
            .text(pct.toFixed(0) + "%");
        }

        rect.on("mousemove", ev => {
          const row = matrix.find(r => r.experience === grp && r[catKey] === cat);
          Tooltip.show(`
            <div class="tt-title">${EXP_ES[grp] || grp}</div>
            <div class="tt-row"><span>${catES[cat] || cat}</span><span class="tt-val">${pct.toFixed(1)}%</span></div>
            <div class="tt-row"><span>Cantidad</span><span class="tt-val">${row ? row.count.toLocaleString() : "—"}</span></div>
          `, ev);
        }).on("mouseleave", () => Tooltip.hide());

        cumulative += pct;
      });
    });

    // Leyenda (categorías de confianza/sentimiento)
    const leg = svg.append("g")
      .attr("transform",`translate(${W - margin.right + 16},${margin.top + 4})`);

    const legLabel = view === "trust" ? "Nivel de confianza" : "Sentimiento hacia la IA";
    leg.append("text").attr("x",0).attr("y",-8)
      .attr("fill","#8b949e").attr("font-size","11px").attr("font-weight","600")
      .text(legLabel);

    cats.forEach((cat, i) => {
      const li = leg.append("g").attr("transform",`translate(0,${i * 22})`);
      li.append("rect").attr("width",12).attr("height",12).attr("fill",colors[cat]).attr("rx",2);
      li.append("text").attr("x",18).attr("y",10).attr("fill","#8b949e").attr("font-size","11px")
        .text(catES[cat] || cat);
    });

    // Etiqueta eje X
    g.append("text").attr("x",w/2).attr("y",h+42)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("% de desarrolladores en ese nivel de experiencia");
  }

  return { render };
})();
