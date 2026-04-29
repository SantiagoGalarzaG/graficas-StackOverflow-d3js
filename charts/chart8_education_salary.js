/* Chart 8 — Education vs Salary (box plots, ordered by credential level) */

const Chart8 = (() => {
  function render(data) {
    const wrap = document.getElementById("chart8-wrap");
    wrap.innerHTML = "";
    const items = data.data;

    const W = wrap.clientWidth || 860;
    const margin = { top: 30, right: 40, bottom: 80, left: 60 };
    const H = 440;
    const w = W - margin.left - margin.right;
    const h = H - margin.top - margin.bottom;

    const svg = d3.select(wrap).append("svg").attr("width", W).attr("height", H);
    const g   = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const fmtK = v => `$${(v/1000).toFixed(0)}k`;

    const maxVal = d3.max(items, d => d.p90) * 1.05;
    const y = d3.scaleLinear().domain([0, maxVal]).range([h, 0]);
    const x = d3.scaleBand().domain(items.map(d => d.education)).range([0, w]).padding(0.35);

    // Grid
    g.append("g").attr("class","grid")
      .call(d3.axisLeft(y).ticks(6).tickSize(-w).tickFormat(""));

    // Axes
    g.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(x).tickSize(0))
      .selectAll("text")
      .attr("transform","rotate(-30)").attr("text-anchor","end")
      .attr("dy","0.5em").attr("dx","-0.5em");

    g.append("g").attr("class","axis")
      .call(d3.axisLeft(y).ticks(6).tickFormat(fmtK));

    // Median trend line
    const lineGen = d3.line()
      .x(d => x(d.education) + x.bandwidth()/2)
      .y(d => y(d.p50));

    const path = g.append("path")
      .datum(items)
      .attr("d", lineGen)
      .attr("fill","none")
      .attr("stroke","#f78166")
      .attr("stroke-width",1.5)
      .attr("stroke-dasharray","4 3")
      .attr("opacity",0.6);

    const totalLen = path.node().getTotalLength();
    path.attr("stroke-dasharray",`${totalLen} ${totalLen}`)
      .attr("stroke-dashoffset",totalLen)
      .transition().duration(800).delay(200)
      .attr("stroke-dashoffset",0);

    const colors = d3.schemeTableau10;

    items.forEach((d, i) => {
      const cx = x(d.education) + x.bandwidth()/2;
      const bw = x.bandwidth();
      const col = colors[i % colors.length];
      const delay = i * 60;

      // Whisker line p10–p90
      g.append("line").attr("class","box-whisker")
        .attr("x1",cx).attr("x2",cx)
        .attr("y1",y(d.p10)).attr("y2",y(d.p10))
        .transition().duration(450).delay(delay)
        .attr("y2",y(d.p90));

      // IQR box
      g.append("rect").attr("class","box-iqr")
        .attr("x",cx - bw*0.35).attr("y",y(d.p75))
        .attr("width",bw*0.7).attr("height",0)
        .attr("fill",col).attr("opacity",0.75).attr("rx",3)
        .transition().duration(450).delay(delay)
        .attr("height",y(d.p25)-y(d.p75));

      // Median line
      g.append("line").attr("class","box-median")
        .attr("x1",cx - bw*0.35).attr("x2",cx + bw*0.35)
        .attr("y1",y(d.p50)).attr("y2",y(d.p50))
        .attr("opacity",0)
        .transition().duration(200).delay(delay+350).attr("opacity",1);

      // Whisker caps
      [d.p10, d.p90].forEach(pv => {
        g.append("line").attr("class","box-whisker")
          .attr("x1",cx - bw*0.18).attr("x2",cx + bw*0.18)
          .attr("y1",y(pv)).attr("y2",y(pv))
          .attr("opacity",0).transition().duration(200).delay(delay+400).attr("opacity",1);
      });

      // Median label above box
      g.append("text")
        .attr("x",cx).attr("y",y(d.p75)-6)
        .attr("text-anchor","middle").attr("fill","#e6edf3").attr("font-size","10px").attr("font-weight","600")
        .text(fmtK(d.p50));

      // Hover area
      g.append("rect")
        .attr("x",cx - bw/2).attr("y",y(d.p90)-10)
        .attr("width",bw).attr("height",y(d.p10)-y(d.p90)+20)
        .attr("fill","transparent")
        .on("mousemove", ev => {
          Tooltip.show(`
            <div class="tt-title">${d.education}</div>
            <div class="tt-row"><span>P10</span><span class="tt-val">${fmtK(d.p10)}</span></div>
            <div class="tt-row"><span>P25</span><span class="tt-val">${fmtK(d.p25)}</span></div>
            <div class="tt-row"><span>Mediana</span><span class="tt-val">${fmtK(d.p50)}</span></div>
            <div class="tt-row"><span>P75</span><span class="tt-val">${fmtK(d.p75)}</span></div>
            <div class="tt-row"><span>P90</span><span class="tt-val">${fmtK(d.p90)}</span></div>
            <div class="tt-row"><span>n</span><span class="tt-val">${d.n.toLocaleString()}</span></div>
          `, ev);
        }).on("mouseleave", () => Tooltip.hide());
    });

    // Y label
    svg.append("text")
      .attr("transform","rotate(-90)")
      .attr("x",-(H/2)).attr("y",14)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("Salario anual (USD)");
  }

  return { render };
})();
