/* Chart 4 — Experience Level vs AI Usage (100% stacked bar) */

const Chart4 = (() => {
  const AI_COLORS = {
    "No — won't use":  "#f85149",
    "No — plan soon":  "#d29922",
    "Monthly/rarely":  "#8b949e",
    "Weekly":          "#3fb950",
    "Daily":           "#58a6ff",
  };

  function render(data) {
    const wrap = document.getElementById("chart4-wrap");
    wrap.innerHTML = "";

    const expOrder = data.exp_order;
    const aiOrder  = data.ai_order;
    const rows     = data.data;

    const W = wrap.clientWidth || 860;
    const margin = { top: 30, right: 200, bottom: 60, left: 160 };
    const H = 420;
    const w = W - margin.left - margin.right;
    const h = H - margin.top - margin.bottom;

    const svg = d3.select(wrap).append("svg").attr("width", W).attr("height", H);
    const g   = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand().domain(expOrder).range([0, w]).padding(0.25);
    const y = d3.scaleLinear().domain([0, 100]).range([h, 0]);

    // Grid
    g.append("g").attr("class","grid")
      .call(d3.axisLeft(y).ticks(5).tickSize(-w).tickFormat(""));

    // Axes
    g.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(x).tickSize(0));
    g.append("g").attr("class","axis")
      .call(d3.axisLeft(y).ticks(5).tickFormat(d => d + "%"));

    expOrder.forEach((exp, ei) => {
      let cumulative = 0;
      aiOrder.forEach((ai, ai_i) => {
        const row = rows.find(r => r.experience === exp && r.ai_usage === ai);
        const pct = row ? row.pct : 0;
        if (pct <= 0) { cumulative += pct; return; }

        const rect = g.append("rect")
          .attr("x", x(exp))
          .attr("y", y(cumulative + pct))
          .attr("width", x.bandwidth())
          .attr("height", 0)
          .attr("fill", AI_COLORS[ai])
          .attr("opacity", 0.88)
          .attr("rx", 2);

        rect.transition().duration(550).delay(ei * 80 + ai_i * 40)
          .attr("height", y(cumulative) - y(cumulative + pct));

        // Label inside bar if segment is wide enough
        if (pct >= 8) {
          g.append("text")
            .attr("x", x(exp) + x.bandwidth() / 2)
            .attr("y", y(cumulative + pct / 2) + 4)
            .attr("text-anchor","middle")
            .attr("fill","rgba(255,255,255,0.9)")
            .attr("font-size","11px").attr("font-weight","600")
            .text(pct.toFixed(0) + "%");
        }

        rect.on("mousemove", ev => {
          Tooltip.show(`
            <div class="tt-title">${exp}</div>
            <div class="tt-row"><span>${ai}</span><span class="tt-val">${pct.toFixed(1)}%</span></div>
            <div class="tt-row"><span>Cantidad</span><span class="tt-val">${(row ? row.count : 0).toLocaleString()}</span></div>
          `, ev);
        }).on("mouseleave", () => Tooltip.hide());

        cumulative += pct;
      });
    });

    // Legend
    const leg = svg.append("g")
      .attr("transform", `translate(${W - margin.right + 20},${margin.top + 10})`);
    aiOrder.forEach((ai, i) => {
      const li = leg.append("g").attr("transform", `translate(0,${i * 24})`);
      li.append("rect").attr("width",12).attr("height",12).attr("fill",AI_COLORS[ai]).attr("rx",2);
      li.append("text").attr("x",18).attr("y",10).attr("fill","#8b949e").attr("font-size","11px").text(ai);
    });

    // Y-axis label
    svg.append("text")
      .attr("transform","rotate(-90)")
      .attr("x", -(H/2)).attr("y", 14)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("% dentro del grupo de experiencia");
  }

  return { render };
})();
