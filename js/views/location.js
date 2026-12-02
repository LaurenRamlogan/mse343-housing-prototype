/* Location and range: the link above the listings and the "Change location" popup.
   The popup shows a simple drawn map, so it works without internet.
   Positions are in km on a flat map with the University of Waterloo at (0, 0), x east and y north.
   Places, radius steps and listing positions live in data.js. */
const radKm = (ri) => (ri >= ANY_R ? "Any distance" : RADII[ri] + " km");
const radLab = (ri) => (ri >= ANY_R ? "Any distance" : "Within " + RADII[ri] + " km");
const posOf = (x) => POS[x.id] || CITY_POS[x.city] || [x.dist, 0];
const distKm = (x, loc = S.loc) => {
  const [a, b] = posOf(x);
  return Math.hypot(a - loc.p[0], b - loc.p[1]);
};
// Closest radius step to a dragged distance, compared on a log scale.
const nearestRadius = (km) =>
  RADII.reduce((best, r, i) => (Math.abs(Math.log(km / r)) < Math.abs(Math.log(km / RADII[best])) ? i : best), 0);
// Listings that can show in results (Marketplace, plus any groups you've added).
const locPool = () => all().filter((x) => x.group === "Marketplace" || S.groups.includes(x.group));

// Link on the right of the line above the listings, e.g. "Waterloo · 40 km".
const locPill = () =>
  `<button class="loclink" data-a="locopen" aria-haspopup="dialog" aria-label="Location: ${esc(S.loc.name)}, ${radLab(S.ri).toLowerCase()}. Change location">${ic("pinf", 18)}${esc(S.loc.name.split(",")[0])} · ${radKm(S.ri)}</button>`;

/* ---------- Drawn map ---------- */
// The circle is always MR px wide at rest, so the map zooms to fit the radius.
const MW = 400,
  MH = 250,
  MR = 80;
