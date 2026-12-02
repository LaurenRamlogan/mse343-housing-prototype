/* Landlord flow: new listing form with live preview, review, published page, My Listings. */
const blankNL = () => ({
  id: "n" + Date.now(),
  photo: false,
  type: "",
  people: "",
  price: "",
  bathType: "",
  furnished: false,
  addr: "",
  city: "Waterloo",
  lease: "12",
  moveIn: "Jan 1",
  desc: "",
  beds: "", // "0" is a studio, "4" means 4 or more
  baths: "", // "4" means 4 or more
  applicationDoc: null,
  leaseDoc: null,
});
const rentalDoc = (kind, title, help) => {
  const d = S.nl[kind],
    inputId = "n_" + kind;
  return `<div class="rdoc"><div class="rdoc-head"><span class="rdoc-ic">${ic("doc", 22)}</span><div><b>${title}</b><p>${help}</p></div></div>${d ? `<div class="rdoc-file"><span>${ic("doc", 19)}<span><b>${esc(d.name)}</b><small>${esc(d.type || "Document")}</small></span></span><div><button type="button" data-a="previewdoc" data-k="${kind}">Preview</button><button type="button" data-a="replacedoc" data-k="${kind}">Replace</button><button type="button" data-a="removedoc" data-k="${kind}">Remove</button></div></div>` : `<label class="rdoc-upload" for="${inputId}">${ic("upload", 20)} Upload document</label>`}<input class="sr-only" id="${inputId}" type="file" data-a="rentaldoc" data-k="${kind}" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></div>`;
};
const rentalDocsSummary = (n) => {
  const docs = [
    ["applicationDoc", "Rental application form", n.applicationDoc],
    ["leaseDoc", "Lease agreement template", n.leaseDoc],
  ];
  return `<section class="rdoc-review"><h3>Rental documents</h3>${docs.map(([kind, label, d]) => `<div><span>${ic("doc", 19)}<span><b>${label}</b><small>${d ? esc(d.name) : "Not provided"}</small></span></span>${d ? `<button class="btn bs" data-a="previewdoc" data-k="${kind}">Preview</button>` : '<span class="meta">Optional</span>'}</div>`).join("")}</section>`;
};
function vNew() {
  const n = S.nl,
    e = S.nlErr;
  // Required fields show a red asterisk after the label.
  const REQ = ["type", "price", "beds", "baths", "bathType", "addr"];
  const fl = (k, lab, inp) =>
    `<label class="fld ${e[k] ? "bad" : ""}"><span>${lab}${REQ.includes(k) ? '<i class="req" aria-hidden="true">*</i>' : ""}</span>${inp}${e[k] ? `<div class="err">${e[k]}</div>` : ""}</label>`;
  // Options are plain strings, or [value, label] pairs when the label differs.
  const sel = (k, opts, ph) =>
    `<select id="n_${k}" ${REQ.includes(k) ? 'aria-required="true"' : ""} data-a="nf" data-k="${k}"><option value="">${ph}</option>${opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${v}" ${n[k] === v ? "selected" : ""}>${l}</option>`; }).join("")}</select>`;
  const inp = (k, ph, t = "text") =>
    `<input id="n_${k}" type="${t}" ${REQ.includes(k) ? 'aria-required="true"' : ""} data-a="nf" data-k="${k}" placeholder="${ph}" value="${esc(n[k])}">`;
  return `<div class="nl"><form class="nlf" data-a="nlform"><div style="display:flex;justify-content:space-between;align-items:center"><button type="button" class="ibtn" data-a="go" data-v="my" aria-label="Close">${ic("x")}</button><button type="button" class="btn bp" data-a="savedraft">Save Draft</button></div><h2>New Listing</h2><div class="seller">${avatar("You", 2)}<div><b>You</b><br><small class="meta">Listing to Marketplace · Public</small></div></div>
 <div class="addph"><button type="button" data-a="addphoto" style="${n.photo ? `background-image:url(${IMG.l0});color:#fff;text-shadow:0 1px 3px #000` : ""}">${n.photo ? "Change photo" : ic("camera", 26) + ' <span>Add photos<i class="req" aria-hidden="true">*</i></span>'}</button><button type="button" data-a="dev" data-w="Video upload">Add videos</button></div>${e.photo ? `<div class="err">${e.photo}</div>` : ""}
 ${fl("type", "Home type", sel("type", ["Apartment", "Private room", "House", "Condo", "Basement", "Studio"], "Select home type"))}${fl("people", "How many people live here?", inp("people", "e.g. 2", "number"))}
 <h4>Room Details</h4>${fl("price", "Price per month ($)", inp("price", "e.g. 1200", "number"))}${fl("beds", "Bedrooms", sel("beds", [["0", "Studio"], "1", "2", "3", ["4", "4+"]], "Select bedrooms"))}${fl("baths", "Bathrooms", sel("baths", ["1", "2", "3", ["4", "4+"]], "Select bathrooms"))}${fl("bathType", "Bathroom type", sel("bathType", ["Private", "Shared"], "Select bathroom type"))}<label class="chk" style="padding-left:0"><input type="checkbox" data-a="nfc" data-k="furnished" ${n.furnished ? "checked" : ""}>Is this room furnished?</label>
 <h4>Property Details</h4>${fl("addr", "Street address", inp("addr", "e.g. 145 Columbia St W"))}${fl("city", "City", sel("city", ["Waterloo", "Kitchener", "Cambridge", "Toronto"], "Select city"))}${fl("lease", "Lease length", sel("lease", LEASES.map(([v, l]) => [String(v), l]), "Select"))}${fl("desc", "Description", `<textarea id="n_desc" data-a="nf" data-k="desc" placeholder="Describe the unit, roommates and rules">${esc(n.desc)}</textarea>`)}
 <section class="rental-docs"><h4>Rental documents <span>Optional</span></h4><p class="meta">Add your own documents now, or continue without them. Tenants will use these later in the rental process.</p>${rentalDoc("applicationDoc", "Rental application form", "Collects the information you need to assess prospective tenants.")}${rentalDoc("leaseDoc", "Lease agreement template", "Sets out the rental terms for the selected tenant to review and sign.")}</section>
 <div style="display:flex;gap:10px;margin-top:16px;position:sticky;bottom:0;background:#fff;padding:8px 0"><button type="button" class="btn bs" style="flex:1" data-a="go" data-v="my">Cancel</button><button class="btn bp" style="flex:1">Next</button></div></form>
 <div class="prev"><b>Preview</b><p class="meta" style="margin:2px 0 10px">Updates as you type, so you can see how tenants will see it.</p><div id="nlprev">${nlPreview()}</div></div></div>`;
}
function nlTitle(n) {
  if (!n.type) return "Title";
  if (n.type === "Private room") return "Private Room";
  if (n.type === "Studio") return "Studio";
  if (n.beds === "0") return "Studio " + n.type;
  return n.beds ? `${n.beds === "4" ? "4+" : n.beds} Bed ${n.type}` : n.type;
}
function nlPreview() {
  const n = S.nl;
  return `<div class="prevg"><div class="pl" style="${n.photo ? `background-image:url(${IMG.l0})` : ""}">${n.photo ? "" : "<div><b>Your listing preview</b><br>As you create your listing, you can preview how it will appear to others on Marketplace.</div>"}</div><div class="pr2"><h2 style="margin:0">${esc(nlTitle(n))}</h2><b>${n.price ? money(n.price) + " / Month" : "Price / Month"}</b><h4>Location</h4>${mapSvg(n.city || "City")}<div class="meta">${esc(n.addr || "Address")}</div><div class="tags">${n.lease ? `<span class="tag">${ic("doc", 14)} ${leaseTag(+n.lease)}</span>` : ""}<span class="tag">${ic("sofa", 14)} ${n.furnished ? "Furnished" : "Unfurnished"}</span>${n.bathType ? `<span class="tag">${ic("bath", 14)} ${esc(n.bathType)} bathroom</span>` : ""}</div><h4>Description</h4><div style="font-size:14px">${esc(n.desc) || '<span class="meta">Description will appear here.</span>'}</div><h4>Seller Information</h4><div class="seller">${avatar("You", 2)}<b>You</b> ${verTag("You")}</div></div></div>`;
}
function nlToListing(n, status) {
  return L({
    id: n.id,
    mine: true,
    title: nlTitle(n),
    type: n.type || "Apartment",
    price: +n.price || 0,
    beds: n.beds === "" ? 1 : +n.beds,
    baths: +n.baths || 1,
    city: n.city || "Waterloo",
    addr: n.addr || "",
    dist: n.city === "Kitchener" ? 6 : n.city === "Toronto" ? 110 : 1.5,
    lease: +n.lease || 12,
    furnished: n.furnished,
    privateBath: n.bathType !== "Shared",
    img: "l0",
    seller: "You",
    listed: "Listed just now",
    desc: n.desc || "No description yet.",
    status,
    src: n,
  });
}
function vPreviewPub() {
  return `<div class="page"><div class="ph-h"><h2>Review your listing</h2><div style="display:flex;gap:8px"><button class="btn bs" data-a="backedit">${ic("left", 18)} Back to edit</button><button class="btn bp" data-a="publish">Publish</button></div></div><div class="prev" style="margin:0">${nlPreview()}</div>${rentalDocsSummary(S.nl)}</div>`;
}
function vPublished() {
  const x = byId(S.lastPub);
  return `<div class="page" style="max-width:820px"><div class="form" style="text-align:center;padding:36px"><div class="ok-ic">${ic("check")}</div><h1 style="margin:0">Your listing has been published!</h1><p>It's now visible to people browsing Housing.</p><div style="display:flex;gap:16px;align-items:center;background:var(--bg);border-radius:10px;padding:14px;text-align:left;margin:20px 0"><img src="${IMG.l0}" alt="" style="width:140px;height:110px;object-fit:cover;border-radius:8px"><div><h3 style="margin:0">${esc(x.title)}</h3><p style="margin:6px 0">${money(x.price)} / Month</p><span class="st a">Published · Active</span></div></div><div style="display:grid;gap:10px;max-width:420px;margin:0 auto"><button class="btn bp big" data-a="open" data-id="${x.id}">View Listing</button><button class="btn bs big" data-a="go" data-v="my">Manage Listings</button></div></div></div>`;
}
function vMy() {
  const list =
    S.myTab === "Posted"
      ? S.mine
      : S.drafts.map((d) => Object.assign(nlToListing(d, "Draft"), { id: d.id }));
  return `${mobnav()}<div class="ph-h"><h2>My Listings</h2><div style="display:flex;gap:6px">${["Posted", "Drafted"].map((t) => `<button class="btn ${S.myTab === t ? "bp" : "bs"}" data-a="mytab" data-t="${t}">${t} (${t === "Posted" ? S.mine.length : S.drafts.length})</button>`).join("")}<button class="btn bl" data-a="newlisting">${ic("plus", 18)} New</button></div></div>
 ${list.length ? `<div class="ml">${list.map((x) => `<div class="card"><button style="display:block;width:100%;text-align:left" data-a="${x.status === "Draft" ? "editdraft" : "open"}" data-id="${x.id}"><div class="ph" style="background-image:url(${IMG[x.img]})"></div><div class="bd"><div class="pr">CA ${money(x.price)}</div><div class="t">${esc(x.title)}</div><div class="c">${esc(x.city)}</div><span class="st ${x.status === "Draft" ? "d" : "a"}">${x.status === "Draft" ? "Draft · tap to keep editing" : "Active"}</span></div></button></div>`).join("")}</div>` : `<div class="empty"><b>No ${S.myTab.toLowerCase()} listings</b><button class="btn bp" data-a="newlisting">Create new listing</button></div>`}`;
}
