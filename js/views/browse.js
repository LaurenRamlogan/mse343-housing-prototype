/* Browse (home) view: search bar, recent searches, Groups dropdown, filter panel, results grid. */
function vHome() {
  const r = results(),
    fc = chipsF(S.f),
    pre = S.activePreset;
  const pop =
    S.pop === "recent"
      ? `<div class="pop recent" role="listbox"><h4>Recent searches</h4>${S.recent.length ? S.recent.map((q) => `<button class="ri" data-a="runq" data-q="${esc(q)}">${ic("clock", 18)}${esc(q)}</button>`).join("") + `<button class="clr" data-a="clearrecent">Clear recent searches</button>` : '<p class="meta" style="margin:4px 8px">No recent searches yet.</p>'}</div>`
      : "";
  const gp =
    S.pop === "groups"
      ? `<div class="pop groups"><h4 style="margin:4px 8px 6px">Add listings from your groups</h4>${GROUPS.map((g) => `<label class="chk"><input type="checkbox" data-a="grp" value="${esc(g)}" ${S.groups.includes(g) ? "checked" : ""}>${esc(g)}</label>`).join("")}<p class="meta" style="margin:6px 8px 0">Posts from checked groups appear in your feed with a group tag.</p></div>`
      : "";
  const d = S.df;
  const stp = (k, lab, txt) =>
    `<div class="fr"><label>${lab}</label><div class="step"><button data-a="step" data-k="${k}" data-d="-1" aria-label="Fewer ${lab}">−</button><output>${txt}</output><button data-a="step" data-k="${k}" data-d="1" aria-label="More ${lab}">+</button></div></div>`;
  const fp =
    S.pop === "filter"
      ? `<div class="pop filt" role="dialog" aria-label="Filter"><div class="fh"><h3>Filter</h3><button class="fx" data-a="closepop" aria-label="Close filters">${ic("x", 18)}</button></div><select class="sel fpre" data-a="preset" aria-label="Select existing preset"><option value="">Select existing preset</option>${S.presets.map((p, i) => `<option value="${i}" ${pre === String(i) ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>
 <div class="fr"><label for="fsort">Sort by</label><select id="fsort" class="sel" data-a="df" data-k="sort">${[
   ["relevance", "Best match"],
   ["low", "Price: low to high"],
   ["high", "Price: high to low"],
   ["near", "Nearest first"],
 ]
   .map(([v, t]) => `<option value="${v}" ${d.sort === v ? "selected" : ""}>${t}</option>`)
   .join("")}</select></div>
 <div class="fr"><label>Price</label><div class="step"><input class="fi" id="fmin" inputmode="numeric" placeholder="Min." aria-label="Minimum price" data-a="df" data-k="min" value="${esc(d.min)}"> to <input class="fi" id="fmax" inputmode="numeric" placeholder="Max." aria-label="Maximum price" data-a="df" data-k="max" value="${esc(d.max)}"></div></div>
 ${stp("beds", "Bedrooms", d.beds ? d.beds + "+" : "Any")}${stp("baths", "Bathrooms", d.baths ? d.baths + "+" : "Any")}
 <div class="fr"><label id="lease_l">Lease length</label><button class="ldd-b" data-a="leasedd" aria-expanded="${!!S.leaseOpen}" aria-labelledby="lease_l lease_v"><span id="lease_v">${d.lease.length ? (d.lease.length > 2 ? d.lease.length + " selected" : d.lease.map(leaseLab).join(", ")) : "Any"}</span>${ic("chev", 16)}</button></div>
 ${S.leaseOpen ? `<div class="ldd-m" role="group" aria-labelledby="lease_l"><label class="chk"><input type="checkbox" id="ls_any" data-a="dfl" value="any" ${d.lease.length ? "" : "checked"}>Any</label>${LEASES.map(([v, t]) => `<label class="chk"><input type="checkbox" id="ls_${v}" data-a="dfl" value="${v}" ${d.lease.includes(v) ? "checked" : ""}>${t}</label>`).join("")}<p class="meta" style="margin:2px 8px 4px">Pick one for an exact match, or several to see any of them.</p></div>` : ""}
 <div class="fr"><label>Furnished</label><div class="step"><label class="chk"><input type="checkbox" data-a="dfc" data-k="furnYes" ${d.furnYes ? "checked" : ""}>Yes</label><label class="chk"><input type="checkbox" data-a="dfc" data-k="furnNo" ${d.furnNo ? "checked" : ""}>No</label></div></div>
 <div class="fr" style="justify-content:flex-start"><button class="btn bp" data-a="apply">Apply</button><button class="btn bs" data-a="savepreset">Save new preset</button><button class="btn" data-a="resetf" style="margin-left:auto;color:var(--blue)">Reset</button></div></div>`
      : "";
  if (S.smode === "ai") return mobnav() + aiHome();
  return `${mobnav()}${searchTabs()}<div class="spanel"><div class="bar"><div class="sbox">${ic("search")}<input id="q" type="search" placeholder="Search Marketplace housing" aria-label="Search listings" value="${esc(S.q)}" data-a="q" autocomplete="off">${pop}</div><button class="ibtn" aria-label="Search" data-a="search">${ic("search")}</button><button class="ibtn ${fc.length ? "on" : ""}" aria-label="Filters" aria-expanded="${S.pop === "filter"}" data-a="pop" data-p="filter">${ic("sliders", 24)}</button><button class="gbtn ${S.groups.length ? "on" : ""}" data-a="pop" data-p="groups" aria-expanded="${S.pop === "groups"}">Groups${S.groups.length ? " (" + S.groups.length + ")" : ""} ${ic("chev", 18)}</button>${fp}${gp}</div></div>
 ${fc.length || S.applied || pre !== "" || S.groups.length ? `<div class="chips">${pre !== "" && S.presets[pre] ? `<span class="chip ps">${ic("star", 14)} Preset: ${esc(S.presets[pre].name)}</span>` : ""}${S.applied ? `<span class="chip">“${esc(S.applied)}”<button data-a="unq" aria-label="Clear search">${ic("x", 14)}</button></span>` : ""}${S.groups.map((g) => `<span class="chip">${esc(g)}<button data-a="ungrp" data-g="${esc(g)}" aria-label="Remove ${esc(g)}">${ic("x", 14)}</button></span>`).join("")}${fc.map(([k, t]) => `<span class="chip">${esc(t)}<button data-a="unf" data-k="${k}" aria-label="Remove ${esc(t)} filter">${ic("x", 14)}</button></span>`).join("")}<button class="btn" style="color:var(--blue)" data-a="clearall">Clear all</button></div>` : ""}
 <div class="meta locline"><span>${r.length} listing${r.length === 1 ? "" : "s"}${S.applied ? " for “" + esc(S.applied) + "”" : ""}</span>${locPill()}</div>
 ${r.length ? `<div class="grid">${r.map((x) => card(x)).join("")}</div>` : `<div class="empty"><b>No listings match</b>Try removing a filter, widening your distance or searching a different area.<br><br><button class="btn bp" data-a="clearall">Clear all filters</button></div>`}`;
}
