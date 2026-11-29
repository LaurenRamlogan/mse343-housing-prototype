/* Full-screen listing detail overlay (renter view, and landlord view for your own listings). */
// Under the action buttons once saved: where it's saved, Edit, and a way into Compare per collection.
function savedBar(x) {
  const cs = S.colls.filter((c) => c.items.includes(x.id));
  return `<div class="svb"><div class="svb-h">${ic("bookmark", 18)}<span>Saved to ${cs.map(collName).join(", ")}</span><button data-a="save" data-id="${x.id}">Edit</button></div>${cs
    .map((c) => {
      const n = collItems(c).length - 1;
      return n >= 1
        ? `<button class="svb-c" data-a="cmpnow" data-c="${c.id}" data-id="${x.id}">${ic("compare", 18)}<span>Compare with ${n} other${n === 1 ? "" : "s"} in <span class="nw">${collName(c)}</span></span>${ic("right", 18)}</button>`
        : `<div class="svb-n">Save 1 more listing to ${esc(c.name)} to compare them.</div>`;
    })
    .join("")}</div>`;
}
function overlay() {
  const o = S.overlay;
  if (!o) return "";
  const x = byId(o.id);
  if (!x) return "";
  const sv = isSaved(x.id),
    mine = x.mine;
  return `<div class="ov" role="dialog" aria-modal="true" aria-label="${esc(x.title)}"><div class="ovl"><div class="blur" style="background-image:url(${IMG[x.img]})"></div><button class="close" data-a="closeov" aria-label="Close listing">${ic("x", 22)}</button><button class="nav2" style="left:16px" data-a="dev" data-w="More photos" aria-label="Previous photo">${ic("left", 22)}</button><div class="photo" style="background-image:url(${IMG[x.img]})" role="img" aria-label="Listing photo"></div><button class="nav2" style="right:16px" data-a="dev" data-w="More photos" aria-label="Next photo">${ic("right", 22)}</button><div class="thumbs"><span class="on" style="background-image:url(${IMG[x.img]})"></span><span></span><span></span><span></span></div>
 ${mine ? `<div style="position:absolute;bottom:96px;display:flex;gap:12px"><button class="btn bp big" data-a="applicants" data-id="${x.id}">View Applicants</button><button class="btn big" style="background:#fff" data-a="editlisting" data-id="${x.id}">${ic("edit", 18)} Edit Listing</button></div>` : ""}</div>
 <div class="ovr"><div class="in"><h2>${esc(x.title)}</h2><div class="price">${money(x.price)} / Month</div>
 <div class="row">${ic("pin", 18)}<span>${esc(x.addr)}, ${esc(x.city)}</span></div><div class="row">${ic("clock", 18)}<span>${esc(x.listed)}${x.group !== "Marketplace" ? " · from " + esc(x.group) : ""}</span></div>
 <div class="tags"><span class="tag">${ic("cal", 15)} Move in ${esc(x.moveIn)}</span><span class="tag">${ic("doc", 15)} ${x.lease} Month Lease</span><span class="tag">${ic("sofa", 15)} ${x.furnished ? "Fully Furnished" : "Unfurnished"}</span></div>
 ${mine ? "" : `<div class="acts"><button data-a="dev" data-w="Messaging the seller">${ic("msg", 18)} Message</button><button class="${sv ? "on" : ""}" data-a="save" data-id="${x.id}" aria-pressed="${sv}" aria-label="${sv ? "Edit saved listing" : "Save listing"}">${ic("bookmark", 18)}</button><button data-a="dev" data-w="Sharing" aria-label="Share">${ic("share", 18)}</button><button data-a="dev" data-w="More options" aria-label="More options">${ic("dots", 18)}</button></div>${sv ? savedBar(x) : ""}`}
 <h4>Unit Details</h4><div class="ud"><div>${ic("building", 18)}${esc(x.type)}</div><div>${ic("bed", 18)}${x.beds} bed · ${x.baths} bath</div><div>${ic("snow", 18)}${x.ac ? "Central AC" : "No AC"}</div><div>${ic("sun", 18)}Central heating</div><div>${ic("washer", 18)}${x.washer && x.dryer ? "In-unit washer and dryer" : x.washer ? "In-unit washer" : "Laundry in building"}</div><div>${ic("car", 18)}${x.parking ? "Parking available" : "No parking"}</div><div>${ic("bath", 18)}${x.privateBath ? "Private bathroom" : "Shared bathroom"}</div><div>${ic("kitchen", 18)}${x.kitchen ? "Full kitchen" : "Kitchenette"}</div></div>
 <h4>Rental Location</h4>${mapSvg(x.city)}<div class="meta" style="margin:4px 0 0">${esc(x.city)} · Location is approximate · ${x.dist < 100 ? x.dist + " km from University of Waterloo" : ""}</div>
 <h4>Description</h4><div style="font-size:14px">${esc(x.desc)}</div>
 <h4>Transit</h4><div class="score"><b>${x.transit}</b><span>Transit Score<br><small class="meta">${x.transit >= 70 ? "Many nearby public transportation options" : "Some nearby public transportation options"}</small></span></div><div class="score"><b>${x.bike}</b><span>Bike Score<br><small class="meta">Biking is convenient for most trips</small></span></div>
 <h4>Seller Information</h4><div class="seller">${avatar(x.seller, x.seller.length)}<div><b>${esc(x.seller)}</b><br><span class="ver">${ic("check", 12)} ID verified</span></div></div></div>
 ${mine ? "" : `<div class="smsg"><small>${ic("msg", 14)} Send seller a message</small><div><input value="Good afternoon, is this still available?" aria-label="Message to seller"><button class="btn bp" data-a="dev" data-w="Messaging the seller">Send</button></div></div>`}</div></div>`;
}
