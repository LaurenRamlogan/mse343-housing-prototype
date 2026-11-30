/* Compare listings view: choose a collection, then pick 2 or more of its listings to compare. */
function vSelect() {
  const c = coll(S.cmpColl);
  const items = c ? collItems(c) : [],
    ps = c && c.ai ? collPrefs(c) : [];
  const tile = (k) => {
    const its = collItems(k),
      ok = its.length >= 2,
      on = c && c.id === k.id;
    return `<button class="ctile ${on ? "on" : ""}" data-a="cmpcoll" data-c="${k.id}" ${off(!ok, its.length ? `Save at least 2 listings to ${k.name} to compare them.` : `${k.name} is empty. Save at least 2 listings here to compare them.`)} aria-pressed="${!!on}"><span class="thumbs3">${its
      .slice(0, 3)
      .map((x) => `<i style="background-image:url(${IMG[x.img]})"></i>`)
      .join("")}${its.length ? "" : `<i class="none">${ic("bookmark", 20)}</i>`}</span><span class="ct-t"><b>${collName(k)}</b><small>${nListings(its.length)}</small></span>${on ? `<span class="ct-ok">${ic("check", 16)}</span>` : ""}</button>`;
  };
  return `${mobnav()}<div class="bigtxt"><div class="ph-h"><h2>Compare Listings</h2></div>
 <h3 class="step">1. Choose a collection</h3><p class="meta">To compare listings, the listing must be saved in the same collection.</p>
 <div class="ctiles">${S.colls.map(tile).join("")}</div>
 ${
   c
     ? `<div class="step-h"><h3 class="step">2. Select 2 or more listings to compare</h3>${items.length > 2 ? `<button class="lnk" data-a="selall">${S.sel.length === items.length ? "Clear all" : "Select all"}</button>` : ""}</div>
 ${c.ai ? agentPanel(c) : ""}
 <div class="grid cgrid">${items.map((x) => pickCard(x, ps)).join("")}</div>
 <div class="cbar"><span class="cbar-th">${S.sel.map((id) => `<i style="background-image:url(${IMG[byId(id).img]})"></i>`).join("")}</span><span class="cbar-n">${S.sel.length ? `<b>${S.sel.length} selected</b>${S.sel.length < 2 ? " · select at least 2" : ""}` : "Select at least 2 listings"}</span>${S.sel.length ? `<button class="lnk" data-a="selnone">Clear</button>` : ""}<button class="btn bp big" data-a="docompare" ${off(S.sel.length < 2, "Select at least 2 listings to compare.")}>${ic("compare", 22)} Compare${S.sel.length >= 2 ? " " + S.sel.length : ""}</button></div>`
     : S.colls.some((k) => collItems(k).length >= 2)
       ? ""
       : `<div class="empty"><b>Nothing to compare yet</b>Save at least 2 listings to the same collection to compare them.<br><br><button class="btn bp" data-a="go" data-v="home">Browse listings</button></div>`
 }</div>`;
}
// A listing you can pick. In AI collections it shows how many of the agent's preferences it meets.
function pickCard(x, ps) {
  const on = S.sel.includes(x.id);
  let badge = "";
  if (ps.length) {
    const met = ps.filter((p) => p.test && p.test(x)),
      miss = ps.filter((p) => p.test && !p.test(x)),
      n = met.length + miss.length;
    const tip = (met.length ? "Has: " + met.map((p) => p.label).join(", ") : "") + (met.length && miss.length ? ". " : "") + (miss.length ? "Missing: " + miss.map((p) => p.label).join(", ") : "");
    if (n) badge = `<span class="mbadge ${met.length === n ? "all" : ""}" data-tip="${esc(tip)}" tabindex="0">${ic("sparkle", 14)} ${met.length} of ${n} match</span>`;
  }
  return `<div class="pcwrap"><button class="card ${on ? "sel" : ""}" data-a="pick" data-id="${x.id}" aria-pressed="${on}"><div class="ph" style="background-image:url(${IMG[x.img]})"></div><span class="cbx">${on ? ic("check", 16) : ""}</span><div class="bd"><div class="pr">CA ${money(x.price)}</div><div class="t">${esc(x.title)}</div><div class="c">${esc(x.city)}, ON</div></div></button>${badge}</div>`;
}
