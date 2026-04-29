/* Chart 3 — Salary by Language (horizontal box plots) */

const Chart3 = (() => {
  let _data = null;

  function draw(langs) {
    const wrap = document.getElementById("chart3-wrap");
    wrap.innerHTML = "";

    const W = wrap.clientWidth || 860;
    const margin = { top: 20, right: 30, bottom: 60, left: 140 };
    const H = langs.length * 44 + margin.top + margin.bottom;
    const w = W - margin.left - margin.right;
    const h = H - margin.top - margin.bottom;

    const svg = d3.select(wrap).append("svg").attr("width", W).attr("height", H);
    const g   = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const allVals = langs.flatMap(d => [d.p10, d.p90]);
    const x = d3.scaleLinear().domain([0, d3.max(allVals) * 1.05]).range([0, w]);
    const y = d3.scaleBand().domain(langs.map(d => d.language)).range([0, h]).padding(0.3);

    const fmtK = v => v >= 1000 ? `$${(v/1000).toFixed(0)}k` : `$${v}`;

    g.append("g").attr("class","grid")
      .call(d3.axisBottom(x).ticks(6).tickSize(h).tickFormat(""))
      .attr("transform","translate(0,0)");

    g.append("g").attr("class","axis").call(d3.axisLeft(y).tickSize(0))
      .select(".domain").remove();
    g.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat(fmtK));

    const medians = langs.map(d => d.p50);
    const colorScale = d3.scaleSequential()
      .domain([d3.min(medians), d3.max(medians)])
      .interpolator(d3.interpolate("#30363d", "#58a6ff"));

    langs.forEach((d, i) => {
      const cy = y(d.language) + y.bandwidth() / 2;
      const bh = y.bandwidth();
      const col = colorScale(d.p50);
      const delay = i * 30;

      g.append("line").attr("class","box-whisker")
        .attr("y1", cy).attr("y2", cy)
        .attr("x1", x(d.p10)).attr("x2", x(d.p10))
        .transition().duration(500).delay(delay)
        .attr("x2", x(d.p90));

      g.append("rect").attr("class","box-iqr")
        .attr("x", x(d.p25)).attr("y", cy - bh*0.4)
        .attr("width", 0).attr("height", bh*0.8)
        .attr("fill", col).attr("opacity", 0.75).attr("rx", 3)
        .transition().duration(500).delay(delay)
        .attr("width", x(d.p75) - x(d.p25));

      g.append("line").attr("class","box-median")
        .attr("y1", cy - bh*0.4).attr("y2", cy + bh*0.4)
        .attr("x1", x(d.p50)).attr("x2", x(d.p50))
        .attr("opacity", 0)
        .transition().duration(300).delay(delay + 300)
        .attr("opacity", 1);

      [-1,1].forEach(side => {
        const xv = side === -1 ? d.p10 : d.p90;
        g.append("line").attr("class","box-whisker")
          .attr("x1", x(xv)).attr("x2", x(xv))
          .attr("y1", cy - bh*0.2).attr("y2", cy + bh*0.2)
          .attr("opacity",0).transition().duration(200).delay(delay+400).attr("opacity",1);
      });

      g.append("text")
        .attr("x", x(d.p50) + 4).attr("y", cy - bh*0.4 - 3)
        .attr("fill","#e6edf3").attr("font-size","10px").attr("font-weight","600")
        .text(fmtK(d.p50));

      g.append("rect")
        .attr("x", x(d.p10)).attr("y", cy - bh/2)
        .attr("width", x(d.p90)-x(d.p10)).attr("height", bh)
        .attr("fill","transparent")
        .on("mousemove", ev => {
          Tooltip.show(`
            <div class="tt-title">${d.language}</div>
            <div class="tt-row"><span>Salario P10</span><span class="tt-val">${fmtK(d.p10)}</span></div>
            <div class="tt-row"><span>P25</span><span class="tt-val">${fmtK(d.p25)}</span></div>
            <div class="tt-row"><span>Mediana</span><span class="tt-val">${fmtK(d.p50)}</span></div>
            <div class="tt-row"><span>P75</span><span class="tt-val">${fmtK(d.p75)}</span></div>
            <div class="tt-row"><span>P90</span><span class="tt-val">${fmtK(d.p90)}</span></div>
            <div class="tt-row"><span>Encuestados</span><span class="tt-val">${d.n.toLocaleString()}</span></div>
          `, ev);
        }).on("mouseleave", () => Tooltip.hide());
    });

    g.append("text").attr("x", w/2).attr("y", h + 48)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("Salario anual (USD)");
  }

  function render(data) {
    _data = data;
    const slider  = document.getElementById("chart3-slider");
    const label   = document.getElementById("chart3-n-label");
    const sortSel = document.getElementById("chart3-sort");

    function getFiltered() {
      const n    = parseInt(slider  ? slider.value  : 15, 10);
      const sort = sortSel ? sortSel.value : "desc";
      if (label) label.textContent = n;

      let langs = [..._data.data];
      if (sort === "desc")      langs.sort((a, b) => b.p50 - a.p50);
      else if (sort === "asc")  langs.sort((a, b) => a.p50 - b.p50);
      else                       langs.sort((a, b) => a.language.localeCompare(b.language));
      return langs.slice(0, n);
    }

    function redraw() { draw(getFiltered()); }

    if (slider) {
      slider.oninput  = () => { if (label) label.textContent = slider.value; };
      slider.onchange = redraw;
    }
    if (sortSel) sortSel.onchange = redraw;

    redraw();
  }

  return { render };
})();
