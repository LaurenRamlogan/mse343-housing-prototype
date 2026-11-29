/* Saved Listings view: saved listings grouped by collection. AI collections show what the agent has learned. */
const collItems = (c) => c.items.map(byId).filter(Boolean);
const nListings = (n) => n + (n === 1 ? " listing" : " listings");
// "Your agent is looking for": learned and added preferences, each removable, plus Add and details.
const prefChip = (c, p) =>
  `<span class="apref ${S.flash && S.flash.includes(p.label) ? "new" : ""}" data-tip="${esc(prefSrc(p))}" tabindex="0">${esc(p.label)}<button data-a="unpref" data-c="${c.id}" data-t="${esc(p.t)}" aria-label="Remove ${esc(p.label)}">${ic("x", 14)}</button></span>`;
const noteChip = (c, a) =>
  `<span class="apref q ${S.flash && S.flash.includes(a.text) ? "new" : ""}" data-tip="Added by you" tabindex="0">“${esc(a.text)}”<button data-a="unpref" data-c="${c.id}" data-t="${esc(a.t)}" aria-label="Remove note">${ic("x", 14)}</button></span>`;
function agentPanel(c) {
  const ps = collPrefs(c),
    ns = c.added.filter((a) => a.text);
  return `<div class="agent"><div class="agent-h"><span class="spark">${ic("sparkle", 20)}</span><b>Your agent is looking for</b><span class="agent-a"><button class="btn bl" data-a="addpref" data-c="${c.id}">${ic("plus", 16)} Add</button><button class="btn bs" data-a="agentpage" data-c="${c.id}">See details ${ic("right", 16)}</button></span></div>${
    ps.length || ns.length
      ? `<div class="fbchips">${ps.map((p) => prefChip(c, p)).join("")}${ns.map((a) => noteChip(c, a)).join("")}</div><p class="meta" style="margin:8px 0 0">Learned from your feedback and what you added. Remove anything that's wrong.</p>`
      : `<p class="meta" style="margin:4px 0 0">Nothing yet. Leave feedback when you save a listing, or add what you're looking for.</p>`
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
     return `<section class="coll" aria-label="${esc(c.name)}" id="coll_${c.id}"><div class="coll-h"><h3>${collName(c)} <span class="cnt">${nListings(items.length)}</span></h3>${items.length >= 2 ? `<button class="btn bs" data-a="cmpcoll" data-c="${c.id}">${ic("compare", 18)} Compare listings in ${esc(c.name)}</button>` : ""}</div>
 ${c.ai ? agentPanel(c) : ""}
 ${items.length ? `<div class="grid">${items.map((x) => savedCard(c, x)).join("")}</div>${items.length === 1 ? '<p class="meta">Save one more listing here to start comparing.</p>' : ""}` : `<div class="coll-empty">No listings in this collection yet.</div>`}</section>`;
   })
   .join("")}</div>`;
}
// Agent details page for one AI collection: everything it uses, where it came from, and listings.
function vAgent() {
  const c = coll(S.agentColl);
  if (!c) return vSaved();
  const ps = collPrefs(c),
    ns = c.added.filter((a) => a.text),
    items = collItems(c),
    cm = items.filter((x) => c.notes[x.id] && c.notes[x.id].text);
  const row = (main, src, act) =>
    `<li class="arow"><div><b>${main}</b><small>${src}</small></div>${act}</li>`;
  const rm = (t, lab) =>
    `<button class="btn bs" data-a="unpref" data-c="${c.id}" data-t="${esc(t)}" aria-label="Remove ${esc(lab)}">${ic("x", 16)} Remove</button>`;
  return `${mobnav()}<div class="bigtxt"><button class="btn bl" data-a="go" data-v="saved" style="margin-bottom:12px">${ic("left", 18)} Back to Saved Listings</button>
 <div class="ph-h"><div><h2>${collName(c)} agent</h2><p class="meta" style="margin:4px 0 0">Everything your agent uses to find listings for ${esc(c.name)}. Remove anything that's wrong, or add more.</p></div><button class="btn bp" data-a="addpref" data-c="${c.id}">${ic("plus", 18)} Add to your agent</button></div>
 <section class="apanel"><h3>Looking for</h3>${ps.length ? `<ul class="arows">${ps.map((p) => row(esc(p.label), esc(prefSrc(p)), rm(p.t, p.label))).join("")}</ul>` : `<p class="meta">Nothing yet. Leave feedback on a saved listing or add what you're looking for.</p>`}</section>
 <section class="apanel"><h3>Things you told your agent</h3>${ns.length || cm.length ? `<ul class="arows">${ns.map((a) => row(`“${esc(a.text)}”`, "Added by you", rm(a.t, "note"))).join("")}${cm.map((x) => row(`“${esc(c.notes[x.id].text)}”`, "Comment on " + esc(x.title), `<button class="btn bs" data-a="editfb" data-c="${c.id}" data-id="${x.id}">${ic("edit", 16)} Edit</button>`)).join("")}</ul>` : `<p class="meta">No comments yet. Anything you write when saving a listing, or add here, shows up in this list.</p>`}</section>
 <section class="apanel"><h3>Learned from these listings <span class="cnt">${nListings(items.length)}</span></h3>${items.length ? `<div class="grid">${items.map((x) => savedCard(c, x)).join("")}</div>` : `<p class="meta">No listings saved to ${esc(c.name)} yet.</p>`}</section></div>`;
}
