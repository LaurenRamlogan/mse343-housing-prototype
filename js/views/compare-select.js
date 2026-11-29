/* Compare listings view: choose a collection, then pick 2 or more of its listings to compare. */
function vSelect() {
  const c = coll(S.cmpColl);
  const items = c ? collItems(c) : [];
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
     ? `<h3 class="step">2. Select 2 or more listings to compare</h3>
 <div class="grid">${items.map((x) => `<button class="card ${S.sel.includes(x.id) ? "sel" : ""}" data-a="pick" data-id="${x.id}" aria-pressed="${S.sel.includes(x.id)}"><div class="ph" style="background-image:url(${IMG[x.img]})"></div><span class="cbx">${S.sel.includes(x.id) ? ic("check", 16) : ""}</span><div class="bd"><div class="pr">CA ${money(x.price)}</div><div class="t">${esc(x.title)}</div><div class="c">${esc(x.city)}, ON</div></div></button>`).join("")}</div>
 <div class="cmpfoot"><button class="btn bp big" data-a="docompare" ${off(S.sel.length < 2, "Select at least 2 listings to compare.")}>${ic("compare", 22)} Compare</button><span class="hint">${S.sel.length} selected${S.sel.length < 2 ? " · select at least 2" : ""}</span></div>`
     : S.colls.some((k) => collItems(k).length >= 2)
       ? ""
       : `<div class="empty"><b>Nothing to compare yet</b>Save at least 2 listings to the same collection to compare them.<br><br><button class="btn bp" data-a="go" data-v="home">Browse listings</button></div>`
 }</div>`;
}
