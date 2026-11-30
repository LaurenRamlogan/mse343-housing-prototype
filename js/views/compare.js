/* Compare Selected Listings view: comparison table and AI chat panel. */
function vCompare() {
  const ls = S.cmp.map(byId);
  const best = S.best;
  const rows = [
    ["Price", (x) => money(x.price) + " / month"],
    ["Beds / Baths", (x) => `${x.beds} bed, ${x.baths} bath`],
    ["Location", (x) => esc(x.city)],
    ["Distance", (x) => x.dist + " km"],
    ["Lease", (x) => x.lease + " months"],
    ["Furnished", (x) => yn(x.furnished)],
    ["Parking", (x) => yn(x.parking)],
    ["Washer / Dryer", (x) => yn(x.washer, "Washer") + "&nbsp; " + yn(x.dryer, "Dryer")],
    ["Private bathroom", (x) => yn(x.privateBath)],
    ["Transit Score", (x) => x.transit],
  ];
  return `${mobnav()}<div class="ph-h"><div><h2>Compare Selected Listings</h2>${coll(S.cmpColl) ? `<div class="meta" style="margin:2px 0 0">Collection: ${collName(coll(S.cmpColl))}</div>` : ""}</div><button class="btn bl" data-a="go" data-v="select">${ic("left", 18)} Back to Compare Listings</button></div>
 <div style="overflow-x:auto"><table class="ct"><thead><tr><th scope="col">Feature</th>${ls.map((x, i) => `<th scope="col" class="${best === x.id ? "best" : ""}"><button class="lh" data-a="open" data-id="${x.id}"><img src="${IMG[x.img]}" alt="">Listing ${i + 1}${best === x.id ? " · Recommended" : ""}</button></th>`).join("")}</tr></thead><tbody>${rows.map(([n, f]) => `<tr><td>${n}</td>${ls.map((x) => `<td class="${best === x.id ? "best" : ""}">${f(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
 <div class="chat"><div class="msgs" id="msgs" aria-live="polite"><div class="bub ai">Here are the features of your ${ls.length} selected listings. What else can I help with?</div>${S.chat.map((m) => (m.who === "me" ? `<div class="bub me">${esc(m.t)}</div>` : `<div class="bub ai">${m.h}</div>`)).join("")}${S.busy ? '<div class="dots" aria-label="Assistant is typing"><i></i><i></i><i></i></div>' : ""}</div>
 <button class="sp" data-a="prompts">${ic("info", 18)} Sample Prompts</button>
 <form class="compose" data-a="chatform"><input id="chatin" placeholder="Aa" aria-label="Message the compare assistant" autocomplete="off" value="${esc(S.draft || "")}" data-a="draft">${S.busy ? `<button type="button" class="send stop" data-a="stop" aria-label="Stop response">${ic("stop", 18)}</button>` : `<button class="send" aria-label="Send">${ic("up", 22)}</button>`}</form></div>
 <p class="meta">The assistant only recommends. Check the details yourself before contacting a landlord.</p>`;
}
