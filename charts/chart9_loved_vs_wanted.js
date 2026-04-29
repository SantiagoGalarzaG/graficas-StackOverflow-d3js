/* Chart 9 — Admired vs Wanted technologies (scatter with quadrant annotations) */

const Chart9 = (() => {
  function render(data) {
    const wrap = document.getElementById("chart9-wrap");
    wrap.innerHTML = "";
    const items = data.data.filter(d => d.admired_pct > 0.5 || d.wanted_pct > 0.5);

    const W = wrap.clientWidth || 860;
    const margin = { top: 40, right: 40, bottom: 70, left: 70 };
    const H = Math.min(W * 0.65, 520);
    const w = W - margin.left - margin.right;
    const h = H - margin.top - margin.bottom;

    const svg = d3.select(wrap).append("svg").attr("width", W).attr("height", H);
    const g   = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const xMax = d3.max(items, d => d.admired_pct) * 1.1;
    const yMax = d3.max(items, d => d.wanted_pct) * 1.1;

    const x = d3.scaleLinear().domain([0, xMax]).range([0, w]);
    const y = d3.scaleLinear().domain([0, yMax]).range([h, 0]);

    const xMid = xMax / 2, yMid = yMax / 2;

    // Quadrant shading
    const quads = [
      { x: 0,    y: 0,     w: x(xMid), h: y(yMid), fill: "#3fb950", label: "Estrellas en ascenso",   lx: 8,         ly: 16, align: "start" },
      { x: x(xMid), y: 0,  w: w-x(xMid), h: y(yMid), fill: "#58a6ff", label: "Establecidas y amadas", lx: w-8, ly: 16, align: "end" },
      { x: 0,    y: y(yMid), w: x(xMid), h: h-y(yMid), fill: "#f85149", label: "En declive", lx: 8, ly: h-8, align: "start" },
      { x: x(xMid), y: y(yMid), w: w-x(xMid), h: h-y(yMid), fill: "#d29922", label: "Nicho / Estable", lx: w-8, ly: h-8, align: "end" },
    ];

    quads.forEach(q => {
      g.append("rect")
        .attr("x",q.x).attr("y",q.y).attr("width",q.w).attr("height",q.h)
        .attr("fill",q.fill).attr("opacity",0.04).attr("rx",0);
      g.append("text")
        .attr("x",q.lx).attr("y",q.ly)
        .attr("text-anchor",q.align)
        .attr("fill",q.fill).attr("font-size","11px").attr("opacity",0.6)
        .text(q.label);
    });

    // Diagonal (admired = wanted)
    g.append("line")
      .attr("x1",0).attr("y1",h).attr("x2",Math.min(x(xMax),y.invert(0) > yMax ? w : x(yMax))).attr("y2",0)
      .attr("stroke","#30363d").attr("stroke-width",1).attr("stroke-dasharray","4 3");

    // Grid
    g.append("g").attr("class","grid")
      .call(d3.axisLeft(y).ticks(5).tickSize(-w).tickFormat(""));
    g.append("g").attr("class","grid")
      .call(d3.axisBottom(x).ticks(5).tickSize(-h).tickFormat(""))
      .attr("transform",`translate(0,${h})`);

    // Axes
    g.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(d => d.toFixed(0)+"%"));
    g.append("g").attr("class","axis")
      .call(d3.axisLeft(y).ticks(5).tickFormat(d => d.toFixed(0)+"%"));

    // Size by total mentions
    const rScale = d3.scaleSqrt()
      .domain([0, d3.max(items, d => d.admired + d.wanted)])
      .range([4, 20]);

    // Color by momentum (wanted - admired)
    const momScale = d3.scaleDiverging()
      .domain([d3.min(items,d=>d.momentum), 0, d3.max(items,d=>d.momentum)])
      .interpolator(d3.interpolateRdYlGn);

    items.forEach((d, i) => {
      const cx = x(d.admired_pct), cy = y(d.wanted_pct);

      const circ = g.append("circle")
        .attr("cx", cx).attr("cy", cy)
        .attr("r", 0)
        .attr("fill", momScale(d.momentum))
        .attr("stroke","#0d1117").attr("stroke-width",1.2)
        .attr("opacity",0.85).attr("cursor","pointer");

      circ.transition().duration(400).delay(i * 15)
        .attr("r", rScale(d.admired + d.wanted));

      // Labels for notable techs
      const notable = ["Python","JavaScript","TypeScript","Rust","Go","Kotlin","SQL","React","Swift","Dart","C++","Java"];
      if (notable.includes(d.technology)) {
        g.append("text")
          .attr("x", cx + rScale(d.admired+d.wanted) + 3)
          .attr("y", cy + 4)
          .attr("fill","#e6edf3").attr("font-size","10px")
          .text(d.technology);
      }

      circ.on("mousemove", ev => {
        Tooltip.show(`
          <div class="tt-title">${d.technology}</div>
          <div class="tt-row"><span>Admirada por</span><span class="tt-val">${d.admired_pct}%</span></div>
          <div class="tt-row"><span>Deseada por</span><span class="tt-val">${d.wanted_pct}%</span></div>
          <div class="tt-row"><span>Impulso</span><span class="tt-val" style="color:${d.momentum>=0?'#3fb950':'#f85149'}">${d.momentum>0?'+':''}${d.momentum.toLocaleString()}</span></div>
        `, ev);
      }).on("mouseleave", () => Tooltip.hide());
    });

    // Axis labels
    g.append("text").attr("x",w/2).attr("y",h+48)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("% de encuestados que admiran esta tecnología");
    svg.append("text")
      .attr("transform","rotate(-90)")
      .attr("x",-(H/2)).attr("y",14)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("% que desean usarla el próximo año");

    // Legend: color = momentum
    const legG = svg.append("g").attr("transform",`translate(${margin.left},${margin.top-28})`);
    const legW = 120;
    const defs = svg.append("defs");
    const grd  = defs.append("linearGradient").attr("id","mom-grad");
    grd.append("stop").attr("offset","0%").attr("stop-color","#f85149");
    grd.append("stop").attr("offset","50%").attr("stop-color","#d29922");
    grd.append("stop").attr("offset","100%").attr("stop-color","#3fb950");
    legG.append("rect").attr("width",legW).attr("height",8).attr("rx",3)
      .attr("fill","url(#mom-grad)");
    legG.append("text").attr("x",0).attr("y",20).attr("fill","#8b949e").attr("font-size","10px")
      .text("Perdiendo impulso");
    legG.append("text").attr("x",legW).attr("y",20).attr("text-anchor","end")
      .attr("fill","#8b949e").attr("font-size","10px").text("Ganando impulso");
  }

  return { render };
})();