const kmScale = (ri) => MR / (ri >= ANY_R ? 70 : RADII[ri]); // px per km; "any" shows the region out to Toronto
const MAP = {
  lake: [[52, -27], [60, -20], [75, -8], [90, 5], [100, 14], [107, 19], [120, 24], [220, 36], [220, -140], [52, -140]],
  river: [[8, 14], [6, 5], [7, -2], [10, -8], [17, -12], [20, -20], [25, -35], [30, -60]],
  roads: [
    [[-80, -13], [0, -10], [15, -9], [30, -3], [55, 6], [80, 14], [95, 23], [180, 36]],
    [[-12, -6], [0, -4.5], [6, -3.5], [12, -4], [24, 8], [34, 16]],
    [[2, 10], [2.5, 0], [3.2, -3], [4, -6]],
  ],
  // [label, position, urban radius km, shown from this px-per-km, shown up to this px-per-km]
  towns: [
    ["Waterloo", [0.5, 3], 3, 2, 99],
    ["Kitchener", [4.8, -5.2], 4, 2, 99],
    ["Kitchener-Waterloo", [3, -2], 0, 0, 2],
    ["Cambridge", [18.6, -12.3], 4, 1.5, 99],
    ["Guelph", [24, 8], 4, 1.5, 99],
    ["Mississauga", [72.7, 13], 8, 1.5, 99],
    ["Toronto", [94, 24], 12, 0, 99],
    ["Hamilton", [56, -30], 6, 0, 99],
  ],
};
// view is the map's centre. It is the pin's location, except while the pin is being dragged.
function locMap(m, scale = kmScale(m.ri), rKm = m.ri >= ANY_R ? 0 : RADII[m.ri], view = m.p) {
  const [ox, oy] = view,
    cx = MW / 2,
    cy = MH / 2;
  const P = ([x, y]) => [cx + (x - ox) * scale, cy - (y - oy) * scale];
  const pts = (l) => l.map((q) => P(q).map((v) => v.toFixed(1)).join(",")).join(" ");
  const on = ([a, b], pad = 0) => a > -pad && a < MW + pad && b > -pad && b < MH + pad;
  const lab = (t, [a, b], size = 12, w = 700) =>
    `<text x="${a.toFixed(1)}" y="${b.toFixed(1)}" font-size="${size}" font-weight="${w}" text-anchor="middle" fill="#3a3b3c" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(t)}</text>`;
  const towns = MAP.towns.filter((t) => scale >= t[3] && scale < t[4]);
  const dots = locPool()
    .map((x) => {
      const q = P(posOf(x)),
        inside = !rKm || distKm(x, m) <= rKm;
      return on(q, 6)
        ? `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.5" fill="${inside ? "#0866ff" : "#9aa0a6"}" stroke="#fff" stroke-width="1.5"/>`
        : "";
    })
    .join("");
  const r = rKm * scale;
  // Scale bar: the longest round distance that fits in about 80 px.
  const bar = [0.5, 1, 2, 5, 10, 20, 50, 100, 200].filter((k) => k * scale <= 80).pop() || 0.5;
  const uw = P([0, 0]),
    [px, py] = P(m.p).map((v) => +v.toFixed(1)); // the pin
  return `<svg viewBox="0 0 ${MW} ${MH}" role="img" aria-label="Map centred on ${esc(m.name)}, ${radLab(m.ri).toLowerCase()}">
 <defs><pattern id="lgrid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M0 17H34M17 0V34" stroke="#fff" stroke-width="2"/></pattern></defs>
 <rect width="${MW}" height="${MH}" fill="#eef0e6"/><rect width="${MW}" height="${MH}" fill="url(#lgrid)"/>
 ${MAP.towns.filter((t) => t[2]).map((t) => { const q = P(t[1]); return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(t[2] * scale).toFixed(1)}" fill="#e2ddd2"/>`; }).join("")}
 <polygon points="${pts(MAP.lake)}" fill="#a9cdf0"/>
 <polyline points="${pts(MAP.river)}" fill="none" stroke="#a9cdf0" stroke-width="5" stroke-linejoin="round"/>
 ${MAP.roads.map((l) => `<polyline points="${pts(l)}" fill="none" stroke="#f3c26b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`).join("")}
 ${dots}
 ${r ? `<circle cx="${px}" cy="${py}" r="${r.toFixed(1)}" fill="rgba(8,102,255,.14)" stroke="#0866ff" stroke-width="2"/>` : ""}
 <g class="locpin" transform="translate(${px},${py})"><title>Drag to move your location</title><circle cy="-14" r="18" fill="transparent"/><path d="M0 0c-6-8-10-12-10-17a10 10 0 0120 0c0 5-4 9-10 17z" fill="#0866ff" stroke="#fff" stroke-width="2"/><circle cy="-17" r="3.5" fill="#fff"/></g>
 ${towns.map((t) => { const q = P(t[1]); return on(q, 40) ? lab(t[0], q) : ""; }).join("")}
 ${scale >= 14 && m.name !== "University of Waterloo" && on(uw) ? `<rect x="${(uw[0] - 4).toFixed(1)}" y="${(uw[1] - 4).toFixed(1)}" width="8" height="8" rx="2" fill="#6a4c93"/>${lab("University of Waterloo", [uw[0], uw[1] + 18], 11, 600)}` : ""}
 ${r ? `<g class="lochandle" transform="translate(${(px + r).toFixed(1)},${py})"><circle r="20" fill="transparent"/><circle r="11" fill="#fff" stroke="#0866ff" stroke-width="2.5"/><path d="M-5 0h10M-5 0l2.5-2.5M-5 0l2.5 2.5M5 0l-2.5-2.5M5 0l-2.5 2.5" stroke="#0866ff" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>` : ""}
 <g transform="translate(12,${MH - 14})"><rect x="-4" y="-16" width="${(bar * scale + 8).toFixed(1)}" height="24" rx="4" fill="rgba(255,255,255,.85)"/><path d="M0 0h${(bar * scale).toFixed(1)}" stroke="#3a3b3c" stroke-width="2"/><path d="M0 -4v4M${(bar * scale).toFixed(1)} -4v4" stroke="#3a3b3c" stroke-width="2"/><text y="-5" font-size="10" fill="#3a3b3c">${bar} km</text></g>
