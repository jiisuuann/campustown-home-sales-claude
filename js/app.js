/* College-town home sales dashboard (Part 2).
   Every figure is computed here, in the browser, from data/dashboard_sales.json. */
(() => {
  "use strict";

  // ---------- Rules (stated on the page under "Data notes") ----------
  const PRICE_MIN = 10000;      // below this a "sale" is not a market sale (data sheet, problem 3)
  const PRICE_MAX = 5000000;    // above this values run to $81.5M, not plausible for one home
  const MIN_GROUP = 10;         // groups with fewer sales are shown faded and never chosen as an answer
  const STATE_NAMES = { CA: "California", FL: "Florida", GA: "Georgia", IA: "Iowa", IL: "Illinois", IN: "Indiana",
    MI: "Michigan", NC: "North Carolina", PA: "Pennsylvania", VA: "Virginia", WI: "Wisconsin" };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // ---------- Formatting & statistics ----------
  const fmt$ = v => (v == null || isNaN(v)) ? "—" : (v < 0 ? "−$" : "$") + Math.round(Math.abs(v)).toLocaleString("en-US");
  const fmtK = v => v >= 1e6 ? "$" + d3.format(".3~")(v / 1e6) + "M" : "$" + d3.format(".3~")(v / 1e3) + "K";
  const fmtN = v => v.toLocaleString("en-US");
  const fmtPct = (v, d = 1) => (v == null || isNaN(v)) ? "—" : (v * 100).toFixed(d) + "%";
  const signPct = v => (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function median(values) {
    if (!values.length) return null;
    const s = Float64Array.from(values).sort();
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  const mean = values => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  const $ = id => document.getElementById(id);

  // ---------- State ----------
  let ROWS = [], VALID = [], CITIES = [], UNIS = [], RANGE = {}, US_TOPO = null;
  const sel = { uni: null, city: null };

  // ---------- Load ----------
  Promise.all([
    fetch("data/dashboard_sales.json").then(r => { if (!r.ok) throw new Error("data " + r.status); return r.json(); }),
    fetch("vendor/us-states-10m.json").then(r => { if (!r.ok) throw new Error("map " + r.status); return r.json(); })
  ]).then(([data, us]) => {
    US_TOPO = us;
    prepare(data);
    initTheme();
    initMap(us);
    initOverview();
    initQuestions();
    renderOfficial();
    initInteractive();
    renderNotes();
    setSelection(null, null, false);
    let t; window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(renderAllCharts, 200); });
  }).catch(err => {
    $("hero-text").textContent = "The data could not be loaded (" + err.message + "). Reload the page to try again.";
    console.error(err);
  });

  function prepare(data) {
    const c = data.columns;
    UNIS = data.universities.map((name, id) => ({ id, name }));
    CITIES = data.cities.map((d, id) => ({ id, name: d.city, state: d.state, label: d.city + ", " + d.state }));
    for (let i = 0; i < data.rows; i++) {
      const date = c.date[i];
      // listing_id is the key: rows sharing a street address are separate sales and all stay.
      // Blank values stay null, never 0.
      const list = c.list[i], contract = c.contract[i];
      const r = {
        id: c.id[i], city: c.city[i], uni: c.uni[i], miles: c.miles[i], date, price: c.price[i], beds: c.beds[i],
        area: c.area[i], built: c.built[i], garage: c.garage[i], basement: c.basement[i], fireplace: c.fireplace[i],
        list, contract, tax: c.tax[i], lat: c.lat[i], lon: c.lon[i],
        year: date ? +date.slice(0, 4) : null, month: date ? +date.slice(5, 7) : null,
        // Days on market = contract_date − list_date, only when both dates exist (for later rounds).
        dom: list && contract ? Math.round((Date.parse(contract) - Date.parse(list)) / 864e5) : null
      };
      r.state = CITIES[r.city].state;
      r.valid = r.price >= PRICE_MIN && r.price <= PRICE_MAX;
      ROWS.push(r);
    }
    VALID = ROWS.filter(r => r.valid);
    const dates = ROWS.map(r => r.date).filter(Boolean).sort();
    RANGE = { min: dates[0], max: dates[dates.length - 1], years: [...new Set(VALID.filter(r => r.year).map(r => r.year))].sort() };
    // City facts: dominant campus, sales, median coordinates (marker position).
    CITIES.forEach(city => {
      const rs = ROWS.filter(r => r.city === city.id);
      const byUni = d3.rollup(rs, v => v.length, r => r.uni);
      city.uni = [...byUni].sort((a, b) => b[1] - a[1])[0][0];
      city.lat = median(rs.map(r => r.lat)); city.lon = median(rs.map(r => r.lon));
      city.n = VALID.filter(r => r.city === city.id).length;
    });
    UNIS.forEach(u => { u.cities = CITIES.filter(c => c.uni === u.id).sort((a, b) => b.n - a.n); });
    const excludedLow = ROWS.filter(r => r.price < PRICE_MIN).length, excludedHigh = ROWS.filter(r => r.price > PRICE_MAX).length;
    RANGE.excludedLow = excludedLow; RANGE.excludedHigh = excludedHigh;
    $("hero-text").textContent = `${fmtN(ROWS.length)} completed home sales in ${CITIES.length} cities around ${UNIS.length} university campuses in ${new Set(CITIES.map(c => c.state)).size} states, closed between ${longDate(RANGE.min)} and ${longDate(RANGE.max)}. The median sale price across all ${fmtN(VALID.length)} sales used is ${fmt$(median(VALID.map(r => r.price)))}.`;
  }
  const longDate = d => new Date(d + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  // ---------- Theme ----------
  function isDark() {
    const t = document.documentElement.dataset.theme;
    return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function initTheme() {
    const btn = $("theme-toggle");
    const sync = () => {
      const dark = isDark();
      $("theme-text").textContent = dark ? "Light" : "Dark";
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    };
    btn.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked: theme still switches */ }
      sync(); drawDots();
    });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { sync(); drawDots(); });
    sync();
  }

  // ---------- Tooltip ----------
  const tip = $("tooltip");
  function showTip(event, html) {
    tip.innerHTML = html; tip.style.opacity = 1;
    const pad = 14, w = tip.offsetWidth, h = tip.offsetHeight;
    let x = event.clientX + pad, y = event.clientY + pad;
    if (x + w > innerWidth - 8) x = event.clientX - w - pad;
    if (y + h > innerHeight - 8) y = event.clientY - h - pad;
    tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
  }
  const hideTip = () => { tip.style.opacity = 0; };

  // ---------- Generic charts ----------
  const widthOf = el => Math.max(260, el.clientWidth || 600);
  function newSvg(el, W, H, label) {
    return d3.select(el).html("").append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", label || "");
  }
  function attachTip(sel, html) {
    sel.on("mousemove", (e, d) => showTip(e, html(d))).on("mouseleave", hideTip);
  }

  // Horizontal ranked bars. items: {label, value, hl, faded, tip}
  function hBar(el, items, o) {
    const W = widthOf(el), rowH = o.rowH || 24, top = 4;
    const labelW = Math.min(132, W * 0.38), right = 74;
    const H = top + items.length * rowH + 24;
    const x = d3.scaleLinear().domain([0, o.max || d3.max(items, d => d.value) || 1]).nice().range([labelW, W - right]);
    const svg = newSvg(el, W, H, o.aria);
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${top + items.length * rowH})`)
      .call(d3.axisBottom(x).ticks(Math.max(2, Math.floor((W - labelW - right) / 80))).tickFormat(o.tick || o.fmt).tickSizeOuter(0))
      .call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("y2", -items.length * rowH));
    const g = svg.selectAll("g.row").data(items).join("g").attr("transform", (d, i) => `translate(0,${top + i * rowH})`);
    g.append("text").attr("class", d => "cat-label" + (d.hl ? " hl" : "")).attr("x", labelW - 8).attr("y", rowH / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(d => d.label);
    g.append("rect").attr("class", d => "bar" + (d.hl ? " hl" : "") + (d.faded ? " faded" : ""))
      .attr("x", labelW).attr("y", rowH * 0.2).attr("height", rowH * 0.6).attr("rx", 3).attr("width", d => Math.max(0, x(d.value) - labelW));
    g.append("text").attr("class", "bar-label").attr("x", d => x(d.value) + 5).attr("y", rowH / 2).attr("dy", "0.35em").text(d => o.fmt(d.value));
    const hit = g.append("rect").attr("class", "hit" + (o.onClick ? " clickable" : "")).attr("width", W).attr("height", rowH);
    attachTip(hit, d => d.tip);
    if (o.onClick) hit.on("click", (e, d) => o.onClick(d));
  }

  // Horizontal paired bars. groups: {label, a, b, hl, tip}; series: [{name, cls}]
  function pairBar(el, groups, series, o) {
    const W = widthOf(el), rowH = 40, top = 4, labelW = Math.min(132, W * 0.38), right = 74;
    const H = top + groups.length * rowH + 24;
    const x = d3.scaleLinear().domain([0, d3.max(groups, d => Math.max(d.a || 0, d.b || 0)) || 1]).nice().range([labelW, W - right]);
    const svg = newSvg(el, W, H, o.aria);
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${top + groups.length * rowH})`)
      .call(d3.axisBottom(x).ticks(Math.max(2, Math.floor((W - labelW - right) / 80))).tickFormat(fmtK).tickSizeOuter(0))
      .call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("y2", -groups.length * rowH));
    const g = svg.selectAll("g.row").data(groups).join("g").attr("transform", (d, i) => `translate(0,${top + i * rowH})`);
    g.append("text").attr("class", d => "cat-label" + (d.hl ? " hl" : "")).attr("x", labelW - 8).attr("y", rowH / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(d => d.label);
    ["a", "b"].forEach((k, j) => {
      const y = 6 + j * 15;
      g.filter(d => d[k] != null).append("rect").attr("class", "bar " + series[j].cls).attr("x", labelW).attr("y", y).attr("height", 13).attr("rx", 3)
        .attr("width", d => Math.max(0, x(d[k]) - labelW));
      g.filter(d => d[k] != null).append("text").attr("class", "bar-label").attr("x", d => x(d[k]) + 5).attr("y", y + 6.5).attr("dy", "0.35em").text(d => fmtK(d[k]));
    });
    attachTip(g.append("rect").attr("class", "hit").attr("width", W).attr("height", rowH), d => d.tip);
  }

  // Vertical bars over ordered categories. items: {label, value, hl, faded, tip}
  function vBar(el, items, o) {
    const W = widthOf(el), H = o.height || 260, m = { t: 18, r: 8, b: 34, l: 54 };
    const x = d3.scaleBand().domain(items.map(d => d.label)).range([m.l, W - m.r]).padding(0.22);
    const y = d3.scaleLinear().domain([0, d3.max(items, d => d.value) || 1]).nice().range([H - m.b, m.t]);
    const svg = newSvg(el, W, H, o.aria);
    svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat(o.tick || o.fmt).tickSizeOuter(0))
      .call(g => g.select(".domain").remove())
      .call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("x2", W - m.l - m.r));
    const every = Math.ceil(items.length / Math.max(1, Math.floor((W - m.l) / 46)));
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${H - m.b})`)
      .call(d3.axisBottom(x).tickSizeOuter(0).tickFormat((d, i) => i % every ? "" : (o.short ? o.short(d) : d)));
    const g = svg.selectAll("g.col").data(items).join("g");
    g.append("rect").attr("class", d => "bar" + (d.hl ? " hl" : "") + (d.faded ? " faded" : ""))
      .attr("x", d => x(d.label)).attr("width", x.bandwidth()).attr("y", d => y(d.value)).attr("height", d => Math.max(0, y(0) - y(d.value))).attr("rx", 3);
    if (x.bandwidth() > 38) g.append("text").attr("class", "bar-label").attr("text-anchor", "middle")
      .attr("x", d => x(d.label) + x.bandwidth() / 2).attr("y", d => y(d.value) - 5).text(d => d.value ? o.fmt(d.value) : "");
    attachTip(g.append("rect").attr("class", "hit").attr("x", d => x(d.label) - x.step() * x.paddingInner() / 2).attr("width", x.step())
      .attr("y", m.t).attr("height", H - m.t - m.b), d => d.tip);
  }

  // Line over ordered periods. pts: {label, value, partial, tip}
  function lineChart(el, pts, o) {
    const W = widthOf(el), H = 270, m = { t: 16, r: 14, b: 34, l: 58 };
    const x = d3.scalePoint().domain(pts.map(d => d.label)).range([m.l + 10, W - m.r - 10]);
    const vals = pts.filter(d => d.value != null).map(d => d.value);
    const y = d3.scaleLinear().domain([d3.min(vals) * 0.92, d3.max(vals) * 1.05]).nice().range([H - m.b, m.t]);
    const svg = newSvg(el, W, H, o.aria);
    svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(fmtK).tickSizeOuter(0))
      .call(g => g.select(".domain").remove()).call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("x2", W - m.l - m.r));
    const every = Math.ceil(pts.length / Math.max(1, Math.floor((W - m.l) / 62)));
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${H - m.b})`)
      .call(d3.axisBottom(x).tickSizeOuter(0).tickFormat((d, i) => i % every ? "" : d));
    const line = d3.line().defined(d => d.value != null).x(d => x(d.label)).y(d => y(d.value));
    svg.append("path").attr("class", "line").attr("d", line(pts));
    svg.selectAll("circle.dot").data(pts.filter(d => d.value != null)).join("circle")
      .attr("class", d => "dot" + (d.partial ? " partial" : "")).attr("r", 4.5).attr("cx", d => x(d.label)).attr("cy", d => y(d.value));
    // Crosshair: nearest period under the pointer.
    const cross = svg.append("line").attr("class", "ref-line").attr("y1", m.t).attr("y2", H - m.b).style("opacity", 0);
    svg.append("rect").attr("class", "hit").attr("x", m.l).attr("y", m.t).attr("width", W - m.l - m.r).attr("height", H - m.t - m.b)
      .on("mousemove", e => {
        const [px] = d3.pointer(e);
        const d = pts.reduce((a, b) => Math.abs(x(b.label) - px) < Math.abs(x(a.label) - px) ? b : a);
        cross.attr("x1", x(d.label)).attr("x2", x(d.label)).style("opacity", 1);
        showTip(e, d.tip);
      }).on("mouseleave", () => { cross.style("opacity", 0); hideTip(); });
  }

  // Histogram of prices with a dashed median line.
  function histogram(el, bins, binW, cap, med, aria) {
    const W = widthOf(el), H = 270, m = { t: 22, r: 10, b: 34, l: 52 };
    const x = d3.scaleLinear().domain([0, cap + binW]).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, d3.max(bins, d => d.n) || 1]).nice().range([H - m.b, m.t]);
    const svg = newSvg(el, W, H, aria);
    svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(d3.format(",")).tickSizeOuter(0))
      .call(g => g.select(".domain").remove()).call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("x2", W - m.l - m.r));
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${H - m.b})`)
      .call(d3.axisBottom(x).ticks(Math.max(3, Math.floor(W / 90))).tickFormat(v => v > cap ? "" : fmtK(v)).tickSizeOuter(0));
    const g = svg.selectAll("g.bin").data(bins).join("g");
    g.append("rect").attr("class", d => "bar" + (d.over ? " s2" : "")).attr("x", d => x(d.x0) + 1).attr("width", d => Math.max(1, x(d.x1) - x(d.x0) - 2))
      .attr("y", d => y(d.n)).attr("height", d => y(0) - y(d.n)).attr("rx", 2);
    attachTip(g.append("rect").attr("class", "hit").attr("x", d => x(d.x0)).attr("width", d => x(d.x1) - x(d.x0)).attr("y", m.t).attr("height", H - m.t - m.b), d => d.tip);
    if (med != null && med <= cap) {
      svg.append("line").attr("class", "ref-line").attr("x1", x(med)).attr("x2", x(med)).attr("y1", m.t - 6).attr("y2", H - m.b);
      svg.append("text").attr("class", "ref-label").attr("x", x(med) + 4).attr("y", m.t - 8).text("Median " + fmtK(med));
    }
  }

  // Table builder. cols: [{h, r}], rows: [{cells, hl, cls, onClick}]
  function table(id, caption, cols, rows) {
    const t = $(id);
    t.innerHTML = `<caption>${esc(caption)}</caption><thead><tr>${cols.map(c => `<th scope="col"${c.r ? ' class="r"' : ""}>${esc(c.h)}</th>`).join("")}</tr></thead>` +
      `<tbody>${rows.map((row, i) => `<tr data-i="${i}" class="${[row.hl ? "hl" : "", row.onClick ? "clickable" : "", row.cls || ""].join(" ").trim()}">${row.cells.map((v, j) => `<td${cols[j].r ? ' class="r"' : ""}>${v}</td>`).join("")}</tr>`).join("")}</tbody>`;
    rows.forEach((row, i) => { if (row.onClick) t.querySelector(`tr[data-i="${i}"]`).addEventListener("click", row.onClick); });
  }
  const answer = (q, big, say) => { $(q + "-big").innerHTML = big; $(q + "-say").innerHTML = say; };
  const legend = (id, series) => { $(id).innerHTML = series.map(s => `<span><i style="background:var(${s.v})"></i>${esc(s.name)}</span>`).join(""); };

  // ---------- Map ----------
  // Zooming re-projects coordinates (and clips state outlines to the view) instead of scaling an SVG
  // group: browsers stop drawing reliably at the ~300x scale a single town needs.
  const MAP_W = 960, MAP_H = 600;
  let projection, mapSvg, path, statePaths, townSel, labelSel, dotG, curT = d3.zoomIdentity, zoom, dotRows = [];
  function initMap(us) {
    const states = topojson.feature(us, us.objects.states);
    projection = d3.geoAlbersUsa().fitExtent([[10, 10], [MAP_W - 10, MAP_H - 10]], states);
    const zoomStream = d3.geoTransform({ point(x, y) { this.stream.point(curT.applyX(x), curT.applyY(y)); } });
    const clip = d3.geoClipRectangle(-20, -20, MAP_W + 20, MAP_H + 20);
    path = d3.geoPath({ stream: s => projection.stream(zoomStream.stream(clip(s))) });
    mapSvg = d3.select("#map").attr("viewBox", `0 0 ${MAP_W} ${MAP_H}`);
    const dataStates = new Set(CITIES.map(c => STATE_NAMES[c.state]));
    statePaths = mapSvg.append("g").selectAll("path").data(states.features).join("path")
      .attr("class", d => "state" + (dataStates.has(d.properties.name) ? " has-data" : ""));
    statePaths.append("title").text(d => d.properties.name);
    dotG = mapSvg.append("g");
    CITIES.forEach(c => { [c.x, c.y] = projection([c.lon, c.lat]); });
    const order = [...CITIES].sort((a, b) => b.n - a.n); // big markers underneath small ones
    townSel = mapSvg.append("g").selectAll("circle").data(order).join("circle").attr("class", "town")
      .attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", d => `${d.label}: ${fmtN(d.n)} sales. Select this city.`)
      .on("click", (e, d) => setSelection(d.uni, d.id))
      .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelection(d.uni, d.id); } })
      .on("mousemove", (e, d) => showTip(e, `<b>${esc(d.label)}</b><br>${fmtN(d.n)} sales · median ${fmt$(median(VALID.filter(r => r.city === d.id).map(r => r.price)))}<br>${esc(UNIS[d.uni].name)}`))
      .on("mouseleave", hideTip);
    labelSel = mapSvg.append("g").selectAll("text").data(CITIES).join("text").attr("class", "town-label").text(d => d.name);
    zoom = d3.zoom().scaleExtent([1, 600]).translateExtent([[-100, -100], [MAP_W + 100, MAP_H + 100]])
      .filter(e => (e.type !== "wheel" || e.ctrlKey) && !e.button)
      .on("start", () => dotG.style("display", "none"))
      .on("zoom", e => { curT = e.transform; drawGeo(); })
      .on("end", () => { placeDots(); dotG.style("display", null); });
    mapSvg.call(zoom).on("dblclick.zoom", null);
    $("zoom-in").addEventListener("click", () => mapSvg.transition().duration(300).call(zoom.scaleBy, 2));
    $("zoom-out").addEventListener("click", () => mapSvg.transition().duration(300).call(zoom.scaleBy, 0.5));
    $("map-reset").addEventListener("click", () => setSelection(null, null));
    drawGeo();
  }
  function drawGeo() {
    const zoomed = curT.k > 4;
    statePaths.attr("d", path);
    townSel.attr("cx", d => curT.applyX(d.x)).attr("cy", d => curT.applyY(d.y)).attr("r", d => zoomed ? 6 : 2.5 + Math.sqrt(d.n) / 10);
    labelSel.style("display", zoomed ? null : "none").attr("x", d => curT.applyX(d.x) + 9).attr("y", d => curT.applyY(d.y) + 4);
  }
  function placeDots() {
    const r = Math.min(2.4, 0.8 + curT.k / 40);
    dotG.selectAll("circle").attr("cx", d => curT.applyX(d.x)).attr("cy", d => curT.applyY(d.y)).attr("r", r);
  }
  function drawDots() {
    if (!dotG) return;
    const ramp = isDark() ? ["#104281", "#1c5cab", "#3987e5", "#86b6ef", "#cde2fb"] : ["#cde2fb", "#86b6ef", "#3987e5", "#1c5cab", "#0d366b"];
    if (!dotRows.length) { dotG.selectAll("circle").remove(); $("map-legend").innerHTML = ""; return; }
    const q = d3.scaleQuantile().domain(dotRows.map(r => r.price)).range(ramp);
    dotG.selectAll("circle").data(dotRows).join("circle").attr("class", "sale-dot").attr("fill", d => q(d.price));
    placeDots();
    const cuts = q.quantiles();
    $("map-legend").innerHTML = `<span class="ramp">Sale price: ` + ramp.map((c, i) =>
      `<i style="background:${c}" title="${i === 0 ? "under " + fmtK(cuts[0]) : i === ramp.length - 1 ? fmtK(cuts[i - 1]) + "+" : fmtK(cuts[i - 1]) + "–" + fmtK(cuts[i])}"></i>`).join("") +
      ` ${fmtK(d3.min(dotRows, r => r.price))} → ${fmtK(d3.max(dotRows, r => r.price))} (fifths)</span>`;
  }
  function zoomToSelection(rows) {
    hideTip();
    if (!rows.length) {
      dotRows = []; drawDots();
      mapSvg.transition().duration(750).call(zoom.transform, d3.zoomIdentity);
      return;
    }
    const pts = rows.map(r => { const p = projection([r.lon, r.lat]); return p && { r, x: p[0], y: p[1] }; }).filter(Boolean);
    // Fit the central 96% of sales so a few mislabeled coordinates do not zoom the map out.
    const xs = pts.map(p => p.x).sort((a, b) => a - b), ys = pts.map(p => p.y).sort((a, b) => a - b);
    const x0 = d3.quantileSorted(xs, 0.02), x1 = d3.quantileSorted(xs, 0.98), y0 = d3.quantileSorted(ys, 0.02), y1 = d3.quantileSorted(ys, 0.98);
    const k = Math.min(600, 0.8 / Math.max((x1 - x0) / MAP_W, (y1 - y0) / MAP_H, 1e-4));
    const t = d3.zoomIdentity.translate(MAP_W / 2 - k * (x0 + x1) / 2, MAP_H / 2 - k * (y0 + y1) / 2).scale(k);
    dotRows = pts.map(p => ({ price: p.r.price, x: p.x, y: p.y }));
    drawDots();
    mapSvg.transition().duration(900).call(zoom.transform, t);
  }

  // ---------- Selection (map + dropdowns + dashboard) ----------
  function fillSelectors() {
    const su = $("sel-uni"), sc = $("sel-city");
    su.innerHTML = `<option value="">All 11 campus areas</option>` + UNIS.map(u => `<option value="${u.id}">${esc(u.name)}</option>`).join("");
    const list = sel.uni == null ? [...CITIES].sort((a, b) => a.label.localeCompare(b.label)) : UNIS[sel.uni].cities;
    sc.innerHTML = `<option value="">${sel.uni == null ? "All 18 cities" : "All cities in this area"}</option>` + list.map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join("");
    su.value = sel.uni == null ? "" : sel.uni;
    sc.value = sel.city == null ? "" : sel.city;
  }
  function selectionRows(rows) {
    if (sel.city != null) return rows.filter(r => r.city === sel.city);
    if (sel.uni != null) return rows.filter(r => r.uni === sel.uni);
    return rows;
  }
  function selectionName() {
    if (sel.city != null) return CITIES[sel.city].label;
    if (sel.uni != null) return UNIS[sel.uni].name + " area";
    return "All 18 college towns";
  }
  function setSelection(uni, city, animate = true) {
    sel.uni = uni; sel.city = city;
    fillSelectors();
    const all = selectionRows(ROWS);
    const states = new Set(all.map(r => STATE_NAMES[r.state]));
    statePaths.classed("selected", d => (uni != null || city != null) && states.has(d.properties.name));
    townSel.classed("active", d => d.id === city).classed("dim", d => (city != null && d.id !== city) || (city == null && uni != null && d.uni !== uni));
    if (uni == null && city == null) zoomToSelection([]);
    else zoomToSelection(city != null ? selectionRows(VALID) : VALID.filter(r => r.uni === uni));
    $("map-status").textContent = uni == null && city == null ? "National view · marker size = number of sales · drag to pan, Ctrl + scroll to zoom"
      : `${selectionName()} · each dot is one sale` + ([...states].length ? " · " + [...states].join(", ") : "");
    renderSelectionPanel();
    renderOverview();
    if (!animate) return;
  }
  $("sel-uni").addEventListener("change", e => setSelection(e.target.value === "" ? null : +e.target.value, null));
  $("sel-city").addEventListener("change", e => {
    const v = e.target.value;
    if (v === "") setSelection(sel.uni, null); else setSelection(CITIES[+v].uni, +v);
  });

  function renderSelectionPanel() {
    const rows = selectionRows(VALID), all = selectionRows(ROWS);
    const cities = new Set(rows.map(r => r.city)), states = [...new Set(rows.map(r => r.state))].sort();
    $("sel-kicker").textContent = sel.city != null ? "City" : sel.uni != null ? "Campus area" : "National view";
    $("sel-title").textContent = selectionName();
    $("sel-sub").textContent = sel.city != null ? `Nearest campus: ${UNIS[CITIES[sel.city].uni].name}`
      : `${cities.size} ${cities.size === 1 ? "city" : "cities"} in ${states.map(s => STATE_NAMES[s]).join(", ")}`;
    const ppsf = rows.filter(r => r.area > 0).map(r => r.price / r.area);
    const excluded = all.length - rows.length;
    const kpi = (label, value, foot) => `<div class="kpi"><div class="label">${label}</div><div class="value">${value}</div><div class="foot">${foot}</div></div>`;
    $("sel-kpis").innerHTML =
      kpi("Sales", fmtN(rows.length), excluded ? `${fmtN(excluded)} implausible price${excluded === 1 ? "" : "s"} left out` : "no prices left out") +
      kpi("Median sale price", fmt$(median(rows.map(r => r.price))), "half sold for more, half for less") +
      kpi("Median price / sq ft", fmt$(median(ppsf)), `${fmtN(ppsf.length)} sales with living area`) +
      kpi("Median miles to campus", median(rows.map(r => r.miles)).toFixed(1), "straight-line distance");
    renderCityChart();
  }
  function renderCityChart() {
    const items = CITIES.map(c => {
      const ps = VALID.filter(r => r.city === c.id).map(r => r.price), med = median(ps);
      const inSel = sel.city != null ? c.id === sel.city : sel.uni != null && c.uni === sel.uni;
      return { id: c.id, uni: c.uni, label: c.label, value: med, hl: inSel, tip: `<b>${esc(c.label)}</b><br>Median ${fmt$(med)}<br>${fmtN(ps.length)} sales` };
    }).sort((a, b) => b.value - a.value);
    hBar($("city-chart"), items, { fmt: fmtK, rowH: 22, aria: "Median sale price for each of the 18 cities", onClick: d => setSelection(d.uni, d.id) });
  }

  // ---------- Basic dashboard: price distribution ----------
  function initOverview() {
    ["ov-bin", "ov-cap"].forEach(id => $(id).addEventListener("change", renderOverview));
    $("ov-reset").addEventListener("click", () => { $("ov-bin").value = "50000"; $("ov-cap").value = "1500000"; renderOverview(); });
  }
  function renderOverview() {
    const rows = selectionRows(VALID), prices = rows.map(r => r.price).sort((a, b) => a - b);
    const binW = +$("ov-bin").value, cap = +$("ov-cap").value, n = prices.length;
    $("ov-lede").textContent = `Distribution of sale prices for ${selectionName()} (change it on the map above).`;
    if (!n) { answer("ov", "No sales", ""); d3.select("#ov-chart").html(""); $("ov-table").innerHTML = ""; return; }
    const bins = [];
    for (let x0 = 0; x0 < cap; x0 += binW) bins.push({ x0, x1: x0 + binW, n: 0 });
    const over = { x0: cap, x1: cap + binW, n: 0, over: true };
    prices.forEach(p => { if (p >= cap) over.n++; else bins[Math.floor(p / binW)].n++; });
    bins.push(over);
    bins.forEach(b => { b.tip = `<b>${b.over ? fmt$(cap) + " and above" : fmt$(b.x0) + " – " + fmt$(b.x1 - 1)}</b><br>${fmtN(b.n)} sales (${fmtPct(b.n / n)})`; });
    const med = median(prices), q1 = d3.quantileSorted(prices, 0.25), q3 = d3.quantileSorted(prices, 0.75);
    const mode = bins.reduce((a, b) => b.n > a.n ? b : a);
    answer("ov", `Median ${fmt$(med)}`, `The middle half of ${fmtN(n)} sales in ${esc(selectionName())} sold between <b>${fmt$(q1)}</b> and <b>${fmt$(q3)}</b>. The most common price band is ${mode.over ? fmt$(cap) + " and above" : fmt$(mode.x0) + "–" + fmt$(mode.x1 - 1)} (${fmtN(mode.n)} sales). ${fmtN(over.n)} sales (${fmtPct(over.n / n)}) were ${fmt$(cap)} or more.`);
    histogram($("ov-chart"), bins, binW, cap, med, `Histogram of sale prices for ${selectionName()}`);
    let cum = 0;
    table("ov-table", `Sales by price band, ${selectionName()}`, [{ h: "Price band" }, { h: "Sales", r: 1 }, { h: "Share", r: 1 }, { h: "Cumulative", r: 1 }],
      bins.map(b => { cum += b.n; return { cells: [b.over ? fmt$(cap) + "+" : `${fmt$(b.x0)}–${fmt$(b.x1 - 1)}`, fmtN(b.n), fmtPct(b.n / n), fmtPct(cum / n)] }; }));
  }

  // ---------- Questions ----------
  const cityOptions = (allLabel) => (allLabel ? `<option value="">${allLabel}</option>` : "") +
    [...CITIES].sort((a, b) => a.label.localeCompare(b.label)).map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join("");
  const segValue = id => $(id).querySelector('[aria-pressed="true"]').dataset.v;
  function setSeg(id, v) { $(id).querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === v))); }
  const num = (id, fallback) => { const v = parseFloat($(id).value); return isNaN(v) ? fallback : v; };
  const largestCity = () => [...CITIES].sort((a, b) => b.n - a.n)[0].id;

  let Q = {};
  function initQuestions() {
    $("e2-uni").innerHTML = UNIS.map(u => `<option value="${u.id}">${esc(u.name)}</option>`).join("");
    const bedVals = [...new Set(VALID.map(r => r.beds))].sort((a, b) => a - b).filter(b => b <= 6);
    $("e3-beds").innerHTML = bedVals.map(b => `<option value="${b}">${b} bedroom${b === 1 ? "" : "s"}</option>`).join("") + `<option value="7">7 or more</option>`;
    $("e5-city").innerHTML = cityOptions("All 18 cities");
    $("e6-city").innerHTML = cityOptions("All 18 cities");
    $("e7-city").innerHTML = cityOptions("All 18 cities");
    $("e8-city").innerHTML = cityOptions("All 18 cities");
    $("e9-city").innerHTML = cityOptions("All 18 cities");
    $("e9-year").innerHTML = RANGE.years.map(y => `<option>${y}</option>`).join("");

    Q = {
      e1: { defaults: () => { $("e1-min").value = 0; $("e1-max").value = 400000; setSeg("e1-rank", "count"); }, render: renderE1 },
      e2: { defaults: () => { $("e2-uni").value = UNIS.find(u => /Illinois/.test(u.name)).id; }, render: renderE2 },
      e3: { defaults: () => { $("e3-beds").value = 3; $("e3-minn").value = 10; }, render: renderE3 },
      e4: { defaults: () => { $("e4-min").value = 1500; $("e4-minn").value = 10; }, render: renderE4 },
      e5: { defaults: () => { $("e5-city").value = largestCity(); setSeg("e5-g", "quarter"); }, render: renderE5 },
      e6: { defaults: () => { $("e6-city").value = ""; $("e6-min").value = PRICE_MIN; $("e6-max").value = PRICE_MAX; }, render: renderE6 },
      e7: { defaults: () => { $("e7-feat").value = "garage"; $("e7-city").value = ""; }, render: renderE7 },
      e8: { defaults: () => { $("e8-min").value = 1500; $("e8-max").value = 2500; $("e8-city").value = ""; }, render: renderE8 },
      e9: { defaults: () => { $("e9-city").value = largestCity(); $("e9-year").value = RANGE.years.includes(2025) ? 2025 : RANGE.years[0]; }, render: renderE9 }
    };
    Object.entries(Q).forEach(([id, q]) => {
      q.defaults();
      const card = $(id);
      card.querySelectorAll("select").forEach(s => s.addEventListener("change", q.render));
      let t; card.querySelectorAll('input[type="number"]').forEach(inp => inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(q.render, 250); }));
      card.querySelectorAll(".seg button").forEach(b => b.addEventListener("click", () => { setSeg(b.parentElement.id, b.dataset.v); q.render(); }));
      card.querySelector("[data-reset]").addEventListener("click", () => { q.defaults(); q.render(); });
      q.render();
    });
  }
  function renderAllCharts() { renderCityChart(); renderOverview(); renderOfficial(); renderInteractive(); Object.values(Q).forEach(q => q.render()); }
  const byCity = rows => d3.group(rows, r => r.city);
  const cityFilter = id => { const v = $(id).value; return v === "" ? null : +v; };

  // E1 (exploratory): sales within a budget, by city.
  function renderE1() {
    let lo = num("e1-min", 0), hi = num("e1-max", PRICE_MAX);
    const swapped = lo > hi; if (swapped) [lo, hi] = [hi, lo];
    const by = byCity(VALID), mode = segValue("e1-rank");
    const items = CITIES.map(c => {
      const rs = by.get(c.id) || [], k = rs.filter(r => r.price >= lo && r.price <= hi).length;
      return { c, k, n: rs.length, share: rs.length ? k / rs.length : 0 };
    }).sort((a, b) => mode === "count" ? b.k - a.k || b.share - a.share : b.share - a.share || b.k - a.k);
    const total = items.reduce((s, d) => s + d.k, 0), top = items[0];
    const range = `${fmt$(lo)} to ${fmt$(hi)}`;
    answer("e1", `${esc(top.c.label)} · ${mode === "count" ? fmtN(top.k) + " sales" : fmtPct(top.share)}`,
      `${total ? `Ranked by ${mode === "count" ? "number of sales" : "share of the city's sales"} priced ${range}: ${esc(top.c.label)} has ${fmtN(top.k)} of its ${fmtN(top.n)} sales (${fmtPct(top.share)}) in the budget. Across all cities, ${fmtN(total)} of ${fmtN(VALID.length)} sales (${fmtPct(total / VALID.length)}) qualify.` : `No sales were priced ${range}.`}${swapped ? " <b>The minimum was above the maximum, so the two were swapped.</b>" : ""}`);
    hBar($("e1-chart"), items.map((d, i) => ({ label: d.c.label, value: mode === "count" ? d.k : d.share, hl: i === 0 && d.k > 0,
      tip: `<b>${esc(d.c.label)}</b><br>${fmtN(d.k)} of ${fmtN(d.n)} sales in budget (${fmtPct(d.share)})` })),
      { fmt: mode === "count" ? fmtN : v => fmtPct(v, 0), tick: mode === "count" ? d3.format(",") : v => fmtPct(v, 0), rowH: 22, aria: `Cities ranked by sales priced ${range}` });
    table("e1-table", `Sales priced ${range}`, [{ h: "#" }, { h: "City" }, { h: "In budget", r: 1 }, { h: "All sales", r: 1 }, { h: "Share", r: 1 }],
      items.map((d, i) => ({ hl: i === 0 && d.k > 0, cells: [i + 1, esc(d.c.label), fmtN(d.k), fmtN(d.n), fmtPct(d.share)] })));
  }

  // E2 (exploratory): median price by distance band for one campus.
  const BANDS = [[0, 1, "Under 1 mi"], [1, 2, "1–2 mi"], [2, 3, "2–3 mi"], [3, 5, "3–5 mi"], [5, 8, "5–8 mi"], [8, Infinity, "8 mi +"]];
  function renderE2() {
    const u = +$("e2-uni").value, rows = VALID.filter(r => r.uni === u);
    const items = BANDS.map(([a, b, label]) => {
      const ps = rows.filter(r => r.miles >= a && r.miles < b).map(r => r.price);
      return { label, value: median(ps) || 0, n: ps.length, faded: ps.length < MIN_GROUP };
    });
    const ok = items.filter(d => d.n >= MIN_GROUP);
    const hiB = ok.reduce((a, b) => b.value > a.value ? b : a, ok[0]), loB = ok.reduce((a, b) => b.value < a.value ? b : a, ok[0]);
    items.forEach(d => { d.hl = d === hiB; d.tip = `<b>${d.label}</b><br>Median ${d.n ? fmt$(d.value) : "—"}<br>${fmtN(d.n)} sales${d.faded ? " (too few to compare)" : ""}`; });
    answer("e2", `Highest median: ${hiB.label} · ${fmt$(hiB.value)}`,
      `Around ${esc(UNIS[u].name)} (${fmtN(rows.length)} sales, overall median ${fmt$(median(rows.map(r => r.price)))}), the lowest median is ${loB.label} at ${fmt$(loB.value)}, ${fmt$(hiB.value - loB.value)} below the highest band.`);
    vBar($("e2-chart"), items, { fmt: fmtK, aria: `Median sale price by distance band, ${UNIS[u].name}` });
    table("e2-table", `${UNIS[u].name}: median price by distance`, [{ h: "Distance" }, { h: "Sales", r: 1 }, { h: "Median price", r: 1 }],
      items.map(d => ({ hl: d.hl, cls: d.faded ? "muted" : "", cells: [d.label, fmtN(d.n), d.n ? fmt$(d.value) : "—"] })));
  }

  // E3 (exploratory): lowest-median city for a bedroom count.
  function renderE3() {
    const b = +$("e3-beds").value, minN = +$("e3-minn").value;
    const rows = VALID.filter(r => b === 7 ? r.beds >= 7 : r.beds === b), by = byCity(rows);
    const all = CITIES.map(c => { const ps = (by.get(c.id) || []).map(r => r.price); return { c, n: ps.length, med: median(ps) }; });
    const ranked = all.filter(d => d.n >= minN && d.n > 0).sort((a, b) => a.med - b.med);
    const bedLabel = b === 7 ? "7+ bedroom" : `${b}-bedroom`;
    if (!ranked.length) { answer("e3", "Not enough sales", `No city has ${minN} or more ${bedLabel} sales.`); d3.select("#e3-chart").html(""); }
    else {
      const best = ranked[0], next = ranked[1];
      answer("e3", `${esc(best.c.label)} · ${fmt$(best.med)}`,
        `Lowest median price for ${bedLabel} homes, from ${fmtN(best.n)} sales.${next ? ` Next is ${esc(next.c.label)} at ${fmt$(next.med)} (${fmt$(next.med - best.med)} more).` : ""} ${ranked.length} of ${CITIES.length} cities have at least ${minN} such sales.`);
      hBar($("e3-chart"), ranked.map((d, i) => ({ label: d.c.label, value: d.med, hl: i === 0, tip: `<b>${esc(d.c.label)}</b><br>Median ${fmt$(d.med)}<br>${fmtN(d.n)} ${bedLabel} sales` })),
        { fmt: fmtK, rowH: 22, aria: `Median price of ${bedLabel} homes by city, lowest first` });
    }
    const rest = all.filter(d => !ranked.includes(d)).sort((a, b) => b.n - a.n);
    table("e3-table", `${bedLabel} homes, lowest median first`, [{ h: "#" }, { h: "City" }, { h: "Sales", r: 1 }, { h: "Median price", r: 1 }],
      ranked.map((d, i) => ({ hl: i === 0, cells: [i + 1, esc(d.c.label), fmtN(d.n), fmt$(d.med)] }))
        .concat(rest.map(d => ({ cls: "muted", cells: ["–", esc(d.c.label), fmtN(d.n), d.n ? fmt$(d.med) + " (too few)" : "no sales"] }))));
  }

  // E4 (exploratory): median price per sq ft by city, above a minimum living area.
  function renderE4() {
    const minA = Math.max(0, num("e4-min", 0)), minN = +$("e4-minn").value;
    const rows = VALID.filter(r => r.area > 0 && r.area >= minA), by = byCity(rows);
    const all = CITIES.map(c => { const v = (by.get(c.id) || []).map(r => r.price / r.area); return { c, n: v.length, med: median(v) }; });
    const ranked = all.filter(d => d.n >= minN && d.n > 0).sort((a, b) => b.med - a.med);
    const lbl = minA > 0 ? `homes of ${fmtN(minA)} sq ft or more` : "all homes with a living area";
    if (!ranked.length) { answer("e4", "Not enough sales", `No city has ${minN} or more ${lbl}.`); d3.select("#e4-chart").html(""); }
    else {
      const top = ranked[0], low = ranked[ranked.length - 1];
      answer("e4", `${esc(top.c.label)} · ${fmt$(top.med)}/sq ft`,
        `Highest median price per square foot for ${lbl} (${fmtN(top.n)} sales). Lowest: ${esc(low.c.label)} at ${fmt$(low.med)}/sq ft, so a square foot costs ${(top.med / low.med).toFixed(1)}× as much in ${esc(top.c.name)}.`);
      hBar($("e4-chart"), ranked.map((d, i) => ({ label: d.c.label, value: d.med, hl: i === 0, tip: `<b>${esc(d.c.label)}</b><br>Median ${fmt$(d.med)} per sq ft<br>${fmtN(d.n)} sales` })),
        { fmt: v => fmt$(v), rowH: 22, aria: `Median price per square foot by city, ${lbl}` });
    }
    table("e4-table", `Median price per sq ft, ${lbl}`, [{ h: "#" }, { h: "City" }, { h: "Sales", r: 1 }, { h: "Median $/sq ft", r: 1 }],
      ranked.map((d, i) => ({ hl: i === 0, cells: [i + 1, esc(d.c.label), fmtN(d.n), fmt$(d.med)] }))
        .concat(all.filter(d => !ranked.includes(d)).map(d => ({ cls: "muted", cells: ["–", esc(d.c.label), fmtN(d.n), d.n ? fmt$(d.med) + " (too few)" : "no sales"] }))));
  }

  // E5 (exploratory): median price by year or quarter.
  function renderE5() {
    const city = cityFilter("e5-city"), g = segValue("e5-g");
    const rows = VALID.filter(r => r.year && (city == null || r.city === city));
    const name = city == null ? "all 18 cities" : CITIES[city].label;
    const key = r => g === "year" ? String(r.year) : `${r.year} Q${Math.ceil(r.month / 3)}`;
    const grouped = d3.group(rows, key);
    const periods = [];
    RANGE.years.forEach(y => { if (g === "year") periods.push({ label: String(y), start: `${y}-01-01`, end: `${y}-12-31` });
      else for (let q = 1; q <= 4; q++) periods.push({ label: `${y} Q${q}`, start: `${y}-${String(q * 3 - 2).padStart(2, "0")}-01`, end: `${y}-${String(q * 3).padStart(2, "0")}-${q === 1 || q === 4 ? 31 : 30}` }); });
    const pts = periods.filter(p => p.start <= RANGE.max && p.end >= RANGE.min).map(p => {
      const ps = (grouped.get(p.label) || []).map(r => r.price);
      const partial = p.start < RANGE.min || p.end > RANGE.max;
      return { label: p.label, n: ps.length, value: median(ps), partial };
    });
    pts.forEach(d => { d.tip = `<b>${d.label}</b>${d.partial ? " (partial)" : ""}<br>Median ${fmt$(d.value)}<br>${fmtN(d.n)} sales`; });
    const full = pts.filter(d => !d.partial && d.n >= MIN_GROUP);
    if (full.length >= 2) {
      const a = full[0], b = full[full.length - 1], ch = (b.value - a.value) / a.value;
      const peak = full.reduce((x, y) => y.value > x.value ? y : x);
      answer("e5", `${signPct(ch)} · ${a.label} → ${b.label}`,
        `In ${esc(name)} the median moved from ${fmt$(a.value)} to ${fmt$(b.value)} between the first and last complete ${g}s. The highest complete ${g} was ${peak.label} at ${fmt$(peak.value)}.`);
    } else answer("e5", "Too few sales", `Not enough complete ${g}s with ${MIN_GROUP}+ sales in ${esc(name)} to describe a trend.`);
    lineChart($("e5-chart"), pts, { aria: `Median sale price by ${g}, ${name}` });
    $("e5-note").textContent = `Hollow points are partial periods: the data covers sales closed ${RANGE.min} to ${RANGE.max}. Prices are not adjusted for inflation or for changes in which homes sold.`;
    table("e5-table", `Median sale price by ${g}, ${name}`, [{ h: g === "year" ? "Year" : "Quarter" }, { h: "Sales", r: 1 }, { h: "Median price", r: 1 }],
      pts.map(d => ({ cls: d.partial || d.n < MIN_GROUP ? "muted" : "", cells: [d.label + (d.partial ? " (partial)" : ""), fmtN(d.n), fmt$(d.value)] })));
  }

  // E6 (exploratory): mean vs median for a city and/or price range.
  function renderE6() {
    const city = cityFilter("e6-city");
    let lo = num("e6-min", PRICE_MIN), hi = num("e6-max", PRICE_MAX);
    const swapped = lo > hi; if (swapped) [lo, hi] = [hi, lo];
    const inRange = VALID.filter(r => r.price >= lo && r.price <= hi);
    const stat = rs => { const p = rs.map(r => r.price); return { n: p.length, mean: mean(p), med: median(p) }; };
    const scope = stat(city == null ? inRange : inRange.filter(r => r.city === city));
    const name = city == null ? "all 18 cities" : CITIES[city].label, range = `${fmt$(lo)}–${fmt$(hi)}`;
    if (!scope.n) answer("e6", "No sales", `No sales in ${esc(name)} were priced ${range}.`);
    else {
      const gap = scope.mean - scope.med;
      answer("e6", `Mean ${fmt$(scope.mean)} · Median ${fmt$(scope.med)}`,
        `For ${fmtN(scope.n)} sales in ${esc(name)} priced ${range}, the mean is ${fmt$(Math.abs(gap))} (${fmtPct(Math.abs(gap) / scope.med)}) ${gap >= 0 ? "above" : "below"} the median.${swapped ? " <b>Minimum and maximum were swapped.</b>" : ""}`);
    }
    const by = byCity(inRange);
    const rowsC = CITIES.map(c => ({ c, ...stat(by.get(c.id) || []) })).filter(d => d.n > 0).sort((a, b) => (b.mean - b.med) / b.med - (a.mean - a.med) / a.med);
    const groups = [{ label: "All cities", a: stat(inRange).mean, b: stat(inRange).med, hl: city == null }].concat(rowsC.map(d => ({ label: d.c.label, a: d.mean, b: d.med, hl: d.c.id === city })));
    groups.forEach(d => { d.tip = `<b>${esc(d.label)}</b><br>Mean ${fmt$(d.a)}<br>Median ${fmt$(d.b)}<br>Gap ${d.b ? signPct((d.a - d.b) / d.b) : "—"}`; });
    legend("e6-legend", [{ name: "Mean", v: "--series-1" }, { name: "Median", v: "--series-2" }]);
    pairBar($("e6-chart"), groups.filter(d => d.a != null), [{ cls: "" }, { cls: "s2" }], { aria: `Mean and median sale price by city, prices ${range}` });
    const all = stat(inRange);
    table("e6-table", `Mean vs median, prices ${range} (largest gap first)`, [{ h: "City" }, { h: "Sales", r: 1 }, { h: "Mean", r: 1 }, { h: "Median", r: 1 }, { h: "Gap", r: 1 }],
      [{ hl: city == null, cells: ["<b>All cities</b>", fmtN(all.n), fmt$(all.mean), fmt$(all.med), all.n ? signPct((all.mean - all.med) / all.med) : "—"] }]
        .concat(rowsC.map(d => ({ hl: d.c.id === city, cells: [esc(d.c.label), fmtN(d.n), fmt$(d.mean), fmt$(d.med), signPct((d.mean - d.med) / d.med)] }))));
  }

  // E7 (exploratory): with vs without a feature.
  function renderE7() {
    const f = $("e7-feat").value, city = cityFilter("e7-city"), fname = { garage: "a garage", basement: "a basement", fireplace: "a fireplace" }[f];
    const split = rs => {
      const w = rs.filter(r => r[f] === 1).map(r => r.price), wo = rs.filter(r => r[f] === 0).map(r => r.price);
      return { w: median(w), wo: median(wo), nw: w.length, nwo: wo.length, nr: rs.filter(r => r[f] == null).length };
    };
    const scopeRows = city == null ? VALID : VALID.filter(r => r.city === city), s = split(scopeRows);
    const name = city == null ? "all 18 cities" : CITIES[city].label;
    if (s.nw >= MIN_GROUP && s.nwo >= MIN_GROUP) {
      const d = s.w - s.wo;
      answer("e7", `${d >= 0 ? "+" : "−"}${fmt$(Math.abs(d)).slice(0)} with ${fname}`,
        `In ${esc(name)}, homes with ${fname} have a median of <b>${fmt$(s.w)}</b> (${fmtN(s.nw)} sales) against <b>${fmt$(s.wo)}</b> without (${fmtN(s.nwo)} sales), a ${signPct(d / s.wo)} difference.`);
    } else answer("e7", "Too few sales to compare", `In ${esc(name)} there are ${fmtN(s.nw)} sales with ${fname} and ${fmtN(s.nwo)} without; each side needs ${MIN_GROUP}.`);
    const by = byCity(VALID);
    const rowsC = CITIES.map(c => ({ c, ...split(by.get(c.id) || []) }));
    const comparable = rowsC.filter(d => d.nw >= MIN_GROUP && d.nwo >= MIN_GROUP).sort((a, b) => (b.w - b.wo) / b.wo - (a.w - a.wo) / a.wo);
    const all = split(VALID);
    const groups = [{ label: "All cities", a: all.w, b: all.wo, hl: city == null, s: all }].concat(comparable.map(d => ({ label: d.c.label, a: d.w, b: d.wo, hl: d.c.id === city, s: d })));
    groups.forEach(d => { d.tip = `<b>${esc(d.label)}</b><br>With: ${fmt$(d.a)} (${fmtN(d.s.nw)})<br>Without: ${fmt$(d.b)} (${fmtN(d.s.nwo)})`; });
    legend("e7-legend", [{ name: "With " + f, v: "--series-1" }, { name: "Without " + f, v: "--series-2" }]);
    pairBar($("e7-chart"), groups, [{ cls: "" }, { cls: "s2" }], { aria: `Median sale price with and without ${fname}, by city` });
    const cell = d => [fmt$(d.w), fmtN(d.nw), fmt$(d.wo), fmtN(d.nwo), d.w != null && d.wo != null ? signPct((d.w - d.wo) / d.wo) : "—", fmtN(d.nr)];
    table("e7-table", `Median price with vs without ${fname} (largest difference first)`,
      [{ h: "City" }, { h: "With", r: 1 }, { h: "n", r: 1 }, { h: "Without", r: 1 }, { h: "n", r: 1 }, { h: "Diff.", r: 1 }, { h: "Not reported", r: 1 }],
      [{ hl: city == null, cells: ["<b>All cities</b>", ...cell(all)] }]
        .concat(comparable.map(d => ({ hl: d.c.id === city, cells: [esc(d.c.label), ...cell(d)] })))
        .concat(rowsC.filter(d => !comparable.includes(d)).map(d => ({ hl: d.c.id === city, cls: "muted", cells: [esc(d.c.label) + " (too few)", ...cell(d)] }))));
    $("e7-note").textContent = `"Not reported" sales (blank ${f} field) are left out of both groups. Cities need ${MIN_GROUP}+ sales on each side to be charted. A difference is not proof the feature causes it: homes with ${fname} also tend to differ in size, age and location.`;
  }

  // E8 (exploratory): median price by construction-year group within a living-area range.
  const ERAS = [[0, 1939, "Before 1940"], [1940, 1959, "1940–59"], [1960, 1979, "1960–79"], [1980, 1999, "1980–99"], [2000, 2009, "2000–09"], [2010, 2019, "2010–19"], [2020, 9999, "2020 +"]];
  function renderE8() {
    let lo = Math.max(1, num("e8-min", 1)), hi = num("e8-max", 1e9);
    const swapped = lo > hi; if (swapped) [lo, hi] = [hi, lo];
    const city = cityFilter("e8-city"), name = city == null ? "all 18 cities" : CITIES[city].label;
    const rows = VALID.filter(r => r.area >= lo && r.area <= hi && r.built != null && (city == null || r.city === city));
    const items = ERAS.map(([a, b, label]) => {
      const rs = rows.filter(r => r.built >= a && r.built <= b);
      return { label, n: rs.length, value: median(rs.map(r => r.price)) || 0, area: median(rs.map(r => r.area)), faded: rs.length < MIN_GROUP };
    });
    const ok = items.filter(d => !d.faded), range = `${fmtN(lo)}–${fmtN(hi)} sq ft`;
    if (ok.length) {
      const hiE = ok.reduce((a, b) => b.value > a.value ? b : a), loE = ok.reduce((a, b) => b.value < a.value ? b : a);
      hiE.hl = true;
      answer("e8", `${hiE.label} · ${fmt$(hiE.value)}`,
        `Among ${fmtN(rows.length)} homes of ${range} in ${esc(name)}, those built ${hiE.label === "2020 +" ? "in 2020 or later" : hiE.label} have the highest median. The lowest is ${loE.label} at ${fmt$(loE.value)} (${fmt$(hiE.value - loE.value)} less).${swapped ? " <b>The range limits were swapped.</b>" : ""}`);
    } else answer("e8", "Too few sales", `No construction-year group has ${MIN_GROUP}+ homes of ${range} in ${esc(name)}.`);
    items.forEach(d => { d.tip = `<b>Built ${d.label}</b><br>Median ${d.n ? fmt$(d.value) : "—"}<br>${fmtN(d.n)} sales${d.n ? " · median " + fmtN(Math.round(d.area)) + " sq ft" : ""}`; });
    vBar($("e8-chart"), items, { fmt: fmtK, aria: `Median price by construction-year group, ${range}, ${name}` });
    table("e8-table", `Homes of ${range}, ${name}`, [{ h: "Built" }, { h: "Sales", r: 1 }, { h: "Median price", r: 1 }, { h: "Median sq ft", r: 1 }],
      items.map(d => ({ hl: d.hl, cls: d.faded ? "muted" : "", cells: [d.label, fmtN(d.n), d.n ? fmt$(d.value) : "—", d.n ? fmtN(Math.round(d.area)) : "—"] })));
  }

  // E9 (exploratory): busiest sales month for a city and year.
  function renderE9() {
    const city = cityFilter("e9-city"), year = +$("e9-year").value, name = city == null ? "all 18 cities" : CITIES[city].label;
    const rows = VALID.filter(r => r.year === year && (city == null || r.city === city));
    const counts = d3.rollup(rows, v => v.length, r => r.month);
    const ym = m => `${year}-${String(m).padStart(2, "0")}`;
    const items = MONTHS.map((mName, i) => {
      const m = i + 1, covered = ym(m) >= RANGE.min.slice(0, 7) && ym(m) <= RANGE.max.slice(0, 7);
      const partial = covered && (ym(m) === RANGE.min.slice(0, 7) || ym(m) === RANGE.max.slice(0, 7));
      return { label: mName.slice(0, 3), full: mName, value: counts.get(m) || 0, covered, partial };
    });
    const max = d3.max(items, d => d.value);
    const best = items.filter(d => d.value === max && max > 0);
    items.forEach(d => { d.hl = best.includes(d); d.faded = !d.covered; d.tip = `<b>${d.full} ${year}</b><br>${d.covered ? fmtN(d.value) + " sales" + (d.partial ? " (partial month)" : "") : "Outside the collection window"}`; });
    if (best.length) answer("e9", `${best.map(d => d.full).join(" & ")} · ${fmtN(max)} sales`,
      `${best.length > 1 ? "Tied busiest months" : "Busiest month"} for ${esc(name)} in ${year}, ${fmtPct(max / rows.length)} of the year's ${fmtN(rows.length)} closed sales.`);
    else answer("e9", "No sales", `No sales closed in ${esc(name)} in ${year}.`);
    vBar($("e9-chart"), items, { fmt: fmtN, tick: d3.format(","), aria: `Sales by month, ${name}, ${year}` });
    const uncovered = items.filter(d => !d.covered).length;
    $("e9-note").textContent = `Months are by closing date (sale_date). ${uncovered ? `${uncovered} month${uncovered > 1 ? "s" : ""} of ${year} fall outside the data (sales closed ${RANGE.min} to ${RANGE.max}), so ${year} is a partial year. ` : ""}`;
    table("e9-table", `Sales by month, ${name}, ${year}`, [{ h: "Month" }, { h: "Sales", r: 1 }, { h: "Share of year", r: 1 }],
      items.map(d => ({ hl: d.hl, cls: d.covered ? "" : "muted", cells: [d.full + (d.partial ? " (partial)" : d.covered ? "" : " (no data)"), d.covered ? fmtN(d.value) : "—", d.covered && rows.length ? fmtPct(d.value / rows.length) : "—"] })));
  }

  // ---------- Official graded questions Q1–Q3 ----------
  // Always computed from the full dataset (every row, or every valid-price row). Never filtered by the map
  // or the exploratory controls, no minimum group size, and ties are reported. Rankings and percentages use
  // unrounded values; rounding happens only when a number is displayed.
  const fmtC = v => Number.isInteger(v) ? fmt$(v) : "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtGap = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2) + "%";
  const andList = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  // Competition ranking ("1, 2, 2, 4"): a city's rank is 1 + the number of cities with a strictly higher value.
  const rankBy = (items, key, rankKey) => items.forEach(d => { d[rankKey] = 1 + items.filter(o => o[key] > d[key]).length; });
  function cityStats(rows) {
    const by = byCity(rows);
    return CITIES.map(c => {
      const rs = by.get(c.id) || [], prices = rs.map(r => r.price);
      return { c, rows: rs, n: rs.length, mean: mean(prices), median: median(prices) };
    });
  }
  let OFFICIAL = null;
  function computeOfficial() {
    const q1 = cityStats(VALID);
    rankBy(q1, "median", "rank");
    q1.sort((a, b) => a.rank - b.rank || a.c.label.localeCompare(b.c.label));
    const q1Top = q1.filter(d => d.rank === 1);

    const q2 = cityStats(ROWS);
    q2.forEach(d => { d.gap = (d.mean - d.median) / d.median * 100; });
    rankBy(q2, "gap", "rank");
    q2.sort((a, b) => a.rank - b.rank || a.c.label.localeCompare(b.c.label));
    const q2Top = q2.filter(d => d.rank === 1);
    const datasetMax = d3.max(ROWS, r => r.price);
    q2Top.forEach(d => {
      const top = d.rows.reduce((a, b) => b.price > a.price ? b : a);
      const rest = d.rows.filter(r => r.id !== top.id).map(r => r.price);
      const valid = d.rows.filter(r => r.valid).map(r => r.price);
      d.ev = { top, multiple: top.price / d.median, isDatasetMax: top.price === datasetMax,
        meanWithout: mean(rest), gapWithout: (mean(rest) - median(rest)) / median(rest) * 100,
        gapValid: (mean(valid) - median(valid)) / median(valid) * 100,
        nOver: d.rows.filter(r => r.price > PRICE_MAX).length };
    });

    const all = cityStats(ROWS), val = cityStats(VALID);
    const q3 = all.map((d, i) => ({ c: d.c, meanAll: d.mean, meanValid: val[i].mean }));
    rankBy(q3, "meanAll", "rankAll");
    rankBy(q3, "meanValid", "rankValid");
    q3.forEach(d => { d.change = d.rankAll - d.rankValid; }); // positive = moved up after filtering
    q3.sort((a, b) => a.rankValid - b.rankValid || a.c.label.localeCompare(b.c.label));

    // Unrounded results, exposed so they can be compared with scripts/validate_official_q1_q3.py.
    window.officialResults = {
      q1: q1.map(d => ({ city: d.c.label, sales: d.n, median: d.median, rank: d.rank })),
      q2: q2.map(d => ({ city: d.c.label, sales: d.n, mean: d.mean, median: d.median, gap_pct: d.gap, rank: d.rank })),
      q3: q3.map(d => ({ city: d.c.label, mean_all: d.meanAll, mean_valid: d.meanValid, rank_all: d.rankAll, rank_valid: d.rankValid, change: d.change }))
    };
    return { q1, q1Top, q2, q2Top, q3 };
  }
  function renderOfficial() {
    if (!OFFICIAL) OFFICIAL = computeOfficial();
    renderOfficialQ1(OFFICIAL); renderOfficialQ2(OFFICIAL); renderOfficialQ3(OFFICIAL);
    if (!MARKET) MARKET = computeMarket();
    renderOfficialQ4(MARKET); renderOfficialQ5(MARKET); renderOfficialQ6(MARKET);
  }

  function renderOfficialQ1({ q1, q1Top }) {
    const top = q1Top[0], next = q1.find(d => d.rank > 1);
    answer("q1", `${esc(andList(q1Top.map(d => d.c.label)))} · ${fmtC(top.median)}`,
      (q1Top.length > 1
        ? `${q1Top.length} cities tie for the highest median sale price, ${fmtC(top.median)} each.`
        : `${esc(top.c.label)} has the highest median sale price of all ${q1.length} cities: <b>${fmtC(top.median)}</b>, from ${fmtN(top.n)} valid-price sales.`) +
      (next ? ` Next is ${esc(next.c.label)} at ${fmtC(next.median)}, ${fmtC(top.median - next.median)} lower. The lowest is ${esc(q1[q1.length - 1].c.label)} at ${fmtC(q1[q1.length - 1].median)}.` : ""));
    hBar($("q1-chart"), q1.map(d => ({ label: d.c.label, value: d.median, hl: d.rank === 1,
      tip: `<b>${esc(d.c.label)}</b><br>Median ${fmtC(d.median)}<br>Rank ${d.rank} of ${q1.length} · ${fmtN(d.n)} valid-price sales` })),
      { fmt: fmtC, tick: fmtK, rowH: 22, aria: "Bar chart: median sale price of every city, valid prices only, highest first" });
    table("q1-table", "Median sale price by city, valid prices ($10,000–$5,000,000)",
      [{ h: "Rank" }, { h: "City" }, { h: "Valid sales", r: 1 }, { h: "Median price", r: 1 }],
      q1.map(d => ({ hl: d.rank === 1, cells: [d.rank, esc(d.c.label), fmtN(d.n), fmtC(d.median)] })));
  }

  function renderOfficialQ2({ q2, q2Top }) {
    const top = q2Top[0], e = top.ev, second = q2.find(d => d.rank > 1);
    answer("q2", `${esc(andList(q2Top.map(d => d.c.label)))} · ${fmtGap(top.gap)}`,
      `${q2Top.length > 1 ? "Tied for the largest gap" : "Largest gap"}: ${esc(top.c.label)}'s mean of <b>${fmtC(top.mean)}</b> is ${top.gap.toFixed(2)}% above its median of <b>${fmtC(top.median)}</b> (all ${fmtN(top.n)} sales, no price restriction).` +
      (second ? ` Next is ${esc(second.c.label)} at ${fmtGap(second.gap)}.` : "") +
      `<br><b>Why:</b> one recorded sale of ${fmt$(e.top.price)}, ${Math.round(e.multiple)} times the city's median${e.isDatasetMax ? " and the highest price in the whole dataset" : ""}, pulls the mean up; removing that single sale (listing ${esc(e.top.id)}) cuts the mean to ${fmtC(e.meanWithout)} and the gap to ${e.gapWithout.toFixed(2)}%.` +
      ` ${esc(top.c.name)} has ${e.nOver} sale${e.nOver === 1 ? "" : "s"} above ${fmt$(PRICE_MAX)} in all; with valid prices only, its gap would be ${e.gapValid.toFixed(2)}%.`);
    legend("q2-legend", [{ name: "Median", v: "--series-1" }, { name: "Mean", v: "--series-2" }]);
    dumbbell($("q2-chart"), q2.map(d => ({ label: d.c.label, lo: d.median, hi: d.mean, gap: d.gap, hl: d.rank === 1,
      tip: `<b>${esc(d.c.label)}</b><br>Mean ${fmtC(d.mean)}<br>Median ${fmtC(d.median)}<br>Gap ${fmtGap(d.gap)} · rank ${d.rank}<br>${fmtN(d.n)} sales (all rows)` })),
      "Dumbbell chart: median and mean sale price of every city, all rows, with the percentage gap, largest gap first");
    table("q2-table", "Mean vs median sale price by city, all rows (largest gap first)",
      [{ h: "Rank" }, { h: "City" }, { h: "Sales", r: 1 }, { h: "Mean", r: 1 }, { h: "Median", r: 1 }, { h: "Gap", r: 1 }],
      q2.map(d => ({ hl: d.rank === 1, cells: [d.rank, esc(d.c.label), fmtN(d.n), fmtC(d.mean), fmtC(d.median), fmtGap(d.gap)] })));
  }

  // Dumbbell: a line from median (lo) to mean (hi) per city, with the % gap at the right.
  function dumbbell(el, items, aria) {
    const W = widthOf(el), rowH = 24, top = 4, labelW = Math.min(132, W * 0.36), right = 62;
    const H = top + items.length * rowH + 24;
    const x = d3.scaleLinear().domain([0, d3.max(items, d => Math.max(d.lo, d.hi))]).nice().range([labelW, W - right]);
    const svg = newSvg(el, W, H, aria);
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${top + items.length * rowH})`)
      .call(d3.axisBottom(x).ticks(Math.max(2, Math.floor((W - labelW - right) / 80))).tickFormat(fmtK).tickSizeOuter(0))
      .call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("y2", -items.length * rowH));
    const g = svg.selectAll("g.row").data(items).join("g").attr("transform", (d, i) => `translate(0,${top + i * rowH})`);
    g.append("text").attr("class", d => "cat-label" + (d.hl ? " hl" : "")).attr("x", labelW - 8).attr("y", rowH / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(d => d.label);
    g.append("line").attr("class", d => "dumb-line" + (d.hl ? " hl" : "")).attr("x1", d => x(d.lo)).attr("x2", d => x(d.hi)).attr("y1", rowH / 2).attr("y2", rowH / 2);
    g.append("circle").attr("class", "dot").attr("r", 5).attr("cx", d => x(d.lo)).attr("cy", rowH / 2);
    g.append("circle").attr("class", "dot s2").attr("r", 5).attr("cx", d => x(d.hi)).attr("cy", rowH / 2);
    g.append("text").attr("class", d => "bar-label" + (d.hl ? " cat-label hl" : "")).attr("x", W - right + 8).attr("y", rowH / 2).attr("dy", "0.35em").text(d => fmtGap(d.gap));
    attachTip(g.append("rect").attr("class", "hit").attr("width", W).attr("height", rowH), d => d.tip);
  }

  function renderOfficialQ3({ q3 }) {
    const moved = q3.filter(d => d.change !== 0).sort((a, b) => Math.abs(b.change) - Math.abs(a.change) || a.rankValid - b.rankValid);
    const places = n => `${Math.abs(n)} place${Math.abs(n) === 1 ? "" : "s"}`;
    // Evidence for the biggest faller: how many of its sales the price rule removed, and its largest one.
    const drop = moved.filter(d => d.change < 0)[0];
    let why = "";
    if (drop) {
      const out = ROWS.filter(r => r.city === drop.c.id && !r.valid);
      const hi = out.filter(r => r.price > PRICE_MAX);
      why = ` ${esc(drop.c.label)} falls because the price rule removes ${out.length} of its sales${hi.length ? `, including ${hi.length} above ${fmt$(PRICE_MAX)} (largest ${fmt$(d3.max(hi, r => r.price))})` : ""}; its mean drops from ${fmtC(drop.meanAll)} to ${fmtC(drop.meanValid)}.`;
    }
    answer("q3", moved.length ? `${moved.length} of ${q3.length} cities change rank` : "No city changes rank",
      moved.length ? moved.map(d => `${esc(d.c.label)} moves ${d.change > 0 ? "up" : "down"} ${places(d.change)} (${d.rankAll} → ${d.rankValid})`).join("; ") +
        `. The other ${q3.length - moved.length} cities keep their rank.` + why
        : "Every city has the same rank by mean sale price with all rows and with valid prices only.");
    legend("q3-legend", [{ name: "Moved up", v: "--series-1" }, { name: "Moved down", v: "--series-2" }, { name: "No change", v: "--border" }]);
    slopeChart($("q3-chart"), q3);
    const arrow = n => n > 0 ? `↑ ${n}` : n < 0 ? `↓ ${-n}` : "—";
    table("q3-table", "Rank by mean sale price, all rows vs valid prices (sorted by valid-price rank)",
      [{ h: "City" }, { h: "Mean, all", r: 1 }, { h: "Rank", r: 1 }, { h: "Mean, valid", r: 1 }, { h: "Rank", r: 1 }, { h: "Change", r: 1 }],
      q3.map(d => ({ hl: d.change !== 0, cells: [esc(d.c.label), fmtC(d.meanAll), d.rankAll, fmtC(d.meanValid), d.rankValid, arrow(d.change)] })));
  }

  // Slope chart: each city's rank with all rows (left) joined to its rank with valid prices (right).
  function slopeChart(el, items) {
    const W = widthOf(el), rowH = 24, top = 26, side = Math.min(150, W * 0.36), n = items.length;
    const H = top + n * rowH + 4;
    // Vertical position follows rank order; tied ranks are placed one under another (sorted by name).
    const posAll = new Map([...items].sort((a, b) => a.rankAll - b.rankAll || a.c.label.localeCompare(b.c.label)).map((d, i) => [d, i]));
    const posVal = new Map([...items].sort((a, b) => a.rankValid - b.rankValid || a.c.label.localeCompare(b.c.label)).map((d, i) => [d, i]));
    const y = i => top + i * rowH + rowH / 2, x1 = side + 6, x2 = W - side - 6;
    const svg = newSvg(el, W, H, "Slope chart: each city's rank by mean sale price with all rows (left) and with valid prices only (right)");
    svg.append("text").attr("class", "col-head").attr("x", x1).attr("y", 12).attr("text-anchor", "end").text("All rows");
    svg.append("text").attr("class", "col-head").attr("x", x2).attr("y", 12).text("Valid prices");
    const cls = d => d.change > 0 ? "up" : d.change < 0 ? "down" : "";
    const sorted = [...items].sort((a, b) => Math.abs(a.change) - Math.abs(b.change)); // changed lines on top
    const g = svg.selectAll("g.city").data(sorted).join("g");
    g.append("line").attr("class", d => "slope " + cls(d)).attr("x1", x1).attr("x2", x2).attr("y1", d => y(posAll.get(d))).attr("y2", d => y(posVal.get(d)));
    g.append("text").attr("class", d => "cat-label" + (d.change ? " hl" : "")).attr("x", x1 - 6).attr("y", d => y(posAll.get(d))).attr("dy", "0.35em").attr("text-anchor", "end").text(d => `${d.c.label}  ${d.rankAll}`);
    g.append("text").attr("class", d => "cat-label" + (d.change ? " hl" : "")).attr("x", x2 + 6).attr("y", d => y(posVal.get(d))).attr("dy", "0.35em").text(d => `${d.rankValid}  ${d.c.label}`);
    const tipHtml = d => `<b>${esc(d.c.label)}</b><br>All rows: rank ${d.rankAll}, mean ${fmtC(d.meanAll)}<br>Valid prices: rank ${d.rankValid}, mean ${fmtC(d.meanValid)}<br>${d.change ? (d.change > 0 ? "Up " : "Down ") + Math.abs(d.change) : "No change"}`;
    attachTip(g.append("rect").attr("class", "hit").attr("x", 0).attr("width", side).attr("y", d => y(posAll.get(d)) - rowH / 2).attr("height", rowH), tipHtml);
    attachTip(g.append("rect").attr("class", "hit").attr("x", x2).attr("width", side + 6).attr("y", d => y(posVal.get(d)) - rowH / 2).attr("height", rowH), tipHtml);
  }

  // ---------- Official graded questions Q4–Q6 (campus area = university) ----------
  // Same pattern as Q1–Q3: computed once from the full dataset, never filtered, no minimum group size,
  // competition ranking on unrounded values, ties reported.
  // Short chart labels for the 11 universities (tables and tooltips use the full names).
  const UNI_SHORT = { "Purdue University": "Purdue", "The Pennsylvania State University": "Penn State", "The University of Iowa": "Iowa",
    "The University of North Carolina at Chapel Hill": "UNC Chapel Hill", "University of California, Davis": "UC Davis",
    "University of Florida": "Florida", "University of Georgia": "Georgia", "University of Illinois Urbana-Champaign": "Illinois",
    "University of Michigan": "Michigan", "University of Virginia": "Virginia", "University of Wisconsin-Madison": "Wisconsin" };
  const shortUni = u => UNI_SHORT[u.name] || u.name;
  const fmtPctS = v => v == null ? "no result" : (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2) + "%";
  const rankAsc = (items, key, rankKey) => items.forEach(d => { d[rankKey] = 1 + items.filter(o => o[key] < d[key]).length; });
  const byUni = rows => d3.group(rows, r => r.uni);
  let MARKET = null;
  function computeMarket() {
    // Q4: valid prices, sale year 2024 vs 2025.
    const y24 = byUni(VALID.filter(r => r.year === 2024)), y25 = byUni(VALID.filter(r => r.year === 2025));
    const q4 = UNIS.map(u => {
      const a = (y24.get(u.id) || []).map(r => r.price), b = (y25.get(u.id) || []).map(r => r.price);
      const m24 = median(a), m25 = median(b);
      return { u, n24: a.length, n25: b.length, m24, m25, pct: a.length && b.length ? (m25 - m24) / m24 * 100 : null };
    });
    const q4ok = q4.filter(d => d.pct != null);
    rankBy(q4ok, "pct", "rank");
    q4.sort((a, b) => (a.pct == null) - (b.pct == null) || (a.rank - b.rank) || shortUni(a.u).localeCompare(shortUni(b.u)));

    // Q5: days on market on valid-price rows that have BOTH dates (dom is null otherwise, never 0).
    const domRows = VALID.filter(r => r.dom != null), domBy = byUni(domRows);
    const q5 = UNIS.map(u => {
      const rs = domBy.get(u.id) || [], s = rs.map(r => r.dom).sort((a, b) => a - b);
      const q1 = d3.quantileSorted(s, 0.25), q3 = d3.quantileSorted(s, 0.75), iqr = q3 - q1;
      const lo = s.find(v => v >= q1 - 1.5 * iqr), hi = [...s].reverse().find(v => v <= q3 + 1.5 * iqr);
      const missing = VALID.filter(r => r.uni === u.id && r.dom == null).length;
      return { u, n: s.length, missing, sorted: s, q1, median: median(s), q3, mean: mean(s), min: s[0], max: s[s.length - 1], lo, hi,
        outliers: s.filter(v => v < lo || v > hi) };
    });
    rankAsc(q5, "median", "rank"); // rank 1 = fastest (lowest median)
    q5.sort((a, b) => a.rank - b.rank || shortUni(a.u).localeCompare(shortUni(b.u)));

    // Q6 (official assignment formula): burden % = SUM(tax_annual_amount) / SUM(sale_price) * 100 per campus area,
    // with BOTH sums over the same qualifying sales: valid price, tax present, tax > 0 and tax < 10% of the sale price.
    const taxQualifies = r => r.tax != null && r.tax > 0 && r.tax < 0.10 * r.price;
    const taxBy = byUni(VALID.filter(taxQualifies));
    const q6 = UNIS.map(u => {
      const rs = taxBy.get(u.id) || [], all = VALID.filter(r => r.uni === u.id);
      const taxSum = d3.sum(rs, r => r.tax), priceSum = d3.sum(rs, r => r.price);
      return { u, n: rs.length, taxSum, priceSum, burden: priceSum ? taxSum / priceSum * 100 : null,
        missing: all.filter(r => r.tax == null).length, nonPositive: all.filter(r => r.tax != null && r.tax <= 0).length,
        tooHigh: all.filter(r => r.tax != null && r.tax > 0 && r.tax >= 0.10 * r.price).length };
    });
    rankBy(q6, "burden", "rank"); // rank 1 = highest burden
    q6.sort((a, b) => a.rank - b.rank || shortUni(a.u).localeCompare(shortUni(b.u)));

    // Unrounded results for comparison with scripts/validate_official_q4_q6.py.
    Object.assign(window.officialResults, {
      q4: q4.map(d => ({ university: d.u.name, n_2024: d.n24, n_2025: d.n25, median_2024: d.m24, median_2025: d.m25, pct_change: d.pct, rank: d.rank ?? null })),
      q5: q5.map(d => ({ university: d.u.name, n: d.n, q1: d.q1, median: d.median, q3: d.q3, mean: d.mean, max: d.max, rank: d.rank })),
      q6: q6.map(d => ({ university: d.u.name, n: d.n, tax_sum: d.taxSum, price_sum: d.priceSum, burden_pct: d.burden, missing_tax: d.missing, nonpositive_tax: d.nonPositive, tax_ge_10pct: d.tooHigh, rank: d.rank }))
    });
    return { q4, q5, q6, domRows };
  }

  function renderOfficialQ4({ q4 }) {
    const ok = q4.filter(d => d.pct != null), top = ok.filter(d => d.rank === 1), declines = ok.filter(d => d.pct < 0), none = q4.filter(d => d.pct == null);
    const t = top[0];
    answer("q4", `${esc(andList(top.map(d => shortUni(d.u))))} · ${fmtPctS(t.pct)}`,
      `${top.length > 1 ? "Tied for the largest increase" : "Largest increase"}: the <b>${esc(andList(top.map(d => d.u.name)))}</b> area, where the median valid-price sale rose from ${fmtC(t.m24)} in 2024 (${fmtN(t.n24)} sales) to ${fmtC(t.m25)} in 2025 (${fmtN(t.n25)} sales).` +
      (declines.length ? ` <b>${declines.length} campus area${declines.length === 1 ? "" : "s"} declined:</b> ${declines.sort((a, b) => a.pct - b.pct).map(d => `${esc(d.u.name)} (${fmtPctS(d.pct)}, ${fmtC(d.m24)} → ${fmtC(d.m25)})`).join("; ")}.` : " No campus area declined.") +
      (none.length ? ` No result for ${esc(andList(none.map(d => d.u.name)))}: no valid-price sales in one of the years.` : ""));
    const full = y => RANGE.min <= `${y}-01-01` && RANGE.max >= `${y}-12-31`;
    $("q4-note").textContent = `Sales in the data closed ${RANGE.min} to ${RANGE.max}, so 2024 is ${full(2024) ? "a complete" : "a partial"} year and 2025 is ${full(2025) ? "a complete" : "a partial"} year. A campus area with no valid-price sales in either year is listed as "no result", not estimated. The change compares the medians of whichever homes sold each year; it is not adjusted for inflation or for differences in the homes sold.`;
    legend("q4-legend", [{ name: "Increase", v: "--series-1" }, { name: "Largest increase", v: "--accent-ink" }, { name: "Decline", v: "--series-2" }]);
    divergingBar($("q4-chart"), q4.map(d => ({ label: shortUni(d.u), value: d.pct, hl: d.rank === 1,
      tip: `<b>${esc(d.u.name)}</b><br>2024: ${d.n24 ? fmtC(d.m24) : "—"} (${fmtN(d.n24)} sales)<br>2025: ${d.n25 ? fmtC(d.m25) : "—"} (${fmtN(d.n25)} sales)<br>Change ${fmtPctS(d.pct)}` })),
      "Diverging bar chart: percentage change in median sale price from 2024 to 2025 for each campus area, centred at 0%");
    table("q4-table", "Median sale price by campus area, 2024 vs 2025 (valid prices, largest increase first)",
      [{ h: "Rank" }, { h: "Campus area" }, { h: "Median 2024", r: 1 }, { h: "n 2024", r: 1 }, { h: "Median 2025", r: 1 }, { h: "n 2025", r: 1 }, { h: "Change", r: 1 }],
      q4.map(d => ({ hl: d.rank === 1, cells: [d.rank ?? "–", esc(d.u.name), d.n24 ? fmtC(d.m24) : "—", fmtN(d.n24), d.n25 ? fmtC(d.m25) : "—", fmtN(d.n25), fmtPctS(d.pct)] })));
  }

  // Diverging horizontal bars around 0%. items: {label, value (null = no result), hl, tip}
  function divergingBar(el, items, aria) {
    const W = widthOf(el), rowH = 26, top = 4, labelW = Math.min(118, W * 0.3), pad = 56;
    const H = top + items.length * rowH + 24;
    const vals = items.filter(d => d.value != null).map(d => d.value);
    const x = d3.scaleLinear().domain([Math.min(0, d3.min(vals)), Math.max(0, d3.max(vals))]).nice().range([labelW + pad, W - pad]);
    const svg = newSvg(el, W, H, aria);
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${top + items.length * rowH})`)
      .call(d3.axisBottom(x).ticks(Math.max(3, Math.floor((W - labelW - 2 * pad) / 70))).tickFormat(v => (v > 0 ? "+" : "") + v + "%").tickSizeOuter(0))
      .call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("y2", -items.length * rowH));
    svg.append("line").attr("class", "zero-line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", top).attr("y2", top + items.length * rowH);
    const g = svg.selectAll("g.row").data(items).join("g").attr("transform", (d, i) => `translate(0,${top + i * rowH})`);
    g.append("text").attr("class", d => "cat-label" + (d.hl ? " hl" : "")).attr("x", labelW - 6).attr("y", rowH / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(d => d.label);
    const ok = g.filter(d => d.value != null);
    ok.append("rect").attr("class", d => "bar" + (d.value < 0 ? " neg" : "") + (d.hl ? " top" : ""))
      .attr("x", d => Math.min(x(0), x(d.value))).attr("width", d => Math.max(1, Math.abs(x(d.value) - x(0)))).attr("y", rowH * 0.2).attr("height", rowH * 0.6).attr("rx", 3);
    ok.append("text").attr("class", d => "bar-label" + (d.hl ? " cat-label hl" : "")).attr("y", rowH / 2).attr("dy", "0.35em")
      .attr("x", d => d.value < 0 ? x(d.value) - 5 : x(d.value) + 5).attr("text-anchor", d => d.value < 0 ? "end" : "start").text(d => fmtPctS(d.value));
    g.filter(d => d.value == null).append("text").attr("class", "bar-label").attr("x", x(0) + 5).attr("y", rowH / 2).attr("dy", "0.35em").text("no result");
    attachTip(g.append("rect").attr("class", "hit").attr("width", W).attr("height", rowH), d => d.tip);
  }

  function renderOfficialQ5({ q5, domRows }) {
    const fast = q5.filter(d => d.rank === 1), maxMed = d3.max(q5, d => d.median), slow = q5.filter(d => d.median === maxMed);
    const names = a => esc(andList(a.map(d => d.u.name)));
    answer("q5", `Fastest ${fast[0].median} days · Slowest ${slow[0].median} days`,
      `<b>Fastest:</b> ${fast.length > 1 ? `a ${fast.length}-way tie between ` : "the "}${names(fast)}${fast.length > 1 ? "" : " area"}, with a median of <b>${fast[0].median} days</b> on market. ` +
      `<b>Slowest:</b> ${slow.length > 1 ? `a tie between ${names(slow)}` : `the ${names(slow)} area`}, with a median of <b>${slow[0].median} days</b> (${fmtN(slow[0].n)} sales; middle half ${slow[0].q1}–${slow[0].q3} days).` +
      ` Based on ${fmtN(domRows.length)} valid-price sales that have both a list date and a contract date.`);
    legend("q5-legend", [{ name: "Fastest median", v: "--series-1" }, { name: "Slowest median", v: "--series-2" }, { name: "Box = middle half · line = median · whiskers = 1.5 × IQR · dots = outliers", v: "--border" }]);
    // Axis limit: 115% of the longest whisker, rounded up to a tick; the note counts outliers beyond this same limit.
    const xMax = d3.scaleLinear().domain([0, d3.max(q5, d => d.hi) * 1.15]).nice().domain()[1];
    boxPlot($("q5-chart"), q5.map(d => ({ ...d, label: shortUni(d.u), cls: d.rank === 1 ? "hl-fast" : d.median === maxMed ? "hl-slow" : "",
      tip: `<b>${esc(d.u.name)}</b><br>Median ${d.median} days · mean ${d.mean.toFixed(1)}<br>Middle half ${d.q1}–${d.q3} days<br>Whiskers ${d.lo}–${d.hi} · max ${d.max}<br>${fmtN(d.n)} sales · ${fmtN(d.outliers.length)} outliers` })), xMax);
    const beyond = d3.sum(q5, d => d.outliers.filter(v => v > xMax).length);
    $("q5-note").textContent = `Quartiles use linear interpolation. Whiskers reach the furthest sale within 1.5 × IQR of the box; other sales are outliers. The axis stops at ${Math.round(xMax)} days, so ${fmtN(beyond)} outliers beyond it (up to ${fmtN(d3.max(q5, d => d.max))} days) are not drawn; the table lists each area's maximum. "No dates" = valid-price sales missing a list or contract date, left out rather than counted as 0.`;
    table("q5-table", "Days on market by campus area (fastest median first)",
      [{ h: "Rank" }, { h: "Campus area" }, { h: "Sales", r: 1 }, { h: "No dates", r: 1 }, { h: "Q1", r: 1 }, { h: "Median", r: 1 }, { h: "Q3", r: 1 }, { h: "Mean", r: 1 }, { h: "Max", r: 1 }],
      q5.map(d => ({ hl: d.rank === 1 || d.median === maxMed, cells: [d.rank, esc(d.u.name), fmtN(d.n), fmtN(d.missing), d.q1, d.median, d.q3, d.mean.toFixed(1), fmtN(d.max)] })));
  }

  // Horizontal box plot. items: {label, q1, median, q3, lo, hi, outliers, cls, tip}
  function boxPlot(el, items, xMax, aria, labelMax) {
    const W = widthOf(el), rowH = 30, top = 4, labelW = Math.min(labelMax || 118, W * (labelMax ? 0.38 : 0.3)), right = 12;
    const H = top + items.length * rowH + 36;
    const x = d3.scaleLinear().domain([0, xMax]).nice().range([labelW, W - right]);
    const svg = newSvg(el, W, H, aria || "Box plot: days on market for each campus area, fastest median first");
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${top + items.length * rowH})`)
      .call(d3.axisBottom(x).ticks(Math.max(3, Math.floor((W - labelW) / 70))).tickSizeOuter(0))
      .call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("y2", -items.length * rowH));
    svg.append("text").attr("class", "ref-label").attr("x", W - right).attr("y", H - 4).attr("text-anchor", "end").text("Days on market");
    const g = svg.selectAll("g.row").data(items).join("g").attr("transform", (d, i) => `translate(0,${top + i * rowH})`);
    const mid = rowH / 2, bh = rowH * 0.56;
    g.append("text").attr("class", d => "cat-label" + (d.cls ? " hl" : "")).attr("x", labelW - 8).attr("y", mid).attr("dy", "0.35em").attr("text-anchor", "end").text(d => d.label);
    g.selectAll("circle.outlier").data(d => d.outliers.filter(v => v <= x.domain()[1])).join("circle").attr("class", "outlier").attr("r", 2).attr("cx", v => x(v)).attr("cy", mid);
    g.append("line").attr("class", "whisker").attr("x1", d => x(d.lo)).attr("x2", d => x(d.q1)).attr("y1", mid).attr("y2", mid);
    g.append("line").attr("class", "whisker").attr("x1", d => x(d.q3)).attr("x2", d => x(d.hi)).attr("y1", mid).attr("y2", mid);
    g.append("line").attr("class", "whisker").attr("x1", d => x(d.lo)).attr("x2", d => x(d.lo)).attr("y1", mid - bh / 3).attr("y2", mid + bh / 3);
    g.append("line").attr("class", "whisker").attr("x1", d => x(d.hi)).attr("x2", d => x(d.hi)).attr("y1", mid - bh / 3).attr("y2", mid + bh / 3);
    g.append("rect").attr("class", d => "box " + d.cls).attr("x", d => x(d.q1)).attr("width", d => Math.max(1, x(d.q3) - x(d.q1))).attr("y", mid - bh / 2).attr("height", bh).attr("rx", 2);
    g.append("line").attr("class", "med-line").attr("x1", d => x(d.median)).attr("x2", d => x(d.median)).attr("y1", mid - bh / 2).attr("y2", mid + bh / 2);
    attachTip(g.append("rect").attr("class", "hit").attr("width", W).attr("height", rowH), d => d.tip);
  }

  function renderOfficialQ6({ q6 }) {
    const hi = q6.filter(d => d.rank === 1), minB = d3.min(q6, d => d.burden), lo = q6.filter(d => d.burden === minB);
    const names = a => esc(andList(a.map(d => d.u.name)));
    const fmtB = v => v.toFixed(3) + "%";
    const detail = d => `total tax ${fmtC(d.taxSum)} ÷ total sale price ${fmtC(d.priceSum)}, ${fmtN(d.n)} qualifying sales`;
    answer("q6", `Highest ${esc(andList(hi.map(d => shortUni(d.u))))} ${fmtB(hi[0].burden)} · Lowest ${esc(andList(lo.map(d => shortUni(d.u))))} ${fmtB(lo[0].burden)}`,
      `<b>Highest burden:</b> ${names(hi)}${hi.length > 1 ? " (tied)" : ""} at <b>${fmtB(hi[0].burden)}</b> (${detail(hi[0])}). ` +
      `<b>Lowest burden:</b> ${names(lo)}${lo.length > 1 ? " (tied)" : ""} at <b>${fmtB(lo[0].burden)}</b> (${detail(lo[0])}). ` +
      `The highest burden is ${(hi[0].burden / lo[0].burden).toFixed(2)}× the lowest.`);
    lollipop($("q6-chart"), q6.map(d => ({ label: shortUni(d.u), value: d.burden, hl: d.rank === 1 || d.burden === minB,
      tip: `<b>${esc(d.u.name)}</b><br>Burden ${fmtB(d.burden)}<br>Total tax ${fmtC(d.taxSum)}<br>Total sale price ${fmtC(d.priceSum)}<br>${fmtN(d.n)} qualifying sales · rank ${d.rank}` })));
    const used = d3.sum(q6, d => d.n), missing = d3.sum(q6, d => d.missing), nonPos = d3.sum(q6, d => d.nonPositive), tooHigh = d3.sum(q6, d => d.tooHigh);
    $("q6-note").textContent = `Burden = total annual property tax ÷ total sale price × 100, both summed over the same qualifying sales. Of ${fmtN(VALID.length)} valid-price sales, ${fmtN(used)} qualify; left out: ${fmtN(missing)} with no tax amount (not treated as $0), ${fmtN(nonPos)} with a tax amount of $0 or less, and ${fmtN(tooHigh)} with tax of 10% of the sale price or more. This is a burden ratio derived from the recorded data, not an official statutory tax rate: tax_annual_amount is the most recent annual bill, which may be for a different year than the sale and may reflect exemptions or reassessment.`;
    table("q6-table", "Property-tax burden by campus area: SUM(tax) ÷ SUM(sale price) × 100 (highest first)",
      [{ h: "Rank" }, { h: "Campus area" }, { h: "Qualifying sales", r: 1 }, { h: "Total annual tax", r: 1 }, { h: "Total sale price", r: 1 }, { h: "Burden", r: 1 }, { h: "Excluded", r: 1 }],
      q6.map(d => ({ hl: d.rank === 1 || d.burden === minB, cells: [d.rank, esc(d.u.name), fmtN(d.n), fmtC(d.taxSum), fmtC(d.priceSum), fmtB(d.burden), fmtN(d.missing + d.nonPositive + d.tooHigh)] })));
  }

  // Lollipop: stem from 0 to the value, dot at the value. items: {label, value, hl, tip}
  function lollipop(el, items) {
    const W = widthOf(el), rowH = 26, top = 4, labelW = Math.min(118, W * 0.3), right = 62;
    const H = top + items.length * rowH + 24;
    const x = d3.scaleLinear().domain([0, d3.max(items, d => d.value)]).nice().range([labelW, W - right]);
    const svg = newSvg(el, W, H, "Lollipop chart: total annual property tax as a percentage of total sale price for each campus area, highest first");
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${top + items.length * rowH})`)
      .call(d3.axisBottom(x).ticks(Math.max(3, Math.floor((W - labelW - right) / 70))).tickFormat(v => v + "%").tickSizeOuter(0))
      .call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("y2", -items.length * rowH));
    const g = svg.selectAll("g.row").data(items).join("g").attr("transform", (d, i) => `translate(0,${top + i * rowH})`);
    g.append("text").attr("class", d => "cat-label" + (d.hl ? " hl" : "")).attr("x", labelW - 8).attr("y", rowH / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(d => d.label);
    g.append("line").attr("class", d => "stem" + (d.hl ? " hl" : "")).attr("x1", x(0)).attr("x2", d => x(d.value)).attr("y1", rowH / 2).attr("y2", rowH / 2);
    g.append("circle").attr("class", d => "dot" + (d.hl ? " hl" : "")).attr("r", 6).attr("cx", d => x(d.value)).attr("cy", rowH / 2);
    g.append("text").attr("class", d => "bar-label" + (d.hl ? " cat-label hl" : "")).attr("x", d => x(d.value) + 10).attr("y", rowH / 2).attr("dy", "0.35em").text(d => d.value.toFixed(3) + "%");
    attachTip(g.append("rect").attr("class", "hit").attr("width", W).attr("height", rowH), d => d.tip);
  }

  // ======================================================================
  // Official interactive questions Q7–Q10.
  // Each question has its own inputs and reset button. None of them changes Q1–Q6, the map or E1–E9.
  // All user ranges and thresholds are inclusive; values are computed unrounded and rounded only for display.
  // No minimum number of sales is applied, and every tie is reported.
  // ======================================================================
  const IA = {}; // current inputs/results of the interactive questions
  const Q7_DEFAULT = 3, Q8_DEFAULT = [200000, 400000], Q9_DEFAULT_YEAR = 2025, Q10_DEFAULT = { uni: "University of Illinois Urbana-Champaign", budget: 400000, beds: 3 };
  const fmtNum = v => Number.isInteger(v) ? fmtN(v) : (+v.toFixed(2)).toLocaleString("en-US");
  const fmtMi = v => v == null ? "unavailable" : (+v.toFixed(2)) + " mi";
  const plural = (n, w) => `${fmtN(n)} ${w}${n === 1 ? "" : "s"}`;
  const readNum = id => { const t = $(id).value.trim(); return t === "" ? NaN : Number(t); };
  const emptyState = (id, text) => { $(id).innerHTML = `<div class="empty-state">${text}</div>`; };
  // Results are hidden (never left stale) while an input is invalid.
  function suspend(q, text, extra = []) {
    answer(q, `<span class="muted">Results paused</span>`, text);
    [q + "-table"].concat(extra).forEach(id => { if ($(id)) $(id).innerHTML = ""; });
    if ($(q + "-chart")) emptyState(q + "-chart", text);
    if ($(q + "-note")) $(q + "-note").textContent = "";
    if ($(q + "-legend")) $(q + "-legend").innerHTML = "";
  }

  // Price sliders: positions 0–1000 map logarithmically onto $10,000–$5,000,000. A slider sets a tidy rounded
  // price; a typed price is used exactly as entered (never snapped).
  const LOG_LO = Math.log10(PRICE_MIN), LOG_HI = Math.log10(PRICE_MAX);
  function posToPrice(p) {
    if (p <= 0) return PRICE_MIN;
    if (p >= 1000) return PRICE_MAX;
    const v = 10 ** (LOG_LO + p / 1000 * (LOG_HI - LOG_LO)), step = v < 1e5 ? 1000 : v < 1e6 ? 5000 : 25000;
    return Math.round(v / step) * step;
  }
  const priceToPos = v => Math.round(Math.max(0, Math.min(1000, (Math.log10(Math.min(Math.max(v, PRICE_MIN), PRICE_MAX)) - LOG_LO) / (LOG_HI - LOG_LO) * 1000)));

  // Floor-plan icons for the bedroom pickers (simple illustrations of the bedroom count, not real floor plans).
  const PLAN_ROOMS = { 1: [[0, 0, 20, 36]], 2: [[0, 0, 20, 18], [0, 18, 20, 18]], 3: [[0, 0, 20, 18], [0, 18, 20, 18], [20, 0, 24, 16]],
    4: [[0, 0, 20, 18], [0, 18, 20, 18], [20, 0, 12, 16], [32, 0, 12, 16]] };
  function planIcon(n) {
    const rooms = PLAN_ROOMS[n].map(([x, y, w, h]) => {
      const cx = 3 + x + w / 2, cy = 3 + y + h / 2;
      return `<rect class="pl-room" x="${3 + x}" y="${3 + y}" width="${w}" height="${h}"/><rect class="pl-bed" x="${cx - 3.5}" y="${cy - 4.5}" width="7" height="9" rx="1"/><rect class="pl-pillow" x="${cx - 2.5}" y="${cy - 3.7}" width="5" height="2" rx=".6"/>`;
    }).join("");
    return `<svg viewBox="0 0 50 42" aria-hidden="true" focusable="false"><rect class="pl-out" x="3" y="3" width="44" height="36" rx="1"/>${rooms}</svg>`;
  }
  // Radio group of four floor-plan buttons (roving tabindex, arrow keys). Returns a function that shows the current value.
  function planPicker(id, atLeast, onPick) {
    const el = $(id), word = n => `bedroom${n > 1 ? "s" : ""}`;
    el.innerHTML = [1, 2, 3, 4].map(n => `<button type="button" class="plan-btn" role="radio" aria-checked="false" tabindex="-1" data-v="${n}" ` +
      `aria-label="${atLeast ? `At least ${n} ${word(n)} (${n}+)` : `Exactly ${n} ${word(n)}`}">${planIcon(n)}<span class="pl-txt">${atLeast ? n + "+" : n + (n > 1 ? " beds" : " bed")}</span></button>`).join("");
    const btns = [...el.querySelectorAll("button")];
    btns.forEach((b, i) => {
      b.addEventListener("click", () => onPick(+b.dataset.v));
      b.addEventListener("keydown", e => {
        const j = { ArrowRight: (i + 1) % 4, ArrowDown: (i + 1) % 4, ArrowLeft: (i + 3) % 4, ArrowUp: (i + 3) % 4, Home: 0, End: 3 }[e.key];
        if (j != null) { e.preventDefault(); onPick(j + 1); btns[j].focus(); }
      });
    });
    return v => {
      btns.forEach(b => { const on = +b.dataset.v === v; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; });
      if (!btns.some(b => b.tabIndex === 0)) btns[0].tabIndex = 0;
    };
  }

  function initInteractive() {
    window.officialResults = window.officialResults || {};
    const beds = [...new Set(ROWS.map(r => r.beds).filter(v => v != null))].sort((a, b) => a - b);
    // Q7
    $("q7-beds").innerHTML = beds.map(b => `<option value="${b}">Exactly ${b} bedroom${b === 1 ? "" : "s"}</option>`).join("");
    IA.set7 = planPicker("q7-plans", false, v => { $("q7-beds").value = v; renderQ7(); });
    $("q7-beds").addEventListener("change", renderQ7);
    $("q7-reset").addEventListener("click", () => { $("q7-beds").value = Q7_DEFAULT; renderQ7(); });
    $("q7-beds").value = Q7_DEFAULT;
    // Q8
    $("q8-lo-r").addEventListener("input", () => { $("q8-min").value = posToPrice(+$("q8-lo-r").value); renderQ8(false); });
    $("q8-hi-r").addEventListener("input", () => { $("q8-max").value = posToPrice(+$("q8-hi-r").value); renderQ8(false); });
    ["q8-min", "q8-max"].forEach(id => $(id).addEventListener("input", () => renderQ8(true)));
    $("q8-reset").addEventListener("click", () => { $("q8-min").value = Q8_DEFAULT[0]; $("q8-max").value = Q8_DEFAULT[1]; renderQ8(true); });
    $("q8-min").value = Q8_DEFAULT[0]; $("q8-max").value = Q8_DEFAULT[1];
    // Q9
    const years = [...new Set(ROWS.filter(r => r.date).map(r => r.year))].sort((a, b) => a - b);
    $("q9-city").innerHTML = [...CITIES].sort((a, b) => a.label.localeCompare(b.label)).map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join("");
    $("q9-year").innerHTML = years.map(y => `<option value="${y}">${y}</option>`).join("");
    const q9Defaults = () => { $("q9-city").value = largestCity(); $("q9-year").value = years.includes(Q9_DEFAULT_YEAR) ? Q9_DEFAULT_YEAR : years[years.length - 1]; };
    ["q9-city", "q9-year"].forEach(id => $(id).addEventListener("change", renderQ9));
    $("q9-reset").addEventListener("click", () => { q9Defaults(); renderQ9(); });
    q9Defaults();
    // Q10
    $("q10-uni").innerHTML = [...UNIS].sort((a, b) => a.name.localeCompare(b.name)).map(u => `<option value="${u.id}">${esc(u.name)}</option>`).join("");
    $("q10-beds").innerHTML = beds.map(b => `<option value="${b}">At least ${b} bedroom${b === 1 ? "" : "s"} (${b}+)</option>`).join("");
    IA.set10 = planPicker("q10-plans", true, v => { $("q10-beds").value = v; renderQ10(); });
    const q10Defaults = () => {
      const u = UNIS.find(d => d.name === Q10_DEFAULT.uni) || UNIS[0];
      $("q10-uni").value = u.id; $("q10-budget").value = Q10_DEFAULT.budget; $("q10-beds").value = Q10_DEFAULT.beds;
    };
    ["q10-uni", "q10-beds"].forEach(id => $(id).addEventListener("change", () => renderQ10()));
    $("q10-budget").addEventListener("input", () => renderQ10(true, true));
    $("q10-budget-r").addEventListener("input", () => { $("q10-budget").value = posToPrice(+$("q10-budget-r").value); renderQ10(true, false); });
    $("q10-reset").addEventListener("click", () => { q10Defaults(); renderQ10(true, true); });
    $("q10-fit").addEventListener("click", () => { if (LM) LM.svg.transition().duration(500).call(LM.zoom.transform, d3.zoomIdentity); });
    q10Defaults();
    // County outlines are fetched only when the Q10 map comes near the screen.
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); loadCounties(); } }, { rootMargin: "600px" });
      io.observe($("q10-map"));
    } else loadCounties();
    renderInteractive(true);
  }
  function renderInteractive(first) { renderQ7(); renderQ8(true); renderQ9(); renderQ10(true, true, !!first); }

  // ---------- Q7: exact bedroom count → lowest median sale price by city ----------
  function computeQ7(beds) {
    const by = byCity(VALID.filter(r => r.beds === beds));
    const rows = CITIES.map(c => { const p = (by.get(c.id) || []).map(r => r.price); return { c, n: p.length, median: median(p) }; });
    const ok = rows.filter(d => d.median != null);
    rankAsc(ok, "median", "rank"); // rank 1 = lowest median
    rows.sort((a, b) => (a.median == null) - (b.median == null) || (a.rank - b.rank) || a.c.label.localeCompare(b.c.label));
    return rows;
  }
  function renderQ7() {
    const beds = +$("q7-beds").value;
    IA.set7(beds);
    const rows = computeQ7(beds), ok = rows.filter(d => d.median != null), none = rows.filter(d => d.median == null);
    const low = ok.filter(d => d.rank === 1), words = `exactly ${plural(beds, "bedroom")}`;
    window.officialResults.q7 = { beds, rows: rows.map(d => ({ city: d.c.label, n: d.n, median: d.median, rank: d.rank ?? null })), lowest: low.map(d => d.c.label) };
    $("q7-ct").textContent = `Median valid sale price, homes with ${words} (lowest first)`;
    if (!ok.length) {
      answer("q7", "No result", `No city has a valid-price sale of a home with ${words}, so no median can be computed.`);
      emptyState("q7-chart", `No valid-price sales with ${words} in any city.`);
    } else {
      const total = d3.sum(ok, d => d.n);
      answer("q7", `${esc(andList(low.map(d => d.c.label)))} · ${fmtC(low[0].median)}`,
        `${low.length > 1 ? `<b>${low.length}-way tie</b> for the lowest median` : "Lowest median"} sale price for homes with ${words}: ` +
        low.map(d => `<b>${esc(d.c.label)}</b> (${fmtC(d.median)}, ${plural(d.n, "sale")})`).join(", ") + `. ` +
        `${ok.length} of ${CITIES.length} cities have such sales (${plural(total, "sale")} in all)` +
        (low.some(d => d.n < 5) ? "; note that a median from very few sales can change a lot with one more sale." : "."));
      hBar($("q7-chart"), ok.map(d => ({ label: d.c.label, value: d.median, hl: d.rank === 1,
        tip: `<b>${esc(d.c.label)}</b><br>Median ${fmtC(d.median)}<br>${plural(d.n, "sale")} with ${words}<br>Rank ${d.rank} (lowest = 1)` })),
        { fmt: fmtK, aria: `Bar chart: median valid sale price by city for homes with ${words}, lowest first` });
    }
    $("q7-note").textContent = `Valid prices only (${fmt$(PRICE_MIN)} to ${fmt$(PRICE_MAX)}, inclusive). "Unavailable" means the city has no valid-price sale with ${words}; it is not $0 and is not ranked.` +
      (none.length && ok.length ? ` Unavailable: ${andList(none.map(d => d.c.label))}.` : "") + ` Ties share a rank.`;
    table("q7-table", `Median sale price by city, homes with ${words} (lowest first)`,
      [{ h: "Rank" }, { h: "City" }, { h: "Median price", r: 1 }, { h: "Sales", r: 1 }],
      rows.map(d => ({ hl: d.rank === 1, cls: d.median == null ? "muted" : "", cells: [d.rank ?? "–", esc(d.c.label), d.median == null ? "unavailable" : fmtC(d.median), fmtN(d.n)] })));
  }

  // ---------- Q8: price range → shortest median days on market by city ----------
  function boxStats(s) { // s: days on market, sorted ascending
    if (!s.length) return { n: 0, median: null };
    const q1 = d3.quantileSorted(s, 0.25), q3 = d3.quantileSorted(s, 0.75), iqr = q3 - q1;
    const lo = s.find(v => v >= q1 - 1.5 * iqr), hi = [...s].reverse().find(v => v <= q3 + 1.5 * iqr);
    return { n: s.length, q1, median: median(s), q3, mean: mean(s), min: s[0], max: s[s.length - 1], lo, hi, outliers: s.filter(v => v < lo || v > hi) };
  }
  function computeQ8(lo, hi) {
    const by = byCity(VALID.filter(r => r.price >= lo && r.price <= hi));
    const rows = CITIES.map(c => {
      const rs = by.get(c.id) || [], s = rs.filter(r => r.dom != null).map(r => r.dom).sort((a, b) => a - b);
      return { c, ...boxStats(s), noDates: rs.length - s.length };
    });
    const ok = rows.filter(d => d.n > 0);
    rankAsc(ok, "median", "rank"); // rank 1 = shortest median
    rows.sort((a, b) => (a.n === 0) - (b.n === 0) || (a.rank - b.rank) || a.c.label.localeCompare(b.c.label));
    return rows;
  }
  const fmtD = v => v == null ? "unavailable" : fmtNum(v);
  function renderQ8(syncSliders) {
    const minV = readNum("q8-min"), maxV = readNum("q8-max"), msg = $("q8-msg"), lo = $("q8-lo-r"), hi = $("q8-hi-r");
    if (syncSliders) { if (isFinite(minV)) lo.value = priceToPos(minV); if (isFinite(maxV)) hi.value = priceToPos(maxV); }
    lo.setAttribute("aria-valuetext", isFinite(minV) ? fmtC(minV) : "not set"); hi.setAttribute("aria-valuetext", isFinite(maxV) ? fmtC(maxV) : "not set");
    $("q8-slider").style.setProperty("--a", (+lo.value / 10) + "%"); $("q8-slider").style.setProperty("--b", (+hi.value / 10) + "%");
    let err = null;
    if (!isFinite(minV) || !isFinite(maxV)) err = "Enter both a minimum and a maximum price as numbers, for example 250000.";
    else if (minV > maxV) err = "Minimum price must not exceed maximum price.";
    $("q8-slider").classList.toggle("bad", !!err);
    msg.classList.toggle("error", !!err);
    if (err) {
      msg.textContent = err;
      suspend("q8", "Results are hidden until the price range is valid. Your inputs have been kept as entered.");
      window.officialResults.q8 = { min: isFinite(minV) ? minV : null, max: isFinite(maxV) ? maxV : null, error: err };
      return;
    }
    const effLo = Math.max(minV, PRICE_MIN), effHi = Math.min(maxV, PRICE_MAX), empty = effLo > effHi;
    msg.textContent = minV < PRICE_MIN || maxV > PRICE_MAX
      ? `Only sale prices from ${fmt$(PRICE_MIN)} to ${fmt$(PRICE_MAX)} are valid, so your range ${fmtC(minV)} – ${fmtC(maxV)} is analysed as ${empty ? "an empty range (it lies entirely outside the valid prices)" : fmtC(effLo) + " – " + fmtC(effHi)}.`
      : "";
    const rows = empty ? CITIES.map(c => ({ c, n: 0, median: null, noDates: 0 })) : computeQ8(effLo, effHi);
    const ok = rows.filter(d => d.n > 0), best = ok.filter(d => d.rank === 1), total = d3.sum(ok, d => d.n), noDates = d3.sum(rows, d => d.noDates);
    const rangeTxt = empty ? "this range" : `${fmtC(effLo)} – ${fmtC(effHi)}`;
    window.officialResults.q8 = { min: minV, max: maxV, eff_min: empty ? null : effLo, eff_max: empty ? null : effHi,
      rows: rows.map(d => ({ city: d.c.label, n: d.n, median: d.median, missing_dates: d.noDates, rank: d.rank ?? null })), shortest: best.map(d => d.c.label) };
    if (!ok.length) {
      answer("q8", "No matching sales", `No valid-price sale priced ${rangeTxt} has both a list date and a contract date, so there is no days-on-market result.`);
      emptyState("q8-chart", `No sales with days on market in ${rangeTxt}. Widen the range or press Reset.`);
      $("q8-legend").innerHTML = "";
    } else {
      answer("q8", `${esc(andList(best.map(d => d.c.label)))} · ${fmtD(best[0].median)} days`,
        `${best.length > 1 ? `<b>${best.length}-way tie</b> for the shortest median` : "Shortest median"} days on market for valid-price sales priced ${rangeTxt}: ` +
        best.map(d => `<b>${esc(d.c.label)}</b> (${fmtD(d.median)} days, ${plural(d.n, "sale")})`).join(", ") +
        `. Based on ${plural(total, "sale")} with both a list date and a contract date in ${ok.length} of ${CITIES.length} cities.`);
      legend("q8-legend", [{ name: "Shortest median", v: "--accent-ink" }, { name: "Box = middle half · line = median · whiskers = 1.5 × IQR · dots = outliers", v: "--border" }]);
      const xMax = Math.max(1, d3.scaleLinear().domain([0, d3.max(ok, d => d.hi) * 1.15]).nice().domain()[1]);
      boxPlot($("q8-chart"), ok.map(d => ({ ...d, label: d.c.label, cls: d.rank === 1 ? "hl-short" : "",
        tip: `<b>${esc(d.c.label)}</b><br>Median ${fmtD(d.median)} days · mean ${d.mean.toFixed(1)}<br>Middle half ${fmtD(d.q1)}–${fmtD(d.q3)} days<br>Whiskers ${d.lo}–${d.hi} · max ${fmtN(d.max)}<br>${plural(d.n, "sale")} · ${plural(d.outliers.length, "outlier")}` })),
        xMax, `Box plot: days on market by city for valid-price sales priced ${rangeTxt}, shortest median first`, 150);
      const beyond = d3.sum(ok, d => d.outliers.filter(v => v > xMax).length);
      IA.q8Axis = { xMax, beyond };
      $("q8-note").textContent = `Days on market = contract date − list date, only for sales with both dates. Quartiles use linear interpolation; whiskers reach the furthest sale within 1.5 × IQR of the box, and sales beyond them are drawn as outlier dots. ` +
        `The axis runs from 0 to ${fmtN(xMax)} days, so ${plural(beyond, "outlier")} beyond it ${beyond === 1 ? "is" : "are"} not drawn; ${beyond === 1 ? "it stays" : "they stay"} in every calculation and the table lists each city's maximum. ` +
        `"No dates" counts sales in the range missing a list or contract date: left out, never counted as 0 days.`;
    }
    if (!ok.length) $("q8-note").textContent = `"No dates" counts sales in the range missing a list or contract date: left out, never counted as 0 days.`;
    table("q8-table", `Days on market by city, valid-price sales priced ${rangeTxt} (shortest median first)`,
      [{ h: "Rank" }, { h: "City" }, { h: "Sales (n)", r: 1 }, { h: "Median days", r: 1 }, { h: "Q1", r: 1 }, { h: "Q3", r: 1 }, { h: "Max", r: 1 }, { h: "No dates", r: 1 }],
      rows.map(d => ({ hl: d.rank === 1, cls: d.n ? "" : "muted", cells: [d.rank ?? "–", esc(d.c.label), fmtN(d.n), fmtD(d.median), d.n ? fmtD(d.q1) : "–", d.n ? fmtD(d.q3) : "–", d.n ? fmtN(d.max) : "–", fmtN(d.noDates)] })));
  }

  // ---------- Q9: city + year → sales per month (all prices) ----------
  const MON3 = MONTHS.map(m => m.slice(0, 3));
  function computeQ9(city, year) {
    const counts = Array(12).fill(0);
    ROWS.forEach(r => { if (r.date && r.city === city && r.year === year) counts[r.month - 1]++; });
    const minM = RANGE.min.slice(0, 7), maxM = RANGE.max.slice(0, 7);
    const lastDay = ym => new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate();
    const months = counts.map((n, i) => {
      const ym = `${year}-${String(i + 1).padStart(2, "0")}`;
      return { m: i + 1, n, covered: ym >= minM && ym <= maxM,
        partial: (ym === minM && +RANGE.min.slice(8) > 1) || (ym === maxM && +RANGE.max.slice(8) < lastDay(maxM)) };
    });
    const total = d3.sum(counts), max = d3.max(counts);
    return { months, total, max, busiest: total ? months.filter(d => d.n === max).map(d => d.m) : [] };
  }
  function renderQ9() {
    const city = +$("q9-city").value, year = +$("q9-year").value, label = CITIES[city].label;
    const { months, total, max, busiest } = computeQ9(city, year);
    const covered = months.filter(d => d.covered), partialYear = covered.length < 12;
    window.officialResults.q9 = { city: label, year, counts: months.map(d => d.n), total, busiest, covered: months.map(d => d.covered) };
    $("q9-ct").textContent = `Sales per month, ${label}, ${year} (all sale prices)`;
    const coverTxt = partialYear ? ` The data covers only ${MONTHS[covered[0].m - 1]}–${MONTHS[covered[covered.length - 1].m - 1]} of ${year}.` : "";
    if (!total) {
      answer("q9", "No sales recorded", `There are no sales with a sale date in <b>${esc(label)}</b> in ${year}.${coverTxt}`);
      emptyState("q9-chart", `No sales with a sale date in ${esc(label)} in ${year}.`);
      $("q9-legend").innerHTML = "";
    } else {
      const names = busiest.map(m => MONTHS[m - 1]);
      answer("q9", `${esc(andList(names))} · ${plural(max, "sale")}`,
        `${busiest.length > 1 ? `<b>${busiest.length}-way tie</b> for the busiest month` : "Busiest month"} in <b>${esc(label)}</b> in ${year}: <b>${esc(andList(names))}</b>, with ${plural(max, "sale")}${busiest.length > 1 ? " each" : ""}. ` +
        `${plural(total, "sale")} in ${year} in all, counting every sale with a sale date at any price.${coverTxt}`);
      legend("q9-legend", [{ name: "Sales in the month", v: "--series-1" }, { name: "Busiest month", v: "--accent-ink" }, { name: "Outside data coverage (shaded)", v: "--surface-2" }]);
      monthLine($("q9-chart"), months.map(d => ({ label: MON3[d.m - 1], value: d.n, covered: d.covered, partial: d.partial, hl: busiest.includes(d.m),
        tip: `<b>${MONTHS[d.m - 1]} ${year}</b><br>` + (d.covered ? `${plural(d.n, "sale")}${d.partial ? "<br>Partial month: the data starts or ends during it" : ""}` : "Outside the data's coverage (no data, not zero sales)") })),
        `Line chart: sales per month in ${label} in ${year}, January to December, y-axis from zero`);
    }
    $("q9-note").textContent = `Every sale with a sale date is counted, with no price restriction. The data runs from ${longDate(RANGE.min)} to ${longDate(RANGE.max)}, so ${RANGE.min.slice(0, 4)} and ${RANGE.max.slice(0, 4)} are partial years: months outside that window are shaded and marked "outside coverage" (no data, not zero sales), and the first and last months are only partly covered. A covered month with no sales shows 0.`;
    table("q9-table", `Sales per month, ${label}, ${year}`, [{ h: "Month" }, { h: "Sales", r: 1 }, { h: "Status" }],
      months.map(d => ({ hl: busiest.includes(d.m), cls: d.covered ? "" : "muted",
        cells: [MONTHS[d.m - 1], d.covered ? fmtN(d.n) : "–", !d.covered ? "Outside data coverage" : busiest.includes(d.m) ? "Busiest" + (d.partial ? " (partial month)" : "") : d.partial ? "Partial month" : ""] })));
  }
  // Monthly line, zero-based y. pts: {label, value, covered, partial, hl, tip}
  function monthLine(el, pts, aria) {
    const W = widthOf(el), H = 280, m = { t: 24, r: 12, b: 34, l: 44 };
    const x = d3.scalePoint().domain(pts.map(d => d.label)).range([m.l + 14, W - m.r - 14]), step = x.step();
    const y = d3.scaleLinear().domain([0, Math.max(1, d3.max(pts.filter(d => d.covered), d => d.value) || 0)]).nice().range([H - m.b, m.t]);
    const svg = newSvg(el, W, H, aria);
    // Shade runs of months outside the data's coverage.
    let run = null; const runs = [];
    pts.forEach((d, i) => { if (!d.covered) { if (run) run[1] = i; else runs.push(run = [i, i]); } else run = null; });
    runs.forEach(([a, b]) => {
      const x0 = Math.max(m.l, x(pts[a].label) - step / 2), x1 = Math.min(W - m.r, x(pts[b].label) + step / 2);
      svg.append("rect").attr("class", "cover-band").attr("x", x0).attr("width", x1 - x0).attr("y", m.t).attr("height", H - m.t - m.b);
      svg.append("text").attr("class", "cover-label").attr("x", (x0 + x1) / 2).attr("y", m.t + 12).attr("text-anchor", "middle").text(x1 - x0 > 90 ? "Outside data coverage" : "No data");
    });
    const ticks = y.ticks(5).filter(Number.isInteger);
    svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickValues(ticks).tickFormat(d3.format(",d")).tickSizeOuter(0))
      .call(g => g.select(".domain").remove()).call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("x2", W - m.l - m.r));
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).tickSizeOuter(0));
    svg.append("path").attr("class", "line").attr("d", d3.line().defined(d => d.covered).x(d => x(d.label)).y(d => y(d.value))(pts));
    svg.selectAll("circle.dot").data(pts).join("circle")
      .attr("class", d => "dot" + (!d.covered ? " out" : d.partial ? " partial" : "") + (d.hl ? " busy" : ""))
      .attr("r", d => d.hl ? 6.5 : 4.5).attr("cx", d => x(d.label)).attr("cy", d => y(d.covered ? d.value : 0));
    if (step > 26) svg.selectAll("text.pt").data(pts.filter(d => d.covered)).join("text").attr("class", d => "bar-label" + (d.hl ? " cat-label hl" : ""))
      .attr("text-anchor", "middle").attr("x", d => x(d.label)).attr("y", d => y(d.value) - 10).text(d => fmtN(d.value));
    attachTip(svg.selectAll("rect.hit").data(pts).join("rect").attr("class", "hit").attr("x", d => x(d.label) - step / 2).attr("width", step)
      .attr("y", m.t).attr("height", H - m.t - m.b), d => d.tip);
  }

  // ---------- Q10: campus + budget + minimum bedrooms → distance to campus ----------
  const BIN_MI = 0.5;
  function computeQ10(uni, budget, minBeds) {
    const base = VALID.filter(r => r.uni === uni);
    const rows = base.filter(r => r.price <= budget && r.beds != null && r.beds >= minBeds);
    const dist = rows.filter(r => r.miles != null).map(r => r.miles);
    // Fixed 0.5-mile bins [a, a + 0.5) from 0 to the campus area's furthest valid-price sale, so the axis stays put.
    const nb = Math.floor(d3.max(base, r => r.miles) / BIN_MI) + 1;
    const bins = d3.range(nb).map(i => ({ x0: i * BIN_MI, x1: (i + 1) * BIN_MI, n: 0 }));
    dist.forEach(v => { bins[Math.floor(v / BIN_MI)].n++; });
    return { base, rows, dist, median: median(dist), bins };
  }
  function renderQ10(syncSlider = true, fromInput = true, redrawMap = true) {
    const uni = +$("q10-uni").value, budget = readNum("q10-budget"), minBeds = +$("q10-beds").value, msg = $("q10-msg"), u = UNIS[uni];
    IA.set10(minBeds);
    if (syncSlider && fromInput && isFinite(budget)) $("q10-budget-r").value = priceToPos(budget);
    $("q10-budget-r").setAttribute("aria-valuetext", isFinite(budget) ? fmtC(budget) : "not set");
    $("q10-budget-r").parentNode.style.setProperty("--b", (+$("q10-budget-r").value / 10) + "%");
    const bedsTxt = `at least ${plural(minBeds, "bedroom")}`;
    if (!isFinite(budget)) {
      msg.textContent = "Enter a budget as a number, for example 400000."; msg.classList.add("error");
      suspend("q10", "Results are hidden until the budget is a number.", ["q10-hist", "q10-kpis"]);
      emptyState("q10-hist", "Results are hidden until the budget is a number.");
      IA.q10 = { u, base: VALID.filter(r => r.uni === uni), rows: [], error: true };
      window.officialResults.q10 = { university: u.name, budget: null, min_beds: minBeds, error: msg.textContent };
      if (redrawMap) renderLocalMap();
      return;
    }
    msg.classList.remove("error");
    msg.textContent = budget > PRICE_MAX ? `Valid sale prices end at ${fmt$(PRICE_MAX)}, so a budget of ${fmtC(budget)} includes every valid-price sale in this campus area.`
      : budget < PRICE_MIN ? `No valid sale price is below ${fmt$(PRICE_MIN)}, so no sale fits a budget of ${fmtC(budget)}.` : "";
    const r = computeQ10(uni, budget, minBeds), n = r.rows.length, nd = r.dist.length, missing = n - nd;
    IA.q10 = { u, base: r.base, rows: r.rows };
    const binSum = d3.sum(r.bins, b => b.n);
    if (binSum !== nd) console.error("Q10 bin counts do not add up", binSum, nd);
    window.officialResults.q10 = { university: u.name, budget, min_beds: minBeds, n, n_distance: nd, median_miles: r.median,
      bins: r.bins.map(b => ({ x0: b.x0, x1: b.x1, n: b.n })), bin_total: binSum };
    const crit = `${esc(u.name)} area, valid-price sales priced at or below ${fmtC(budget)} with ${bedsTxt}`;
    if (!n) answer("q10", "No qualifying sales", `No sale in the ${crit}. The median distance is unavailable (not 0). Raise the budget or lower the bedroom minimum.`);
    else answer("q10", `${fmtMi(r.median)} · ${plural(n, "sale")}`,
      `In the ${crit}: <b>${plural(n, "sale")}</b> qualify, and their median distance to campus is <b>${fmtMi(r.median)}</b>` +
      (missing ? ` (from the ${fmtN(nd)} with a recorded distance; ${fmtN(missing)} have none).` : ` (all ${fmtN(nd)} have a recorded distance).`) +
      ` That is ${fmtPct(n / r.base.length)} of the area's ${fmtN(r.base.length)} valid-price sales.`);
    $("q10-kpis").innerHTML = [
      ["Median distance to campus", fmtMi(r.median), "from miles_to_campus"],
      ["Qualifying sales", fmtN(n), `of ${fmtN(r.base.length)} valid-price sales in the area`],
      ["With a recorded distance", fmtN(nd), missing ? `${fmtN(missing)} missing, left out of the median` : "none missing"]
    ].map(([l, v, f]) => `<div class="kpi"><div class="label">${l}</div><div class="value">${v}</div><div class="foot">${f}</div></div>`).join("");
    if (!nd) emptyState("q10-hist", n ? "None of the qualifying sales has a recorded distance." : "No sales match these inputs, so there is no distance distribution to show.");
    else milesHist($("q10-hist"), r.bins, r.median, `Histogram: distance to campus of the ${fmtN(nd)} qualifying sales, 0.5-mile bins, with the median marked`);
    $("q10-note").textContent = `Bins are half-open: [a, a + 0.5) miles, from 0 to the furthest valid-price sale in this campus area, so they include each distance exactly once; the bin counts add up to ${fmtN(binSum)}, the number of qualifying sales with a distance. Budget and bedroom thresholds are inclusive. Distances are the dataset's miles_to_campus values; the map is for orientation only.`;
    table("q10-table", `Qualifying sales per 0.5-mile distance bin (${u.name})`, [{ h: "Distance to campus" }, { h: "Sales", r: 1 }, { h: "Share", r: 1 }],
      r.bins.map(b => ({ cls: b.n ? "" : "muted", hl: r.median != null && r.median >= b.x0 && r.median < b.x1,
        cells: [`${b.x0.toFixed(1)} to under ${b.x1.toFixed(1)} mi`, fmtN(b.n), nd ? fmtPct(b.n / nd) : "–"] }))
        .concat([{ cls: "total", cells: ["Total with a distance", fmtN(binSum), nd ? "100.0%" : "–"] }]));
    if (redrawMap) renderLocalMap();
  }
  // Histogram of miles with a labelled median line. bins: {x0, x1, n}
  function milesHist(el, bins, med, aria) {
    const W = widthOf(el), H = 270, m = { t: 24, r: 12, b: 38, l: 46 };
    const x = d3.scaleLinear().domain([0, bins[bins.length - 1].x1]).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, d3.max(bins, d => d.n) || 1]).nice().range([H - m.b, m.t]);
    const svg = newSvg(el, W, H, aria);
    svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickValues(y.ticks(5).filter(Number.isInteger)).tickFormat(d3.format(",d")).tickSizeOuter(0))
      .call(g => g.select(".domain").remove()).call(g => g.selectAll(".tick line").clone().attr("class", "gridline").attr("x2", W - m.l - m.r));
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(Math.max(3, Math.floor(W / 70))).tickFormat(v => v + " mi").tickSizeOuter(0));
    svg.append("text").attr("class", "ref-label").attr("x", W - m.r).attr("y", H - 3).attr("text-anchor", "end").text("Miles to campus (miles_to_campus)");
    const g = svg.selectAll("g.bin").data(bins).join("g");
    g.append("rect").attr("class", "bar").attr("x", d => x(d.x0) + 0.5).attr("width", d => Math.max(1, x(d.x1) - x(d.x0) - 1))
      .attr("y", d => y(d.n)).attr("height", d => y(0) - y(d.n)).attr("rx", 1.5);
    attachTip(g.append("rect").attr("class", "hit").attr("x", d => x(d.x0)).attr("width", d => x(d.x1) - x(d.x0)).attr("y", m.t).attr("height", H - m.t - m.b),
      d => `<b>${d.x0.toFixed(1)} to under ${d.x1.toFixed(1)} mi</b><br>${plural(d.n, "sale")}`);
    if (med != null) {
      svg.append("line").attr("class", "ref-line").attr("x1", x(med)).attr("x2", x(med)).attr("y1", m.t - 6).attr("y2", H - m.b);
      const right = x(med) > W * 0.7;
      svg.append("text").attr("class", "ref-label").attr("x", x(med) + (right ? -4 : 4)).attr("y", m.t - 9).attr("text-anchor", right ? "end" : "start").text("Median " + fmtMi(med));
    }
  }

  // Local map for Q10: state and county outlines (stored in vendor/, U.S. Census Bureau data via us-atlas),
  // muted dots for the campus area's other valid-price sales, accent dots for qualifying sales.
  // Campus landmark markers are deliberately not drawn yet. To add them later, put verified coordinates here,
  // e.g. { "University of Georgia": [{ name, lon, lat, source }] }; never estimated placeholders.
  const CAMPUS_LANDMARKS = {};
  const LM_W = 640, LM_H = 440;
  let LM = null, COUNTIES = null, countiesState = "idle";
  function loadCounties() {
    if (countiesState !== "idle") return;
    countiesState = "loading";
    fetch("vendor/us-counties-10m.json").then(r => { if (!r.ok) throw new Error("counties " + r.status); return r.json(); })
      .then(us => {
        // Only borders between two counties of the same state; state borders are drawn separately.
        COUNTIES = topojson.mesh(us, us.objects.counties, (a, b) => a !== b && Math.floor(a.id / 1000) === Math.floor(b.id / 1000));
        countiesState = "ready"; renderLocalMap(true);
      })
      .catch(err => { countiesState = "failed"; console.error(err); renderLocalMap(true); });
  }
  function initLocalMap() {
    const svg = d3.select("#q10-map").attr("viewBox", `0 0 ${LM_W} ${LM_H}`);
    const g = svg.append("g");
    LM = { svg, g, k: 1, land: g.append("path").attr("class", "lm-land"), county: g.append("path").attr("class", "lm-county"),
      state: g.append("path").attr("class", "lm-state"), ctx: g.append("g"), hit: g.append("g"), marks: g.append("g"),
      scale: svg.append("g").attr("class", "lm-scale"),
      landGeo: topojson.feature(US_TOPO, US_TOPO.objects.nation), stateGeo: topojson.mesh(US_TOPO, US_TOPO.objects.states) };
    LM.zoom = d3.zoom().scaleExtent([1, 20]).translateExtent([[0, 0], [LM_W, LM_H]]).extent([[0, 0], [LM_W, LM_H]])
      .filter(e => (e.type !== "wheel" || e.ctrlKey || e.metaKey) && !e.button)
      .on("zoom", e => { LM.k = e.transform.k; g.attr("transform", e.transform); sizeDots(); drawScale(); });
    svg.call(LM.zoom).on("dblclick.zoom", null);
  }
  function sizeDots() {
    LM.ctx.selectAll("circle").attr("r", 1.6 / Math.sqrt(LM.k));
    LM.hit.selectAll("circle").attr("r", 2.8 / Math.sqrt(LM.k));
  }
  function drawScale() {
    const p = LM.proj, cx = LM_W / 2, cy = LM_H / 2;
    const miPerPx = d3.geoDistance(p.invert([cx - 50, cy]), p.invert([cx + 50, cy])) * 3958.8 / 100 / LM.k;
    const want = 110 * miPerPx, nice = [0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100].filter(v => v <= want).pop() || 0.1, len = nice / miPerPx;
    const x0 = 14, y0 = LM_H - 16;
    LM.scale.html("");
    LM.scale.append("line").attr("x1", x0).attr("x2", x0 + len).attr("y1", y0).attr("y2", y0);
    [x0, x0 + len].forEach(x => LM.scale.append("line").attr("x1", x).attr("x2", x).attr("y1", y0 - 5).attr("y2", y0 + 1));
    LM.scale.append("text").attr("x", x0 + len + 6).attr("y", y0 + 4).text(`${nice} mi`);
  }
  function renderLocalMap(keepZoom) {
    const st = IA.q10;
    if (!st || !US_TOPO) return;
    if (!LM) initLocalMap();
    const fitRows = st.rows.length ? st.rows : st.base;
    // Fit to the bounding box of the qualifying sales (at least ~0.03° wide so a single sale is not an infinite zoom).
    const lon = d3.extent(fitRows, r => r.lon), lat = d3.extent(fitRows, r => r.lat), padLon = Math.max(0, 0.03 - (lon[1] - lon[0])) / 2, padLat = Math.max(0, 0.03 - (lat[1] - lat[0])) / 2;
    const box = { type: "MultiPoint", coordinates: [[lon[0] - padLon, lat[0] - padLat], [lon[1] + padLon, lat[1] + padLat]] };
    LM.proj = d3.geoMercator().fitExtent([[24, 24], [LM_W - 24, LM_H - 24]], box).clipExtent([[-10, -10], [LM_W + 10, LM_H + 10]]);
    const path = d3.geoPath(LM.proj);
    LM.land.attr("d", path(LM.landGeo));
    LM.county.attr("d", COUNTIES ? path(COUNTIES) : null);
    LM.state.attr("d", path(LM.stateGeo));
    const hitIds = new Set(st.rows.map(r => r.id)), xy = r => LM.proj([r.lon, r.lat]);
    LM.ctx.selectAll("circle").data(st.base.filter(r => !hitIds.has(r.id)), r => r.id).join("circle").attr("class", "lm-ctx")
      .attr("cx", r => xy(r)[0]).attr("cy", r => xy(r)[1]);
    LM.hit.selectAll("circle").data(st.rows, r => r.id).join("circle").attr("class", "lm-hit")
      .attr("cx", r => xy(r)[0]).attr("cy", r => xy(r)[1])
      .on("mousemove", (e, r) => showTip(e, `<b>${fmt$(r.price)}</b> · ${plural(r.beds, "bed")}<br>${fmtMi(r.miles)} to campus · ${esc(CITIES[r.city].label)}<br>Sold ${r.date || "—"}`))
      .on("mouseleave", hideTip);
    LM.marks.selectAll("*").remove(); // CAMPUS_LANDMARKS[st.u.name] would be drawn here once verified coordinates exist.
    sizeDots();
    $("q10-map").setAttribute("data-qualifying", st.rows.length);
    const empty = $("q10-map-empty");
    empty.hidden = !!st.rows.length;
    empty.textContent = st.error ? "Enter a valid budget to see the qualifying sales." : `No sales match these inputs. Grey dots show all ${fmtN(st.base.length)} valid-price sales in the ${st.u.name} area for context.`;
    $("q10-map-legend").innerHTML = `<span><i class="dt" style="background:var(--accent-ink)"></i>Qualifying sale</span><span><i class="dt" style="background:var(--muted);opacity:.5"></i>Other valid-price sale in the area</span>` +
      `<span><i class="ln"></i>State line</span>` + (COUNTIES ? `<span><i class="ln dash"></i>County line</span>` : "");
    $("q10-map-note").textContent = (countiesState === "failed" ? "County outlines could not be loaded; state outlines are shown. " : countiesState !== "ready" ? "Loading county outlines… " : "") +
      "Boundaries: U.S. Census Bureau via us-atlas (ISC licence). Dots use each sale's recorded latitude and longitude. Drag to pan; Ctrl/⌘ + scroll or pinch to zoom.";
    if (!keepZoom || LM.k === 1) { LM.svg.interrupt().call(LM.zoom.transform, d3.zoomIdentity); }
    drawScale();
  }

  // ---------- Notes ----------
  function renderNotes() {
    const noDate = VALID.filter(r => !r.date).length, noArea = VALID.filter(r => !(r.area > 0)).length;
    $("notes-rule").innerHTML = [
      `Figures use the <b>${fmtN(VALID.length)}</b> of ${fmtN(ROWS.length)} sales priced from ${fmt$(PRICE_MIN)} to ${fmt$(PRICE_MAX)}, inclusive, unless a question says it uses all rows.`,
      `Left out: ${fmtN(RANGE.excludedLow)} sales under ${fmt$(PRICE_MIN)} (down to $0) and ${fmtN(RANGE.excludedHigh)} over ${fmt$(PRICE_MAX)} (up to ${fmt$(d3.max(ROWS, r => r.price))}). The data description flags both as implausible; they would distort means.`,
      `Price per sq ft and living-area filters skip ${fmtN(noArea)} sales with a blank or 0 sq ft living area.`,
      `${fmtN(noDate)} sale${noDate === 1 ? " has" : "s have"} no sale date and ${noDate === 1 ? "is" : "are"} left out of the time questions.`,
      `<b>Official Q1–Q3:</b> always the full dataset, every city, no minimum number of sales; ties share a rank and are all reported. Q2 and the "all rows" side of Q3 use every sale with no price restriction.`,
      `<b>Official Q7–Q10:</b> answer your own inputs (each has its own reset and never changes Q1–Q6). Thresholds are inclusive, no minimum number of sales is applied, ties are all reported, and Q9 counts every sale with a sale date at any price.`,
      `<b>Exploratory E1–E9 only:</b> groups with fewer than ${MIN_GROUP} sales are shown faded and never picked as an answer. This rule does not apply to Q1–Q10.`
    ].map(s => `<li>${s}</li>`).join("");
    $("notes-dates").textContent = `${longDate(RANGE.min)} and ${longDate(RANGE.max)}`;
  }
})();
