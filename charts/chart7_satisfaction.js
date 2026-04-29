/* Gráfica 7 — Popularidad vs Satisfacción por IDE (scatter por cuadrantes) */

const Chart7 = (() => {
  // Colores por rol dominante del IDE
  const ROLE_COLORS = {
    "Full-stack":        "#58a6ff",
    "Back-end":          "#3fb950",
    "Front-end":         "#f78166",
    "Mobile":            "#d2a8ff",
    "Data/ML":           "#ffa657",
    "DevOps":            "#79c0ff",
    "Architect":         "#56d364",
    "Data Engineer":     "#ffb3c1",
    "Student":           "#8b949e",
    "Desktop/Enterprise":"#e3b341",
  };

  function render(data) {
    const wrap = document.getElementById("chart7-wrap");
    wrap.innerHTML = "";
    const items = data.data;

    const W = wrap.clientWidth || 860;
    const margin = { top: 50, right: 220, bottom: 70, left: 70 };
    const H = Math.min(W * 0.62, 520);
    const w = W - margin.left - margin.right;
    const h = H - margin.top - margin.bottom;

    const svg = d3.select(wrap).append("svg").attr("width", W).attr("height", H);
    const g   = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const xMax = d3.max(items, d => d.usage_pct) * 1.12;
    const yMin = d3.min(items, d => d.mean_sat) - 0.3;
    const yMax = d3.max(items, d => d.mean_sat) + 0.2;
    const xMid = xMax * 0.35;   // umbral de popularidad
    const yMid = d3.mean(items, d => d.mean_sat);

    const x = d3.scaleLinear().domain([0, xMax]).range([0, w]);
    const y = d3.scaleLinear().domain([yMin, yMax]).range([h, 0]);
    const r = d3.scaleSqrt()
      .domain([0, d3.max(items, d => d.n)])
      .range([5, 26]);

    // ── Cuadrantes ───────────────────────────────────────────────────────
    const quads = [
      { x:0, y:0,        w:x(xMid), h:y(yMid),     fill:"#3fb950", label:"Nicho satisfecho",      lx:8,   ly:14,   align:"start" },
      { x:x(xMid), y:0,  w:w-x(xMid), h:y(yMid),   fill:"#58a6ff", label:"Herramienta estrella",  lx:w-6, ly:14,   align:"end"   },
      { x:0, y:y(yMid),  w:x(xMid), h:h-y(yMid),   fill:"#d29922", label:"Marginal",              lx:8,   ly:h-6,  align:"start" },
      { x:x(xMid), y:y(yMid), w:w-x(xMid), h:h-y(yMid), fill:"#f85149", label:"Popular pero insatisfecho", lx:w-6, ly:h-6, align:"end" },
    ];
    quads.forEach(q => {
      g.append("rect").attr("x",q.x).attr("y",q.y)
        .attr("width",q.w).attr("height",q.h)
        .attr("fill",q.fill).attr("opacity",0.045);
      g.append("text").attr("x",q.lx).attr("y",q.ly)
        .attr("text-anchor",q.align).attr("fill",q.fill)
        .attr("font-size","10.5px").attr("font-weight","600").attr("opacity",0.65)
        .text(q.label);
    });

    // Líneas de umbral
    g.append("line").attr("x1",x(xMid)).attr("x2",x(xMid)).attr("y1",0).attr("y2",h)
      .attr("stroke","#30363d").attr("stroke-width",1).attr("stroke-dasharray","4 3");
    g.append("line").attr("x1",0).attr("x2",w).attr("y1",y(yMid)).attr("y2",y(yMid))
      .attr("stroke","#30363d").attr("stroke-width",1).attr("stroke-dasharray","4 3");
    g.append("text").attr("x",x(xMid)+4).attr("y",-8)
      .attr("fill","#8b949e").attr("font-size","9.5px")
      .text(`umbral popularidad: ${xMid.toFixed(0)}%`);
    g.append("text").attr("x",w+4).attr("y",y(yMid)+4)
      .attr("fill","#8b949e").attr("font-size","9.5px")
      .text(`prom: ${yMid.toFixed(1)}`);

    // Cuadrícula
    g.append("g").attr("class","grid")
      .call(d3.axisLeft(y).ticks(5).tickSize(-w).tickFormat(""));
    g.append("g").attr("class","grid")
      .call(d3.axisBottom(x).ticks(5).tickSize(-h).tickFormat(""))
      .attr("transform",`translate(0,${h})`);

    // Ejes
    g.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(d => d.toFixed(0)+"%"));
    g.append("g").attr("class","axis")
      .call(d3.axisLeft(y).ticks(5).tickFormat(d => d.toFixed(1)));

    // Burbujas
    items.forEach((d, i) => {
      const col  = ROLE_COLORS[d.dominant_role] || "#8b949e";
      const cx   = x(d.usage_pct), cy = y(d.mean_sat);
      const rad  = r(d.n);

      // Anillo exterior (quién lo usa principalmente)
      g.append("circle")
        .attr("cx", cx).attr("cy", cy).attr("r", 0)
        .attr("fill","none").attr("stroke", col).attr("stroke-width", 3).attr("opacity", 0.35)
        .transition().duration(450).delay(i*15).attr("r", rad + 4);

      // Burbuja
      const circ = g.append("circle").attr("class","bubble")
        .attr("cx", cx).attr("cy", cy).attr("r", 0)
        .attr("fill", col).attr("opacity", 0.78)
        .attr("stroke","#0d1117").attr("stroke-width", 1.2);
      circ.transition().duration(450).delay(i*15).attr("r", rad);

      // Etiqueta para los más populares
      if (d.usage_pct > xMax * 0.22 || d.mean_sat > yMid + 0.6) {
        g.append("text")
          .attr("x", cx).attr("y", cy - rad - 5)
          .attr("text-anchor","middle").attr("fill","#e6edf3")
          .attr("font-size","9.5px").attr("font-weight","600")
          .attr("pointer-events","none")
          .text(d.tool.length > 12 ? d.tool.slice(0,11)+"…" : d.tool);
      }

      // Tooltip
      circ.on("mousemove", ev => {
        const rolesHtml = (d.top_roles || []).slice(0,3)
          .map(r => `<div class="tt-row"><span>${r.role}</span><span class="tt-val">${r.pct}%</span></div>`)
          .join("");
        Tooltip.show(`
          <div class="tt-title">${d.tool}</div>
          <div class="tt-row"><span>Popularidad</span><span class="tt-val">${d.usage_pct}% devs</span></div>
          <div class="tt-row"><span>Satisfacción media</span><span class="tt-val">${d.mean_sat.toFixed(2)} / 10</span></div>
          <div class="tt-row"><span>Mediana satisfacción</span><span class="tt-val">${d.median_sat}</span></div>
          <div style="margin-top:6px;font-size:10.5px;color:#8b949e;font-weight:700">Más usado por:</div>
          ${rolesHtml}
          <div class="tt-row"><span>Encuestados</span><span class="tt-val">${d.n.toLocaleString()}</span></div>
        `, ev);
      }).on("mouseleave", () => Tooltip.hide());
    });

    // ── Leyenda roles ─────────────────────────────────────────────────────
    const legG = svg.append("g").attr("transform",`translate(${W - margin.right + 20},${margin.top})`);
    legG.append("text").attr("x",0).attr("y",-8)
      .attr("fill","#8b949e").attr("font-size","11px").attr("font-weight","700")
      .text("Rol dominante");

    const rolesInData = [...new Set(items.map(d => d.dominant_role))];
    rolesInData.forEach((role, i) => {
      const col = ROLE_COLORS[role] || "#8b949e";
      const li  = legG.append("g").attr("transform",`translate(0,${i*20})`);
      li.append("circle").attr("cx",5).attr("cy",5).attr("r",5).attr("fill",col).attr("opacity",0.78);
      li.append("text").attr("x",15).attr("y",9).attr("fill","#8b949e").attr("font-size","10.5px").text(role);
    });

    // ── Leyenda tamaño ────────────────────────────────────────────────────
    const szLeg = svg.append("g").attr("transform",`translate(${W - margin.right + 20},${margin.top + rolesInData.length * 20 + 30})`);
    szLeg.append("text").attr("x",0).attr("y",-8)
      .attr("fill","#8b949e").attr("font-size","11px").attr("font-weight","700")
      .text("Tamaño = nº usuarios");
    [1000, 5000, 15000].forEach((sz, i) => {
      const ri = r(sz);
      szLeg.append("circle").attr("cx",20).attr("cy", i*36 + ri + 4)
        .attr("r", ri).attr("fill","none").attr("stroke","#8b949e").attr("stroke-width",1);
      szLeg.append("text").attr("x", 20 + ri + 5).attr("y", i*36 + ri + 8)
        .attr("fill","#8b949e").attr("font-size","10px").text(sz.toLocaleString()+" devs");
    });

    // ── Etiquetas de ejes ─────────────────────────────────────────────────
    g.append("text").attr("x",w/2).attr("y",h+50)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("% de desarrolladores que usan este entorno (popularidad)");
    svg.append("text")
      .attr("transform","rotate(-90)")
      .attr("x",-(H/2)).attr("y",16)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("Satisfacción laboral media (1–10)");
  }

  return { render };
})();