</svg>`;
}

// Turns a real latitude/longitude (from "Use my current location") into km on the map above.
// Accurate enough around Waterloo-Toronto.
const LAT0 = 43.4723,
  LNG0 = -80.5449,
  KM_LAT = 111.32,
  KM_LNG = 80.77;
const fromLL = (lat, lng) => [(lng - LNG0) * KM_LNG, (lat - LAT0) * KM_LAT];

/* ---------- Popup ---------- */
function locInfo(m) {
  const n = results({ p: m.p }, m.ri).length,
    t = n + (n === 1 ? " listing" : " listings"),
    where = esc(m.name.startsWith("Near ") ? "your pin, near " + m.name.slice(5) : m.name);
  return m.ri >= ANY_R ? `${t} at any distance from ${where}` : `<b>${t}</b> within ${RADII[m.ri]} km of ${where}`;
}
function locSug(m) {
  if (!m.typing) return "";
  const q = m.q.trim().toLowerCase(),
    sug = PLACES.filter((p) => !q || p.name.toLowerCase().includes(q));
  return `<div class="locsug" id="locsug" role="listbox">${sug.length ? sug.map((p) => `<button class="ri" role="option" data-a="locpick" data-n="${esc(p.name)}">${ic("pin", 18)}${esc(p.name)}</button>`).join("") : `<p class="meta" style="margin:6px 8px">No matching places in this prototype. Try Waterloo, Kitchener, Cambridge, Guelph or Toronto.</p>`}</div>`;
}
// Nothing changes on the page until Apply.
function locModal(m) {
  return `<div class="lochd"><h3>Change location</h3></div><div class="locbody">
 <p class="meta" style="margin:0">Search by town, city or campus, or drag the pin. Drag the edge of the circle to change the radius.</p>
 <div class="locfield">${ic("pinf", 22)}<div><label for="locq">Location</label><input id="locq" data-a="locq" value="${esc(m.q)}" autocomplete="off" role="combobox" aria-expanded="${!!m.typing}" aria-controls="locsug"></div></div>
 <div id="locsugbox">${locSug(m)}</div>
 <div class="locfield"><div><label for="locr">Radius</label><select id="locr" data-a="locr">${RADII.map((r, i) => `<option value="${i}" ${m.ri === i ? "selected" : ""}>${r} kilometres</option>`).join("")}<option value="${ANY_R}" ${m.ri >= ANY_R ? "selected" : ""}>Any distance</option></select></div>${ic("chev", 20)}</div>
 <div class="locwrap"><div class="locmap" id="locmapbox">${locMap(m)}</div><button class="locme" data-a="locme" aria-label="Use my current location" title="Use my current location">${ic("navi", 18)}</button></div>
 <p class="meta" id="locinfo" aria-live="polite" style="margin:8px 0 0">${locInfo(m)}</p></div>
 <div class="mfoot locft"><button class="btn bp" data-a="locapply">Apply</button></div>`;
}
// Update the radius menu and count without redrawing the popup.
function locText(m) {
  const s = document.getElementById("locr"),
    i = document.getElementById("locinfo");
  if (s) s.value = m.ri;
  if (i) i.innerHTML = locInfo(m);
}
// Redraw the map for the popup's current location and radius.
function locRefresh(m, scale, rKm, view) {
  locText(m);
  const box = document.getElementById("locmapbox");
  if (!box) return;
  box.innerHTML = locMap(m, scale, rKm, view);
}
// Name for a dragged pin: the place itself when it's right on one, otherwise "Near <closest place>".
function placeNear(p) {
  const d = (q) => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]);
  const best = PLACES.reduce((a, b) => (d(b) < d(a) ? b : a));
  return d(best) < 0.3 ? best.name : "Near " + best.name.split(",")[0];
}
// Move the popup to a new centre (a picked place or your current location).
function locSetPlace(m, name, p) {
  Object.assign(m, { name, p, q: name, typing: false });
  document.getElementById("locq").value = name;
  document.getElementById("locsugbox").innerHTML = "";
  locRefresh(m);
}

// Dragging on the drawn map: the circle's edge changes the radius, the pin moves your location.
// The map stays still while dragging, then zooms and re-centres on release.
let locDrag = null;
document.getElementById("layer").addEventListener("pointerdown", (e) => {
  const pin = e.target.closest(".locpin");
  if ((!pin && !e.target.closest(".lochandle")) || !S.modal || S.modal.k !== "loc") return;
  e.preventDefault();
  const m = S.modal;
  locDrag = { scale: kmScale(m.ri), id: e.pointerId };
  if (pin) {
    Object.assign(locDrag, { pin: true, view: m.p.slice(), x: e.clientX, y: e.clientY });
    m.typing = false;
    document.getElementById("locsugbox").innerHTML = "";
  }
  document.getElementById("locmapbox").setPointerCapture(e.pointerId);
});
document.getElementById("layer").addEventListener("pointermove", (e) => {
  if (!locDrag || e.pointerId !== locDrag.id) return;
  const m = S.modal,
    r = document.querySelector("#locmapbox svg").getBoundingClientRect();
  if (locDrag.pin) {
    // Where the pin's tip is now, in map units, kept inside the map.
    const sc = locDrag.scale,
      v = locDrag.view;
    const tx = Math.min(MW - 10, Math.max(10, MW / 2 + ((e.clientX - locDrag.x) * MW) / r.width)),
      ty = Math.min(MH - 4, Math.max(32, MH / 2 + ((e.clientY - locDrag.y) * MH) / r.height));
    m.p = [v[0] + (tx - MW / 2) / sc, v[1] - (ty - MH / 2) / sc];
    m.name = m.q = placeNear(m.p);
    document.getElementById("locq").value = m.name;
    locRefresh(m, sc, undefined, v);
    return;
  }
  const dx = ((e.clientX - r.left) * MW) / r.width - MW / 2,
    dy = ((e.clientY - r.top) * MH) / r.height - MH / 2;
  const km = Math.max(0.3, Math.hypot(dx, dy) / locDrag.scale);
  m.ri = nearestRadius(km);
  locRefresh(m, locDrag.scale, km);
});
const locDragEnd = () => {
  if (!locDrag) return;
  locDrag = null;
  if (S.modal && S.modal.k === "loc") locRefresh(S.modal);
};
document.getElementById("layer").addEventListener("pointerup", locDragEnd);
document.getElementById("layer").addEventListener("pointercancel", locDragEnd);
// Enter in the location box picks the first suggestion.
document.getElementById("layer").addEventListener("keydown", (e) => {
  if (e.target.id === "locq" && e.key === "Enter") {
    e.preventDefault();
    document.querySelector('#locsug [data-a="locpick"]')?.click();
  }
});
