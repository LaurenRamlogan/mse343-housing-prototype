/* Saved Listings view: saved listings grouped by collection. AI collections show what the agent has learned. */
const collItems = (c) => c.items.map(byId).filter(Boolean);
const nListings = (n) => n + (n === 1 ? " listing" : " listings");
// "What your agent knows": the preferences learned from feedback in this collection, each removable.
function agentPanel(c) {
  const ps = collPrefs(c);
  const chip = (p) => {
    const t = p.from.map((id) => byId(id).title);
    const src = "From your feedback on " + t[0] + (t.length > 1 ? ` and ${t.length - 1} more` : "");
    return `<span class="apref" data-tip="${esc(src)}" tabindex="0">${esc(p.label)}<button data-a="unpref" data-c="${c.id}" data-t="${esc(p.t)}" aria-label="Remove ${esc(p.label)}">${ic("x", 14)}</button></span>`;
  };
  return `<div class="agent"><div class="agent-h"><span class="spark">${ic("sparkle", 20)}</span><b>Your agent is looking for</b></div>${
    ps.length
      ? `<div class="fbchips">${ps.map(chip).join("")}</div><p class="meta" style="margin:8px 0 0">Learned from your feedback. Remove anything that's wrong.</p>`
      : `<p class="meta" style="margin:4px 0 0">Nothing yet. Save listings here with feedback and your agent will learn what you like.</p>`
  }</div>`;
}
// A saved listing, plus your feedback on it when the collection is an AI collection.
function savedCard(c, x) {
  if (!c.ai) return card(x, "nosv");
  const n = c.notes[x.id];
  const lab = (list, k, i) => (list.find((f) => f[0] === k) || [])[i];
  const likes = n ? n.likes.map((k) => lab(FB_LIKES, k, 2)).filter(Boolean) : [],
    wishes = n ? n.wishes.map((k) => lab(FB_WISHES, k, 1)).filter(Boolean) : [];
  const has = likes.length || wishes.length || (n && n.text);
  return `<div class="scard">${card(x, "nosv")}<div class="sfb">${
    has
      ? `${likes.length ? `<div><b>Likes:</b> ${esc(likes.join(", "))}</div>` : ""}${wishes.length ? `<div><b>Would change:</b> ${esc(wishes.join(", "))}</div>` : ""}${n.text ? `<q>${esc(n.text)}</q>` : ""}<button data-a="editfb" data-c="${c.id}" data-id="${x.id}">${ic("edit", 14)} Edit feedback</button>`
      : `<button data-a="editfb" data-c="${c.id}" data-id="${x.id}">${ic("plus", 14)} Add feedback</button>`
  }</div></div>`;
}
function vSaved() {
  const any = S.colls.some((c) => collItems(c).length);
  return `${mobnav()}<div class="bigtxt"><div class="ph-h"><h2>Saved Listings</h2><button class="btn bs" data-a="newcoll">${ic("plus", 18)} New collection</button></div>
 ${any ? "" : `<div class="empty" style="margin-bottom:20px"><b>No saved listings yet</b>Open a listing and tap the bookmark to save it to a collection.<br><br><button class="btn bp" data-a="go" data-v="home">Browse listings</button></div>`}
 ${S.colls
   .map((c) => {
     const items = collItems(c);
     return `<section class="coll" aria-label="${esc(c.name)}"><div class="coll-h"><h3>${collName(c)} <span class="cnt">${nListings(items.length)}</span></h3>${items.length >= 2 ? `<button class="btn bs" data-a="cmpcoll" data-c="${c.id}">${ic("compare", 18)} Compare listings in ${esc(c.name)}</button>` : ""}</div>
 ${c.ai && items.length ? agentPanel(c) : ""}
 ${items.length ? `<div class="grid">${items.map((x) => savedCard(c, x)).join("")}</div>${items.length === 1 ? '<p class="meta">Save one more listing here to start comparing.</p>' : ""}` : `<div class="coll-empty">No listings in this collection yet.</div>`}</section>`;
   })
   .join("")}</div>`;
}
