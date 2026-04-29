/* Gráfica 6 — Salario por Región/Continente con brecha LATAM destacada */

const Chart6 = (() => {
  const REGION_COLORS = {
    "América del Norte":      "#58a6ff",
    "Europa Occidental":      "#3fb950",
    "Asia Oriental y Pacífico":"#d2a8ff",
    "Medio Oriente":          "#ffa657",
    "Europa del Este":        "#79c0ff",
    "Asia del Sur":           "#56d364",
    "América Latina":         "#f78166",  // destacado
    "África Subsahariana":    "#ff7b72",
  };

  function render(data) {
    const wrap = document.getElementById("chart6-wrap");
    wrap.innerHTML = "";

    const regions = data.regions;
    const W = wrap.clientWidth || 860;
    const margin = { top: 50, right: 40, bottom: 70, left: 190 };
    const H = regions.length * 80 + margin.top + margin.bottom;
    const w = W - margin.left - margin.right;
    const h = H - margin.top - margin.bottom;

    const fmtK = v => `$${(v/1000).toFixed(0)}k`;

    const allMaxes = regions.map(d => d.p90);
    const x = d3.scaleLinear().domain([0, d3.max(allMaxes) * 1.06]).range([0, w]);
    const y = d3.scaleBand()
      .domain(regions.map(d => d.region))
      .range([0, h]).padding(0.28);

    const svg = d3.select(wrap).append("svg").attr("width", W).attr("height", H);
    const g   = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    // Línea de mediana global
    g.append("line")
      .attr("x1", x(data.global_median)).attr("x2", x(data.global_median))
      .attr("y1", -10).attr("y2", h + 10)
      .attr("stroke","#8b949e").attr("stroke-width",1).attr("stroke-dasharray","4 3").attr("opacity",0.6);
    g.append("text")
      .attr("x", x(data.global_median) + 4).attr("y", -14)
      .attr("fill","#8b949e").attr("font-size","10px")
      .text(`Mediana global: ${fmtK(data.global_median)}`);

    // Cuadrícula
    g.append("g").attr("class","grid")
      .call(d3.axisBottom(x).ticks(6).tickSize(h).tickFormat(""))
      .attr("transform","translate(0,0)");

    // Eje Y
    g.append("g").attr("class","axis").call(d3.axisLeft(y).tickSize(0))
      .select(".domain").remove();

    // Eje X
    g.append("g").attr("class","axis").attr("transform",`translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat(fmtK));

    regions.forEach((d, i) => {
      const col   = REGION_COLORS[d.region] || "#8b949e";
      const cy    = y(d.region) + y.bandwidth()/2;
      const bh    = y.bandwidth();
      const delay = i * 40;
      const isLatam = d.is_latam;

      // Fondo destacado para LATAM
      if (isLatam) {
        g.append("rect")
          .attr("x", -margin.left).attr("y", y(d.region) - 4)
          .attr("width", w + margin.left + margin.right).attr("height", bh + 8)
          .attr("fill", col).attr("opacity", 0.05).attr("rx", 4);
        g.append("text")
          .attr("x", w + 6).attr("y", cy - bh*0.35 - 2)
          .attr("fill", col).attr("font-size","9.5px").attr("font-weight","700")
          .text("▶ LATAM");
      }

      // Banda P10–P90 (muy tenue)
      g.append("rect")
        .attr("x", x(d.p10)).attr("y", cy - bh*0.18)
        .attr("width", 0).attr("height", bh*0.36)
        .attr("fill", col).attr("opacity", 0.15).attr("rx", 2)
        .transition().duration(500).delay(delay)
        .attr("width", x(d.p90) - x(d.p10));

      // Banda IQR P25–P75
      g.append("rect")
        .attr("x", x(d.p25)).attr("y", cy - bh*0.35)
        .attr("width", 0).attr("height", bh*0.7)
        .attr("fill", col).attr("opacity", isLatam ? 0.6 : 0.4).attr("rx", 3)
        .transition().duration(500).delay(delay)
        .attr("width", x(d.p75) - x(d.p25));

      // Barra de mediana
      g.append("rect")
        .attr("x", 0).attr("y", cy - bh*0.22)
        .attr("width", 0).attr("height", bh*0.44)
        .attr("fill", col).attr("opacity", isLatam ? 1 : 0.85).attr("rx", 2)
        .transition().duration(520).delay(delay)
        .attr("width", x(d.p50));

      // Línea de mediana (marcador)
      g.append("rect")
        .attr("x", x(d.p50)-1.5).attr("y", cy - bh*0.35)
        .attr("width", 3).attr("height", bh*0.7)
        .attr("fill","#fff").attr("opacity", 0)
        .transition().duration(150).delay(delay+450).attr("opacity",0.9);

      // Etiqueta de mediana
      g.append("text")
        .attr("x", x(d.p50) + 6).attr("y", cy + 4)
        .attr("fill","#e6edf3").attr("font-size","11px").attr("font-weight","700")
        .text(fmtK(d.p50));

      // Anotación de brecha vs Norteamérica para LATAM
      if (isLatam && data.nafta_median > 0) {
        const mult = (data.nafta_median / d.p50).toFixed(1);
        g.append("text")
          .attr("x", x(d.p50) + 56).attr("y", cy - bh*0.4 - 2)
          .attr("fill", col).attr("font-size","10px").attr("font-weight","700")
          .text(`${mult}× menos que EE.UU.`);
      }

      // Puntos por país (scatter sobre la banda)
      d.countries.forEach((ct, ci) => {
        g.append("circle")
          .attr("cx", x(ct.median)).attr("cy", cy - bh*0.5 - 6 + (ci % 2) * 5)
          .attr("r", 0).attr("fill", col).attr("opacity", 0.7)
          .attr("stroke","#0d1117").attr("stroke-width",0.8)
          .transition().duration(300).delay(delay + 400 + ci * 30)
          .attr("r", 3.5);
      });

      // Hit-area tooltip
      g.append("rect")
        .attr("x",0).attr("y", y(d.region))
        .attr("width", Math.max(x(d.p90), x(d.p50)) + 60).attr("height", bh)
        .attr("fill","transparent")
        .on("mousemove", ev => {
          const topCtry = d.countries.slice(0,3).map(c => `${c.country}: ${fmtK(c.median)}`).join("<br>");
          Tooltip.show(`
            <div class="tt-title">${d.region}</div>
            <div class="tt-row"><span>Mediana</span><span class="tt-val">${fmtK(d.p50)}</span></div>
            <div class="tt-row"><span>P25 – P75</span><span class="tt-val">${fmtK(d.p25)} – ${fmtK(d.p75)}</span></div>
            <div class="tt-row"><span>P10 – P90</span><span class="tt-val">${fmtK(d.p10)} – ${fmtK(d.p90)}</span></div>
            <div class="tt-row"><span>Encuestados</span><span class="tt-val">${d.n.toLocaleString()}</span></div>
            <div style="margin-top:6px;font-size:11px;color:#8b949e">${topCtry}</div>
          `, ev);
        }).on("mouseleave", () => Tooltip.hide());
    });

    // Eje X etiqueta
    g.append("text").attr("x",w/2).attr("y",h+52)
      .attr("text-anchor","middle").attr("fill","#8b949e").attr("font-size","12px")
      .text("Salario anual (USD) — barra central = mediana, banda oscura = IQR, banda tenue = P10–P90");

    // Anotación brecha LATAM vs EU
    const latam_pct = Math.round((1 - data.latam_median/data.eu_median) * 100);
    svg.append("text")
      .attr("x", margin.left).attr("y", margin.top - 26)
      .attr("fill","#f78166").attr("font-size","11.5px").attr("font-weight","700")
      .text(`Brecha LATAM vs Europa Occ.: ${latam_pct}% menos | vs EE.UU.: ${Math.round((1-data.latam_median/data.nafta_median)*100)}% menos`);
  }

  return { render };
})();
