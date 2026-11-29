/* Saved Listings view: saved listings grouped by collection. */
const collItems = (c) => c.items.map(byId).filter(Boolean);
const nListings = (n) => n + (n === 1 ? " listing" : " listings");
function vSaved() {
  const any = S.colls.some((c) => collItems(c).length);
  return `${mobnav()}<div class="bigtxt"><div class="ph-h"><h2>Saved Listings</h2><button class="btn bs" data-a="newcoll">${ic("plus", 18)} New collection</button></div>
 ${any ? "" : `<div class="empty" style="margin-bottom:20px"><b>No saved listings yet</b>Open a listing and tap the bookmark to save it to a collection.<br><br><button class="btn bp" data-a="go" data-v="home">Browse listings</button></div>`}
 ${S.colls
   .map((c) => {
     const items = collItems(c);
     return `<section class="coll" aria-label="${esc(c.name)}"><div class="coll-h"><h3>${collName(c)} <span class="cnt">${nListings(items.length)}</span></h3>${items.length >= 2 ? `<button class="btn bs" data-a="cmpcoll" data-c="${c.id}">${ic("compare", 18)} Compare listings in ${esc(c.name)}</button>` : ""}</div>
 ${items.length ? `<div class="grid">${items.map((x) => card(x, "nosv")).join("")}</div>${items.length === 1 ? '<p class="meta">Save one more listing here to start comparing.</p>' : ""}` : `<div class="coll-empty">No listings in this collection yet.</div>`}</section>`;
   })
   .join("")}</div>`;
}
