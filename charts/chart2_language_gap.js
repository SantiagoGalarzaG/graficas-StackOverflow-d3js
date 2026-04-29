/* Gráfica 2 — Lenguajes usados vs deseados (gráfico mariposa / divergente) */

const Chart2 = (() => {
  let _data = null;

  function draw(langs) {
    const wrap = document.getElementById("chart2-wrap");
    wrap.innerHTML = "";

    const W          = wrap.clientWidth || 860;
    const labelW     = 130;
    const margin     = { top: 72, right: 58, bottom: 50, left: 20 };
    const panelW     = (W - margin.left - margin.right - labelW) / 2;
    const H          = langs.length * 38 + margin.top + margin.bottom;
    const h          = H - margin.top - margin.bottom;

    const COL_HAVE = "#58a6ff";
    const COL_WANT = "#f78166";

    const maxPct = d3.max(langs, d => Math.max(d.have_pct, d.want_pct)) * 1.08;

    const xL = d3.scaleLinear().domain([0, maxPct]).range([panelW, 0]);
    const xR = d3.scaleLinear().domain([0, maxPct]).range([0, panelW]);
    const y  = d3.scaleBand().domain(langs.map(d => d.language)).range([0, h]).padding(0.22);

    const svg = d3.select(wrap).append("svg").attr("width", W).attr("height", H);

    const gL = svg.append("g").attr("transform",`translate(${margin.left},${margin.top})`);
    const gC = svg.append("g").attr("transform",`translate(${margin.left + panelW},${margin.top})`);
    const gR = svg.append("g").attr("transform",`translate(${margin.left + panelW + labelW},${margin.top})`);

    svg.append("text").attr("x", margin.left + panelW/2).attr("y", margin.top - 10)
      .attr("text-anchor","middle").attr("fill", COL_HAVE)
      .attr("font-size","12px").attr("font-weight","700")
      .text("← Uso actual");
    svg.append("text").attr("x", margin.left + panelW + labelW + panelW/2).attr("y", margin.top - 10)
      .attr("text-anchor","middle").attr("fill", COL_WANT)
      .attr("font-size","12px").attr("font-weight","700")
      .text("Desea usar →");

    gL.append("g").attr("class","grid")
      .call(d3.axisBottom(xL).ticks(4).tickSize(h).tickFormat(""))
      .attr("transform","translate(0,0)");
    gR.append("g").attr("class","grid")
      .call(d3.axisBottom(xR).ticks(4).tickSize(h).tickFormat(""))
      .attr("transform","translate(0,0)");

    gC.append("line").attr("x1",0).attr("x2",0).attr("y1",0).attr("y2",h)
      .attr("stroke","#30363d").attr("stroke-width",1);
    gC.append("line").attr("x1",labelW).attr("x2",labelW).attr("y1",0).attr("y2",h)
      .attr("stroke","#30363d").attr("stroke-width",1);

    gL.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(xL).ticks(4).tickFormat(d => d + "%"));
    gR.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(xR).ticks(4).tickFormat(d => d + "%"));

    langs.forEach(d => {
      const cy = y(d.language) + y.bandwidth()/2;
      gC.append("text")
        .attr("x", labelW/2).attr("y", cy + 4)
        .attr("text-anchor","middle")
        .attr("fill","#e6edf3").attr("font-size","11px")
        .text(d.language);
    });

    langs.forEach((d, i) => {
      const delay = i * 22;

      gL.append("rect")
        .attr("x", xL(0)).attr("y", y(d.language))
        .attr("width", 0).attr("height", y.bandwidth())
        .attr("fill", COL_HAVE).attr("opacity", 0.85).attr("rx", 2)
        .transition().duration(550).delay(delay)
        .attr("x", xL(d.have_pct))
        .attr("width", xL(0) - xL(d.have_pct));

      gR.append("rect")
        .attr("x", 0).attr("y", y(d.language))
        .attr("width", 0).attr("height", y.bandwidth())
        .attr("fill", COL_WANT).attr("opacity", 0.85).attr("rx", 2)
        .transition().duration(550).delay(delay + 25)
        .attr("width", xR(d.want_pct));

      const gap     = d.want_pct - d.have_pct;
      const gapCol  = gap > 0 ? "#3fb950" : gap < 0 ? "#f85149" : "#8b949e";
      const gapSign = gap > 0 ? "+" : "";
      gR.append("text")
        .attr("x", panelW + 6).attr("y", y(d.language) + y.bandwidth()/2 + 4)
        .attr("fill", gapCol).attr("font-size","10.5px").attr("font-weight","600")
        .text(gapSign + gap.toFixed(1) + "%");

      const hitW = xL(0) - xL(d.have_pct) + labelW + xR(d.want_pct);
      gL.append("rect")
        .attr("x", xL(d.have_pct)).attr("y", y(d.language))
        .attr("width", hitW).attr("height", y.bandwidth())
        .attr("fill","transparent")
        .on("mousemove", ev => {
          Tooltip.show(`
            <div class="tt-title">${d.language}</div>
            <div class="tt-row"><span>Uso actual</span><span class="tt-val">${d.have_pct}%</span></div>
            <div class="tt-row"><span>Desea usar</span><span class="tt-val">${d.want_pct}%</span></div>
            <div class="tt-row"><span>Brecha</span><span class="tt-val" style="color:${gapCol}">${gapSign}${gap.toFixed(1)}%</span></div>
            <div class="tt-row"><span>Usuarios actuales</span><span class="tt-val">${d.have_count.toLocaleString()}</span></div>
          `, ev);
        }).on("mouseleave", () => Tooltip.hide());
    });

    // ── Leyenda horizontal centrada encima de los paneles ────────────────
    const LEGEND = [["Creciendo", "#3fb950"], ["Estable", "#8b949e"], ["Declinando", "#f85149"]];
    const legItemW = 90;
    let lx = (W - LEGEND.length * legItemW) / 2;
    const legBaseY = margin.top - 44;
    svg.append("text")
      .attr("x", W / 2).attr("y", legBaseY - 6)
      .attr("text-anchor", "middle")
      .attr("fill", "#8b949e").attr("font-size", "10px").attr("font-weight", "600")
      .text("Brecha (desea usar − uso actual)");
    LEGEND.forEach(([label, col]) => {
      svg.append("rect").attr("x", lx).attr("y", legBaseY + 2)
        .attr("width", 10).attr("height", 10).attr("fill", col).attr("rx", 2);
      svg.append("text").attr("x", lx + 14).attr("y", legBaseY + 11)
        .attr("fill", "#8b949e").attr("font-size", "10.5px").text(label);
      lx += legItemW;
    });
  }

  function render(data) {
    _data = data;
    const slider = document.getElementById("chart2-slider");
    const label  = document.getElementById("chart2-n-label");

    const getN = () => parseInt(slider ? slider.value : 20, 10);

    function redraw() {
      const n = getN();
      if (label) label.textContent = n;
      const langs = [..._data.languages]
        .sort((a, b) => b.have_count - a.have_count)
        .slice(0, n);
      draw(langs);
    }

    if (slider) {
      slider.oninput = () => {
        if (label) label.textContent = slider.value;
      };
      slider.onchange = redraw;
    }

    redraw();
  }

  return { render };
})();
