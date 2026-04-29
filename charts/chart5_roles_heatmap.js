/* Chart 5 — Role × Tools Heatmap */

const Chart5 = (() => {
  let currentData, currentView = "frameworks";

  function render(data) {
    currentData = data;
    const wrap = document.getElementById("chart5-wrap");
    wrap.innerHTML = "";
    draw(data, wrap, currentView);

    document.querySelectorAll("#chart5-controls .ctrl-btn").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll("#chart5-controls .ctrl-btn")
          .forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentView = btn.dataset.view;
        wrap.innerHTML = "";
        draw(currentData, wrap, currentView);
      };
    });
  }

  function draw(data, wrap, view) {
    const cells = view === "frameworks" ? data.frameworks : data.ides;
    const tools = view === "frameworks" ? data.top_frameworks : data.top_ides;
    const roles = data.roles;

    const W = wrap.clientWidth || 860;
    const cellW = Math.max(50, Math.floor((W - 180 - 40) / tools.length));
    const cellH = 38;
    const margin = { top: 80, right: 20, bottom: 20, left: 160 };
    const H = roles.length * cellH + margin.top + margin.bottom;

    const svg = d3.select(wrap).append("svg")
      .attr("width", W).attr("height", H);
    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const maxPct = d3.max(cells, d => d.pct);
    const colorScale = d3.scaleSequential()
      .domain([0, maxPct])
      .interpolator(t => d3.interpolate("#1c2128", "#58a6ff")(Math.pow(t, 0.6)));

    // Column headers (tools — angled)
    tools.forEach((tool, j) => {
      svg.append("text")
        .attr("transform", `translate(${margin.left + j * cellW + cellW/2},${margin.top - 8}) rotate(-35)`)
        .attr("text-anchor","start")
        .attr("fill","#8b949e").attr("font-size","11px")
        .text(tool.length > 14 ? tool.slice(0,13)+"…" : tool);
    });

    // Row labels (roles)
    roles.forEach((role, i) => {
      g.append("text")
        .attr("x", -8).attr("y", i * cellH + cellH/2 + 4)
        .attr("text-anchor","end")
        .attr("fill","#8b949e").attr("font-size","11.5px")
        .text(role);
    });

    // Cells
    roles.forEach((role, i) => {
      tools.forEach((tool, j) => {
        const cell = cells.find(c => c.role === role && c.tool === tool);
        const pct  = cell ? cell.pct : 0;

        const rect = g.append("rect").attr("class","cell")
          .attr("x", j * cellW).attr("y", i * cellH)
          .attr("width", cellW - 2).attr("height", cellH - 2)
          .attr("fill", "#1c2128").attr("rx", 3);

        rect.transition().duration(400).delay(i * 30 + j * 15)
          .attr("fill", colorScale(pct));

        if (pct >= 15) {
          g.append("text")
            .attr("x", j * cellW + cellW/2).attr("y", i * cellH + cellH/2 + 4)
            .attr("text-anchor","middle")
            .attr("fill", pct > maxPct * 0.5 ? "#fff" : "#e6edf3")
            .attr("font-size","10px").attr("font-weight","600")
            .text(pct.toFixed(0) + "%");
        }

        rect.on("mousemove", ev => {
          Tooltip.show(`
            <div class="tt-title">${role}</div>
            <div class="tt-row"><span>${tool}</span><span class="tt-val">${pct.toFixed(1)}%</span></div>
            <div class="tt-row"><span>Cantidad</span><span class="tt-val">${cell ? cell.count.toLocaleString() : "0"}</span></div>
          `, ev);
        }).on("mouseleave", () => Tooltip.hide());
      });
    });

    // Color legend (gradient bar)
    const legW = 120, legH = 10;
    const legX = W - margin.right - legW - 10;
    const legY = 12;
    const defs = svg.append("defs");
    const grad = defs.append("linearGradient").attr("id","hmap-grad");
    grad.append("stop").attr("offset","0%").attr("stop-color","#1c2128");
    grad.append("stop").attr("offset","100%").attr("stop-color","#58a6ff");

    svg.append("rect").attr("x",legX).attr("y",legY)
      .attr("width",legW).attr("height",legH)
      .attr("rx",3).attr("fill","url(#hmap-grad)");
    svg.append("text").attr("x",legX).attr("y",legY-3)
      .attr("fill","#8b949e").attr("font-size","10px").text("0%");
    svg.append("text").attr("x",legX+legW).attr("y",legY-3)
      .attr("text-anchor","end").attr("fill","#8b949e").attr("font-size","10px")
      .text(maxPct.toFixed(0)+"%");
  }

  return { render };
})();
