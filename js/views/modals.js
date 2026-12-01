/* Modal dialogs: unverified error, sample prompts, save preset, draft saved, applicants. */
// Name field for a new collection (used on its own and inside "Save to collection").
const collForm = () =>
  `<form data-a="collform" style="margin-top:8px"><label class="fld"><span>Collection name</span><input id="collname" placeholder="e.g. Toronto Fall 2027" maxlength="40" required></label><label class="chk" style="padding-left:0"><input type="checkbox" id="collai"><span><span class="spark">${ic("sparkle", 21)}</span>Make this an AI collection</span></label><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn bs" data-a="${S.modal.k === "savecoll" ? "canceladd" : "closem"}">Cancel</button><button class="btn bp">Create</button></div></form>`;
// Save to collection, step 1: choose collections. Nothing is saved until Save is pressed.
function savePick(m) {
  const x = byId(m.id),
    sug = suggestColl(x),
    was = S.colls.some((c) => c.items.includes(m.id));
  const row = (c) => {
    const its = collItems(c),
      on = m.picks.includes(c.id);
    return `<label class="crow ${on ? "on" : ""}"><input type="checkbox" data-a="pickcoll" data-c="${c.id}" ${on ? "checked" : ""}><span class="thumbs3 sm">${its
      .slice(0, 2)
      .map((y) => `<i style="background-image:url(${IMG[y.img]})"></i>`)
      .join("")}${its.length ? "" : `<i class="none">${ic("bookmark", 16)}</i>`}</span><span class="crow-t"><b>${collName(c)}</b><small>${nListings(its.length)}${c.ai ? (c.notes[m.id] ? " · Your feedback added" : " · AI learns from your feedback") : ""}</small></span>${!was && sug && c.id === sug.id ? '<span class="sug">Suggested</span>' : ""}</label>`;
  };
  const none = !m.picks.length && !was;
  // Already saved and nothing changed: the main button edits feedback (AI) or just closes.
  const cur = S.colls.filter((c) => c.items.includes(m.id)).map((c) => c.id),
    same = was && cur.length === m.picks.length && cur.every((c) => m.picks.includes(c)),
    hasAi = m.picks.some((c) => coll(c).ai);
  const label = !was ? "Save" : !same ? "Save changes" : hasAi ? "Edit feedback" : "Done";
  return `<h3>${was ? "Saved to collection" : "Save to collection"}</h3><p class="meta">Choose one or more collections for ${esc(x.title)}.</p><div class="crows">${S.colls.map(row).join("")}</div>
 ${m.adding ? collForm() : `<button class="chk" style="width:100%;color:var(--blue);font-weight:600" data-a="addcoll">${ic("plus", 18)} New collection</button>`}
 <div class="mfoot"><button class="btn bs" data-a="closem">Cancel</button><button class="btn bp" data-a="savecolls" ${off(none, "Choose at least one collection.")}>${label}</button></div>`;
}
// Save to collection, step 2 (AI collections only): tell the agent what you like and what you'd change.
function saveFeedback(m) {
  const x = byId(m.id),
    ais = m.picks.map(coll).filter((c) => c && c.ai);
  const chip = (g, k, label, icon) => {
    const on = m[g].includes(k);
    return `<button class="fbchip ${on ? "on" : ""}" data-a="fbchip" data-g="${g}" data-k="${k}" aria-pressed="${on}">${on ? ic("check", 16) : icon ? ic(icon, 16) : ic("plus", 16)}${esc(label)}</button>`;
  };
  const likes = FB_LIKES.filter((f) => f[3](x)),
    wishes = FB_WISHES.filter((f) => f[2](x));
  const any = m.likes.length || m.wishes.length || m.text.trim();
  const top = m.edit
    ? `<div class="fbfor"><img src="${IMG[x.img]}" alt=""><span><b>${esc(x.title)}</b><small>${money(x.price)}/month · in ${ais.map(collName).join(" and ")}</small></span></div>`
    : `<div class="fbdone">${ic("check", 18)}<span>Saved to ${ais.map(collName).join(" and ")}</span><button data-a="undosave">Undo</button></div>`;
  return `${top}
 <h3><span class="spark">${ic("sparkle", 22)}</span>Help your agent find more like this</h3>
 <div class="fbsec"><h4 id="fb_l">What do you like about this listing?</h4><div class="fbchips" role="group" aria-labelledby="fb_l">${likes.map((f) => chip("likes", f[0], f[2], f[1])).join("")}</div></div>
 <div class="fbsec"><h4 id="fb_w">Anything you'd change?</h4><div class="fbchips" role="group" aria-labelledby="fb_w">${wishes.map((f) => chip("wishes", f[0], f[1])).join("")}</div></div>
 <label class="fld"><span>Comments (optional)</span><textarea id="fbtext" data-a="fbtext" maxlength="300" placeholder="Anything you like or don't like? e.g. Love the big windows, but the bedroom is a bit small">${esc(m.text)}</textarea></label>
 <div class="mfoot">${m.edit ? `<button class="btn bs" data-a="closem">Cancel</button>` : `<button class="btn" style="color:var(--blue)" data-a="skipfb">Skip</button>`}<button class="btn bp" data-a="savefb" ${off(!any, m.edit ? "Pick a chip or write a comment." : "Pick a chip or write a comment, or press Skip.")}>${m.edit ? "Save feedback" : "Save with feedback"}</button></div>
 <p class="meta" style="margin-bottom:0">Your agent uses this to improve your results.${m.edit ? "" : " You can edit it anytime in Saved."}</p>`;
}
// What the agent will look for from this one listing's feedback.
const fbPrefs = (m) => prefTopics([{ x: byId(m.id), n: m }]).map((p) => p.label);
// Save to collection, step 3: confirm in the same popup that the agent took the feedback in.
function saveDone(m) {
  const ais = m.picks.map(coll).filter((c) => c && c.ai),
    prefs = fbPrefs(m);
  const pill = (t) => `<span class="fbpill">${esc(t)}</span>`;
  // Compare is offered once one of these collections has 2 or more listings.
  const cc = ais.find((c) => collItems(c).length >= 2);
  const foot = cc
    ? `<div class="mfoot mc"><button class="btn bs" data-a="closem">Done</button><button class="btn bp" data-a="cmpnow" data-c="${cc.id}" data-id="${m.id}" id="fbdonebtn">${ic("compare", 18)} Compare listings in ${esc(cc.name)}</button></div>`
    : `<p class="meta" style="text-align:center;margin:14px 0 0">Save 1 more listing to ${esc(ais[0].name)} to compare them side by side.</p><div class="mfoot mc"><button class="btn bp" data-a="closem" id="fbdonebtn">Done</button></div>`;
  return `<div class="fbok"><div class="fbok-ic">${ic("sparkle", 34)}</div><h3>Got it! Your agent is learning</h3><p>Your feedback was added to ${ais.map(collName).join(" and ")}. Your agent will use it to show you listings that fit better.</p></div>
 <div class="fbsum">${prefs.length ? `<div><h4>Your agent will now look for listings with</h4><div class="fbchips">${prefs.map(pill).join("")}</div></div>` : ""}${m.text.trim() ? `<div><h4>Your comment</h4><q>${esc(m.text.trim())}</q></div>` : ""}</div>
 ${foot}`;
}
// Add to your agent: pick preferences, set a budget, or write anything else.
function addPref(m) {
  const c = coll(m.c),
    have = collPrefs(c).map((p) => p.label);
  const opts = ADD_OPTS.filter((o) => !have.includes(o[1]));
  return `<h3><span class="spark">${ic("sparkle", 22)}</span>Tell your agent what you want</h3><p class="meta">Added to ${collName(c)}. Your agent will use it with your feedback.</p>
 ${opts.length ? `<div class="fbsec"><h4 id="ap_l">Look for listings with</h4><div class="fbchips" role="group" aria-labelledby="ap_l">${opts.map((o) => { const on = m.picks.includes(o[0]); return `<button class="fbchip ${on ? "on" : ""}" data-a="apchip" data-k="${o[0]}" aria-pressed="${on}">${ic(on ? "check" : "plus", 16)}${esc(o[1])}</button>`; }).join("")}</div></div>` : ""}
 <label class="fld"><span>Max monthly rent (optional)</span><input id="apbudget" data-a="apbudget" inputmode="numeric" placeholder="e.g. 1100" value="${esc(m.budget)}"></label>
 <label class="fld"><span>Anything else? (optional)</span><textarea id="aptext" data-a="aptext" maxlength="200" placeholder="e.g. Quiet building, close to a grocery store">${esc(m.text)}</textarea></label>
 <div class="mfoot"><button class="btn bs" data-a="closem">Cancel</button><button class="btn bp" data-a="apsave" ${off(!apAny(m), "Pick something, enter a budget or write a note.")}>Add to agent</button></div>`;
}
const apAny = (m) => m.picks.length || +m.budget > 0 || m.text.trim();
function applicationModal() {
  const custom = !!inboxApplicationDoc(),
    name = S.docs.appName || "Marketplace Rental Application",
    a = S.application || APPLICANTS[0];
  const summary = `<dl class="kv app-kv"><dt>Applicant</dt><dd>Jason Smith</dd><dt>Occupation</dt><dd>${esc(a.occupation || a.job)}</dd><dt>Preferred move-in</dt><dd>${esc(a.moveIn || a.move)}</dd><dt>Income range</dt><dd>${esc(a.income)}</dd><dt>People moving in</dt><dd>${a.people}</dd><dt>Pets</dt><dd>${esc(a.pets)}</dd>${a.submittedAt ? `<dt>Submitted</dt><dd>${esc(a.submittedAt)}</dd>` : ""}</dl>`;
  if (S.docs.app === "Completed")
    return `<div class="app-head"><span class="rdoc-ic">${ic("check", 22)}</span><div><h3>Completed application</h3><p>${esc(name)}</p></div><span class="app-state done">Completed</span></div><div class="app-sheet"><div class="app-sheet-title">${ic("doc", 30)}<span><b>${esc(name)}</b><small>${custom ? "Landlord-provided form" : "Default Marketplace form"}</small></span></div>${summary}</div><div class="mfoot"><button class="btn bp" data-a="closem">Done</button></div>`;
  // Sent but not completed yet: the landlord can only look at what was sent.
  const pending = ["Full name", "Occupation", "Preferred move-in date", "Income range", "People moving in", "Pets"]
    .map((f) => `<dt>${f}</dt><dd class="meta">Waiting for Jason</dd>`)
    .join("");
  return `<div class="app-head"><span class="rdoc-ic">${ic("doc", 22)}</span><div><h3>Rental application</h3><p>${esc(name)}</p></div><span class="app-state wait">Awaiting completion</span></div><div class="proto-note">${ic("info", 17)} Sent to Jason Smith. He fills this out on his side, and you'll get a message in the chat when it's completed.</div><div class="app-sheet"><div class="app-sheet-title">${ic("doc", 30)}<span><b>${esc(name)}</b><small>${custom ? "Landlord-provided form" : "Default Marketplace form"}</small></span></div><dl class="kv app-kv">${pending}</dl></div><div class="mfoot"><button class="btn bp" data-a="closem">Close</button></div>`;
}
function leaseBlockedModal(m) {
  const name = m.applicant,
    listing = inboxListing(),
    hasApplication = S.application && S.application.listingId === listing.id,
    mismatch = hasApplication && S.application.applicant !== name;
  const message = mismatch
    ? `The completed application belongs to ${esc(S.application.applicant)}, so it cannot be used for ${esc(name)}.`
    : `A completed rental application for ${esc(name)} and ${esc(listing.title)} is required before preparing a lease.`;
  const waiting = name === "Jason Smith" && S.docs.app === "Awaiting completion";
  const action =
    name === "Jason Smith" && S.docs.app === "Not sent"
      ? '<button class="btn bp" data-a="sendapp">Send application form</button>'
      : "";
  return `<div class="blocked-lease"><span class="rdoc-ic">${ic("info", 22)}</span><h3>Application required</h3><p>${message}</p>${waiting ? "<p>The application form has been sent. Jason hasn't completed it yet.</p>" : ""}<p class="meta">This prevents information from another applicant or listing being added to the lease.</p><div class="mfoot"><button class="btn bs" data-a="closem">Cancel</button>${action}</div></div>`;
}
const leaseDuration = (months) => leaseTag(+months);
// The application form Priya sent you (the renter). You fill it out; afterwards it's read-only.
const MYAPP_FIELDS = [
  ["name", "Full name", true],
  ["job", "Occupation", true],
  ["move", "Preferred move-in date", true],
  ["income", "Income range", true],
  ["people", "People moving in", true],
  ["pets", "Pets", false],
];
function myAppModal(m) {
  const a = S.myApp,
    head = `<div class="app-head"><span class="rdoc-ic">${ic(a ? "check" : "doc", 22)}</span><div><h3>${a ? "Your application" : "Rental application from Priya Patel"}</h3><p>Marketplace Rental Application</p></div><span class="app-state ${a ? "done" : "wait"}">${a ? "Completed" : "Waiting for you"}</span></div>`,
    title = `<div class="app-sheet-title">${ic("doc", 30)}<span><b>Marketplace Rental Application</b><small>For ${esc(byId("a1").title)} · ${esc(byId("a1").addr)}</small></span></div>`;
  if (a)
    return `${head}<div class="app-sheet">${title}<dl class="kv app-kv">${MYAPP_FIELDS.map(([k, l]) => `<dt>${l}</dt><dd>${esc(a[k] || "None")}</dd>`).join("")}<dt>Submitted</dt><dd>${esc(a.date)}</dd></dl></div><div class="mfoot"><button class="btn bp" data-a="closem">Done</button></div>`;
  const v = m.v || {},
    e = m.err || {};
  const fld = ([k, l, req]) =>
    `<label class="fld ${e[k] ? "bad" : ""}"><span>${l}${req ? '<i class="req" aria-hidden="true">*</i>' : ""}</span><input id="ma_${k}" ${k === "people" ? 'type="number" min="1"' : ""} ${req ? 'aria-required="true"' : ""} autocomplete="off" value="${esc(v[k] || "")}">${e[k] ? `<div class="err">${e[k]}</div>` : ""}</label>`;
  return `${head}<form data-a="myappform"><div class="app-sheet">${title}<p class="meta">Fields marked <i class="req">*</i> are required.</p><div class="app-fields">${MYAPP_FIELDS.map(fld).join("")}</div></div><div class="mfoot"><button type="button" class="btn bs" data-a="closem">Finish later</button><button class="btn bp">Submit application</button></div></form>`;
}
// A lease a landlord sent to you (the renter). You can read it and sign it.
function myLeaseModal(m) {
  const x = byId("a1"),
    signed = S.myLease;
  const sign = signed
    ? `<p class="lease-sign">Tenant signature <span class="signed">${esc(signed.name)}</span></p><p class="meta">Signed ${esc(signed.date)}</p>`
    : `<p class="lease-sign">Tenant signature <span>Awaiting your signature</span></p>`;
  const form = signed
    ? '<div class="mfoot"><button class="btn bp" data-a="closem">Done</button></div>'
    : `<form data-a="signlease" class="sign-box"><label class="fld ${m.err ? "bad" : ""}"><span>Type your full name to sign<i class="req" aria-hidden="true">*</i></span><input id="sl_name" autocomplete="off" aria-required="true" value="${esc(m.name || "")}">${m.err ? `<div class="err">${m.err}</div>` : ""}</label><label class="chk"><input type="checkbox" id="sl_ok" ${m.ok ? "checked" : ""}> I have read the lease and agree to its terms.</label><div class="mfoot"><button type="button" class="btn bs" data-a="closem">Not now</button><button class="btn bp">Sign lease</button></div></form>`;
  return `<div class="lease-head"><span class="rdoc-ic">${ic("doc", 22)}</span><div><h3>Lease from Priya Patel</h3><p>Residential Lease Agreement</p></div><span class="app-state ${signed ? "done" : "wait"}">${signed ? "Signed" : "Awaiting your signature"}</span></div><div class="lease-paper"><div class="lease-paper-title"><h2>Residential Lease Agreement</h2><span>Default Marketplace lease</span></div><p>This agreement is between the landlord <b>Priya Patel</b> and the tenant for the rental property at <b>${esc(x.addr + ", " + x.city)}</b>.</p><dl class="kv"><dt>Monthly rent</dt><dd>${money(x.price)}</dd><dt>Lease start</dt><dd>Jan 1</dd><dt>Lease duration</dt><dd>${esc(leaseDuration(x.lease))}</dd><dt>Utilities</dt><dd>Water included; tenant pays hydro and internet</dd></dl>${sign}</div>${form}`;
}
function leaseModal(m) {
  const l = S.lease,
    sent = m.sent || l.status === "Pending signature";
  if (m.preview) {
    return `<div class="lease-head"><span class="rdoc-ic">${ic("doc", 22)}</span><div><h3>Lease preview</h3><p>${esc(l.templateName)}</p></div><span class="app-state ${sent ? "wait" : ""}">${sent ? "Pending signature" : "Preview"}</span></div><div class="lease-paper"><div class="lease-paper-title"><h2>Residential Lease Agreement</h2><span>${esc(l.custom ? "Landlord-provided template" : "Default Marketplace lease")}</span></div><p>This agreement is between the landlord and <b>${esc(l.tenant)}</b> for the rental property at <b>${esc(l.address)}</b>.</p><dl class="kv"><dt>Monthly rent</dt><dd>${money(l.rent)}</dd><dt>Lease start</dt><dd>${esc(l.start)}</dd><dt>Lease duration</dt><dd>${esc(leaseDuration(l.duration))}</dd><dt>Application source</dt><dd>${esc(S.application.documentName || "Completed rental application")}</dd></dl><p class="lease-sign">Tenant signature <span>Pending</span></p></div><div class="mfoot">${sent ? '<button class="btn bp" data-a="closem">Done</button>' : '<button class="btn bs" data-a="leaseedit">Back to edit</button><button class="btn bp" data-a="confirmlease">Send Lease</button>'}</div>`;
  }
  return `<div class="lease-head"><span class="rdoc-ic">${ic("doc", 22)}</span><div><h3>Prepare lease agreement</h3><p>${esc(l.templateName)}</p></div><span class="app-state">Draft</span></div><div class="lease-source"><span>${ic("check", 17)} Applicant information populated from ${esc(S.application.documentName || "the completed rental application")}</span><small>${l.custom ? "Using landlord-provided lease template" : "Using default Marketplace lease agreement"}</small></div><div class="app-sheet lease-form"><div class="app-sheet-title">${ic("doc", 30)}<span><b>${esc(l.templateName)}</b><small>${l.custom ? "Landlord-provided template" : "Default Marketplace lease"}</small></span></div><div class="app-fields"><label class="fld"><span>Tenant name</span><input data-a="leasefield" data-k="tenant" value="${esc(l.tenant)}" required></label><label class="fld"><span>Property address</span><input data-a="leasefield" data-k="address" value="${esc(l.address)}" required></label><label class="fld"><span>Monthly rent ($)</span><input data-a="leasefield" data-k="rent" type="number" min="1" value="${esc(l.rent)}" required></label><label class="fld"><span>Lease start date</span><input data-a="leasefield" data-k="start" value="${esc(l.start)}" required></label><label class="fld"><span>Lease duration</span><select data-a="leasefield" data-k="duration">${LEASES.map(([v, label]) => `<option value="${v}" ${+l.duration === v ? "selected" : ""}>${label}</option>`).join("")}</select></label></div></div><div class="mfoot"><button class="btn bs" data-a="closem">Cancel</button><button class="btn bs" data-a="leasepreview">Preview</button><button class="btn bp" data-a="confirmlease">Send Lease</button></div>`;
}
function modal() {
  const m = S.modal;
  if (!m) return "";
  let b = "";
  if (m.k === "prompts")
    b = `<h3>${ic("info")} Sample Prompts</h3>${["Can you determine which listing best aligns with my requirements?", "Can you recommend a valid price range for this region?", "Which of these listings have an in-unit washer & dryer?"].map((p) => `<button class="pq" data-a="usep" data-p="${esc(p)}">${esc(p)}</button>`).join("")}`;
  if (m.k === "preset")
    b = `<form data-a="presetform"><h3>Save new preset</h3><label class="fld"><span>Preset name</span><input id="presetname" placeholder="e.g. Furnished near UW" required></label><p class="meta">Saves the filters you've set so you can reapply them in one click.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn bs" data-a="closem">Cancel</button><button class="btn bp">Save preset</button></div></form>`;
  if (m.k === "savecoll")
    b = m.step === "fb" ? saveFeedback(m) : m.step === "done" ? saveDone(m) : savePick(m);
  if (m.k === "addpref") b = addPref(m);
  if (m.k === "loc") b = locModal(m);
  if (m.k === "newctx") b = ctxForm();
  if (m.k === "delcoll") {
    const c = coll(m.c),
      n = collItems(c).length;
    b = `<h3>Delete ${collName(c)}?</h3><p>${n ? `The ${nListings(n)} in it will be removed from this collection. Listings also saved in other collections stay there.` : "This collection is empty."}${c.ai ? " Your agent's feedback and preferences for it will be deleted too." : ""}</p><div class="mfoot"><button class="btn bs" data-a="closem">Cancel</button><button class="btn bdanger" data-a="delcollok" id="delok">${ic("trash", 18)} Delete collection</button></div>`;
  }
  if (m.k === "newcoll") b = `<h3>New collection</h3>${collForm()}`;
  if (m.k === "draft")
    b = `<div style="text-align:center"><div class="ok-ic">${ic("check")}</div><h3 style="justify-content:center">Draft saved</h3><p>You can finish it later from My Listings › Drafted.</p><button class="btn bp" data-a="closem">Keep editing</button> <button class="btn bs" data-a="draftdone">Go to My Listings</button></div>`;
  if (m.k === "applicants")
    b = `<h3>Applicants</h3><div class="apps">${APPLICANTS.map((a, i) => `<div class="appc">${avatar(a.name, i)}<b>${esc(a.name)}</b><br>${verTag(a.name) || '<span class="meta" style="font-size:12px">Not verified</span>'}${i === 0 && S.docs.app === "Completed" ? '<span class="app-state done">Application completed</span>' : ""}<button class="btn bp" data-a="viewapp" data-i="${i}">View Applicant</button><button class="btn bs" data-a="sendlease" data-n="${esc(a.name)}">Send Lease</button></div>`).join("")}</div>`;
  if (m.k === "app") {
    const base = APPLICANTS[m.i],
      a = m.i === 0 && S.application ? Object.assign({}, base, { job: S.application.occupation, move: S.application.moveIn, income: S.application.income, people: S.application.people, pets: S.application.pets }) : base;
    b = `<h3>${avatar(a.name, m.i)} ${esc(a.name)} ${verTag(a.name)}</h3><dl class="kv"><dt>Occupation</dt><dd>${esc(a.job)}</dd><dt>Move-in date</dt><dd>${esc(a.move)}</dd><dt>Income</dt><dd>${esc(a.income)}</dd><dt>People</dt><dd>${a.people}</dd><dt>Pets</dt><dd>${esc(a.pets)}</dd><dt>Identity</dt><dd>${isVerified(a.name) ? "Verified" : "Not verified"}</dd></dl>${m.i === 0 && S.docs.app === "Completed" ? '<button class="btn bs app-view" data-a="viewapplication">View completed application</button>' : ""}<div style="display:flex;gap:8px;margin-top:16px"><button class="btn bs" data-a="applicants">Back to applicants</button><button class="btn bp" data-a="sendlease" data-n="${esc(a.name)}">Send Lease</button></div>`;
  }
  if (m.k === "application") b = applicationModal();
  if (m.k === "leaseblocked") b = leaseBlockedModal(m);
  if (m.k === "leaseprep") b = leaseModal(m);
  if (m.k === "mylease") b = myLeaseModal(m);
  if (m.k === "myapp") b = myAppModal(m);
  if (m.k === "docpreview") {
    const d = S.nl && S.nl[m.doc];
    b = `<div class="doc-preview"><div class="doc-preview-page">${ic("doc", 58)}<b>${esc(d ? d.name : "Document")}</b><small>Document preview</small></div><p class="meta">Check that this is the right document before publishing.</p><button class="btn bp" data-a="closem">Done</button></div>`;
  }
  return `<div class="scrim" data-a="scrim"><div class="modal ${m.k === "loc" ? "loc" : ["application", "leaseprep", "mylease", "myapp"].includes(m.k) ? "application" : ""}" role="dialog" aria-modal="true"${m.k === "loc" ? ' aria-label="Change location"' : ""}><button class="xbtn" data-a="closem" aria-label="Close">${ic("x")}</button>${b}</div></div>`;
}
