/* Chart 10 — Developer Profile Clustering (bubble chart) */

const Chart10 = (() => {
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
  };
  const EXP_SHAPE = {
    "Junior (0-4 yrs)":   "triangle-up",
    "Mid (5-9 yrs)":      "circle",
    "Senior (10-19 yrs)": "square",
    "Expert (20+ yrs)":   "diamond",
  };

  function render(data) {
    const wrap = document.getElementById("chart10-wrap");
    wrap.innerHTML = "";
    const items = data.data.filter(d => d.median_salary > 0 && d.mean_years > 0);

    const W = wrap.clientWidth || 860;
    const margin = { top: 30, right: 220, bottom: 70, left: 80 };
    const H = Math.min(W * 0.6, 500);
    const w = W - margin.left - margin.right;
    const h = H - margin.top - margin.bottom;

    const svg = d3.select(wrap).append("svg").attr("width", W).attr("height", H);
    const g   = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
      .domain([0, d3.max(items, d => d.mean_years) * 1.1])
      .range([0, w]);
    const y = d3.scaleLinear()
      .domain([0, d3.max(items, d => d.median_salary) * 1.1])
      .range([h, 0]);
    const r = d3.scaleSqrt()
      .domain([0, d3.max(items, d => d.count)])
      .range([6, 32]);

    const fmtK = v => `$${(v/1000).toFixed(0)}k`;

    // Grid
    g.append("g").attr("class","grid")
      .call(d3.axisLeft(y).ticks(5).tickSize(-w).tickFormat(""));
    g.append("g").attr("class","grid")
      .call(d3.axisBottom(x).ticks(5).tickSize(-h).tickFormat(""))
      .attr("transform",`translate(0,${h})`);

    // Axes
    g.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(d => d + " yrs"));
    g.append("g").attr("class","axis")
      .call(d3.axisLeft(y).ticks(5).tickFormat(fmtK));

    // Bubbles
    items.forEach((d, i) => {
      const col = ROLE_COLORS[d.role] || "#8b949e";
      const cx = x(d.mean_years), cy = y(d.median_salary);
      const rad = r(d.count);

      // AI usage glow ring
      const aiOpacity = d.ai_daily_pct / 100 * 0.6;
      g.append("circle")
        .attr("cx", cx).attr("cy", cy)
        .attr("r", 0)
        .attr("fill","none")
        .attr("stroke", col).attr("stroke-width", 4)
        .attr("stroke-opacity", aiOpacity)
        .transition().duration(500).delay(i * 20)
        .attr("r", rad + 5);

      const circ = g.append("circle").attr("class","bubble")
        .attr("cx", cx).attr("cy", cy)
        .attr("r", 0)
        .attr("fill", col).attr("opacity", 0.75)
        .attr("stroke","#0d1117").attr("stroke-width",1.5);

      circ.transition().duration(500).delay(i * 20)
        .attr("r", rad);

      // Label for larger bubbles
      if (rad >= 14) {
        g.append("text")
          .attr("x", cx).attr("y", cy + 3.5)
          .attr("text-anchor","middle")
          .attr("fill","#fff").attr("font-size","9px").attr("font-weight","600")
          .attr("pointer-events","none")
          .text(d.role.split("/")[0].slice(0,8));
      }

      circ.on("mousemove", ev => {
        Tooltip.show(`
          <div class="tt-title">${d.role} · ${d.experience}</div>
          <div class="tt-row"><span>Salario mediano</span><span class="tt-val">${fmtK(d.median_salary)}</span></div>
          <div class="tt-row"><span>Años promedio programando</span><span class="tt-val">${d.mean_years}</span></div>
          <div class="tt-row"><span>Satisfacción laboral media</span><span class="tt-val">${d.mean_sat} / 10</span></div>
          <div class="tt-row"><span>Usan IA diariamente</span><span class="tt-val">${d.ai_daily_pct}%</span></div>
          <div class="tt-row"><span>Tamaño del grupo</span><span class="tt-val">${d.count.toLocaleString()}</span></div>
        `, ev);
      }).on("mouseleave", () => Tooltip.hide());
    });

    // Role legend (color)
    const legG = svg.append("g")
      .attr("transform", `translate(${W - margin.right + 20},${margin.top})`);
    legG.append("text").attr("x",0).attr("y",-6)
      .attr("fill","#8b949e").attr("font-size","11px").attr("font-weight","600")
      .text("Rol");
    Object.entries(ROLE_COLORS).forEach(([role, col], i) => {
      const li = legG.append("g").attr("transform",`translate(0,${i * 20})`);
      li.append("circle").attr("r",5).attr("cx",5).attr("cy",5).attr("fill",col).attr("opacity",0.75);
      li.append("text").attr("x",16).attr("y",9).attr("fill","#8b949e").attr("font-size","11px").text(role);
    });

    // Size legend
    const sizeLeg = svg.append("g")
      .attr("transform",`translate(${W - margin.right + 20},${margin.top + 210})`);
    sizeLeg.append("text").attr("x",0).attr("y",-6)
      .attr("fill","#8b949e").attr("font-size","11px").attr("font-weight","600")
      .text("Tamaño del grupo");
    [100,500,1500].forEach((sz, i) => {
      const rad = r(sz);
      sizeLeg.append("circle")
        .attr("cx", 20).attr("cy", i * 38 + rad + 4)
        .attr("r", rad).attr("fill","none").attr("stroke","#8b949e").attr("stroke-width",1);
      sizeLeg.append("text")
        .attr("x", 20 + rad + 6).attr("y", i * 38 + rad + 8)
        .attr("fill","#8b949e").attr("font-size","10px").text(sz.toLocaleString()+" devs.");
    });

    // Ring = AI daily
    const aiLeg = svg.append("g")
      .attr("transform",`translate(${W - margin.right + 20},${margin.top + 355})`);
    aiLeg.append("text").attr("fill","#8b949e").attr("font-size","11px").attr("font-weight","600")
      .text("Anillo = % uso diario de IA");

    // Axis labels
    g.append("text").attr("x",w/2).attr("y",h+50)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("Años promedio programando");
    svg.append("text")
      .attr("transform","rotate(-90)")
      .attr("x",-(H/2)).attr("y",16)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("Salario anual mediano (USD)");
  }

  return { render };
})();
