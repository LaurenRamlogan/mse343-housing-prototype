/* render() draws the current view; go() switches views; shared actions like search and send lease. */
const MARKET = ["home", "saved", "agent", "select", "compare", "my"];
function render() {
  hideTip();
  const ae = document.activeElement,
    fid = ae && ae.id,
    pos = ae && ae.selectionStart;
  let body;
  if (MARKET.includes(S.view))
    body = `<div class="wrap">${sidebar()}<main class="main">${S.view === "home" ? vHome() : S.view === "compare" ? vCompare() : S.view === "my" ? vMy() : S.view === "select" ? vSelect() : S.view === "agent" ? vAgent() : vSaved()}</main></div>`;
  else
    body = {
      privacy: vPrivacy,
      verify: vVerify,
      face: vFace,
      verified: vVerified,
      newl: vNew,
      preview: vPreviewPub,
      published: vPublished,
      inbox: vInbox,
    }[S.view]();
  document.getElementById("app").innerHTML = topbar() + unverifiedBanner() + body;
  document.getElementById("layer").innerHTML = overlay() + modal() + '<div id="toastbox"></div>';
  document.body.style.overflow = S.overlay || S.modal ? "hidden" : "";
  if (S.modal && S.modal.k === "loc") locMount(); // start the street map in the location popup
  if (fid) {
    const el = document.getElementById(fid);
    if (el) {
      el.focus();
      try {
        if (pos != null) el.setSelectionRange(pos, pos);
      } catch (e) {}
    }
  }
  const ms = document.getElementById("msgs") || document.getElementById("tms");
  if (ms) ms.scrollTop = ms.scrollHeight;
}
function go(v) {
  // Coming back from the comparison table keeps the current selection.
  if (v === "select" && S.view !== "compare") S.sel = [];
  if (v === "inbox") {
    S.inboxRead = true;
    if (!S.thread) S.thread = THREAD0();
  }
  if (v === "newl" && !S.nl) S.nl = blankNL();
  S.view = v;
  S.pop = null;
  S.overlay = null;
  S.modal = null;
  render();
  window.scrollTo(0, 0);
}
function runSearch(q) {
  q = q.trim();
  S.q = q;
  S.applied = q;
  if (q) {
    S.recent = [q].concat(S.recent.filter((r) => r.toLowerCase() !== q.toLowerCase())).slice(0, 5);
    save();
  }
  S.pop = null;
  render();
}
const inboxListing = () => byId(S.inboxListingId) || S.mine[0] || MINE0[0];
const inboxApplicationDoc = () => {
  const x = inboxListing();
  return x && x.src ? x.src.applicationDoc : null;
};
function sendApplication() {
  const custom = inboxApplicationDoc(),
    name = custom ? custom.name : "Marketplace Rental Application";
  S.thread.push({ doc: name, kind: "application" });
  S.docs.app = "Awaiting completion";
  S.docs.appName = name;
  S.application = null;
  save();
  render();
  toast(custom ? "Custom application sent to Jason." : "Application form sent to Jason.");
}
function sendLease(name) {
  S.modal = null;
  S.overlay = null;
  S.inboxRead = true;
  if (!S.thread) S.thread = THREAD0();
  if (S.docs.app !== "Completed") {
    S.thread.push(
      { doc: "Application Form" },
      { sys: "Application form completed " + new Date().toLocaleDateString("en-CA") },
      { t: "I would like to move forward with the unit if it is available" },
    );
    S.docs.app = "Completed";
  }
  S.thread.push({ doc: "Lease Agreement" });
  S.docs.lease = "Pending signature";
  S.view = "inbox";
  render();
  toast("Lease sent to " + name + " by DM.");
}
