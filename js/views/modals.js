/* Modal dialogs: unverified error, sample prompts, save preset, draft saved, applicants. */
// Name field for a new collection (used on its own and inside "Save to collection").
const collForm = () =>
  `<form data-a="collform" style="margin-top:8px"><label class="fld"><span>Collection name</span><input id="collname" placeholder="e.g. Toronto Fall 2027" maxlength="40" required></label><label class="chk" style="padding-left:0"><input type="checkbox" id="collai"><span><span class="spark">${ic("sparkle", 21)}</span>Make this an AI collection</span></label><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn bs" data-a="${S.modal.k === "savecoll" ? "canceladd" : "closem"}">Cancel</button><button class="btn bp">Create</button></div></form>`;
function modal() {
  const m = S.modal;
  if (!m) return "";
  let b = "";
  if (m.k === "unverified")
    b = `<div style="text-align:center;padding:10px 0"><h3 style="justify-content:center;color:var(--red);font-size:26px">Error</h3><p>Your account isn't verified. Verify your identity to view listing details and contact sellers.</p><button class="btn" style="background:var(--red);color:#fff;height:42px" data-a="goverify">Verify Account</button></div>`;
  if (m.k === "prompts")
    b = `<h3>${ic("info")} Sample Prompts</h3>${["Can you determine which listing best aligns with my requirements?", "Can you recommend a valid price range for this region?", "Which of these listings have an in-unit washer & dryer?"].map((p) => `<button class="pq" data-a="usep" data-p="${esc(p)}">${esc(p)}</button>`).join("")}`;
  if (m.k === "preset")
    b = `<form data-a="presetform"><h3>Save new preset</h3><label class="fld"><span>Preset name</span><input id="presetname" placeholder="e.g. Furnished near UW" required></label><p class="meta">Saves the filters you've set so you can reapply them in one click.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn bs" data-a="closem">Cancel</button><button class="btn bp">Save preset</button></div></form>`;
  if (m.k === "savecoll")
    b = `<h3>Save to collection</h3><p class="meta">Choose one or more collections.</p>${S.colls.map((c) => `<label class="chk"><input type="checkbox" id="cc_${c.id}" data-a="togcoll" data-c="${c.id}" data-id="${m.id}" ${c.items.includes(m.id) ? "checked" : ""}><span style="flex:1">${collName(c)}</span><small class="meta" style="margin:0">${nListings(collItems(c).length)}</small></label>`).join("")}
 ${m.adding ? collForm() : `<button class="chk" style="width:100%;color:var(--blue);font-weight:600" data-a="addcoll">${ic("plus", 18)} New collection</button>`}
 <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn bp" data-a="closem">Done</button></div>`;
  if (m.k === "newcoll") b = `<h3>New collection</h3>${collForm()}`;
  if (m.k === "draft")
    b = `<div style="text-align:center"><div class="ok-ic">${ic("check")}</div><h3 style="justify-content:center">Draft saved</h3><p>You can finish it later from My Listings › Drafted.</p><button class="btn bp" data-a="closem">Keep editing</button> <button class="btn bs" data-a="draftdone">Go to My Listings</button></div>`;
  if (m.k === "applicants")
    b = `<h3>Applicants</h3><div class="apps">${APPLICANTS.map((a, i) => `<div class="appc">${avatar(a.name, i)}<b>${esc(a.name)}</b><br><span class="ver">${ic("check", 12)} ID verified</span><button class="btn bp" data-a="viewapp" data-i="${i}">View Applicant</button><button class="btn bs" data-a="sendlease" data-n="${esc(a.name)}">Send Lease</button></div>`).join("")}</div>`;
  if (m.k === "app") {
    const a = APPLICANTS[m.i];
    b = `<h3>${avatar(a.name, m.i)} ${esc(a.name)}</h3><dl class="kv"><dt>Occupation</dt><dd>${esc(a.job)}</dd><dt>Move-in date</dt><dd>${esc(a.move)}</dd><dt>Income</dt><dd>${esc(a.income)}</dd><dt>People</dt><dd>${a.people}</dd><dt>Pets</dt><dd>${esc(a.pets)}</dd><dt>Identity</dt><dd>Verified</dd></dl><div style="display:flex;gap:8px;margin-top:16px"><button class="btn bs" data-a="applicants">Back to applicants</button><button class="btn bp" data-a="sendlease" data-n="${esc(a.name)}">Send Lease</button></div>`;
  }
  return `<div class="scrim" data-a="scrim"><div class="modal" role="dialog" aria-modal="true"><button class="xbtn" data-a="closem" aria-label="Close">${ic("x")}</button>${b}</div></div>`;
}
