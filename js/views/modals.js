/* Modal dialogs: unverified error, sample prompts, save preset, draft saved, applicants. */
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
