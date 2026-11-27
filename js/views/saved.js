/* Saved Listings view, including the "select listings to compare" mode. */
function vSaved() {
  const sel = S.view === "select";
  const items = S.saved.map(byId).filter(Boolean);
  return `${mobnav()}${sel ? `<div class="banner">${ic("info")}<span>Select 2 or 3 listings to compare</span><button class="btn" style="background:#fff" data-a="go" data-v="saved">Cancel</button></div>` : `<div class="ph-h"><h2>Saved Listings</h2>${items.length >= 2 ? `<button class="btn bs" data-a="go" data-v="select">${ic("compare", 18)} Compare</button>` : ""}</div>`}
 ${items.length ? `<div class="grid">${items.map((x) => (sel ? `<button class="card ${S.sel.includes(x.id) ? "sel" : S.sel.length >= 3 ? "dim" : ""}" data-a="pick" data-id="${x.id}" aria-pressed="${S.sel.includes(x.id)}"><div class="ph" style="background-image:url(${IMG[x.img]})"></div><span class="cbx">${S.sel.includes(x.id) ? ic("check", 16) : ""}</span><div class="bd"><div class="pr">CA ${money(x.price)}</div><div class="t">${esc(x.title)}</div><div class="c">${esc(x.city)}, ON</div></div></button>` : card(x, "nosv"))).join("")}</div>` : `<div class="empty"><b>No saved listings yet</b>Open a listing and tap the bookmark to save it here.<br><br><button class="btn bp" data-a="go" data-v="home">Browse listings</button></div>`}
 ${!sel && items.length === 1 ? '<p class="meta">Save one more listing to start comparing.</p>' : ""}
 ${sel ? `<div class="cmpfoot"><span class="hint">${S.sel.length} of 3 selected${S.sel.length < 2 ? " · pick at least 2" : ""}</span><button class="btn bp big" data-a="docompare" ${S.sel.length < 2 ? "disabled" : ""}>${ic("compare", 22)} Compare</button></div>` : ""}`;
}
