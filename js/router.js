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
  document.getElementById("app").innerHTML = `<div class="hdr">${topbar()}${unverifiedBanner()}</div>` + body;
  setHeaderHeight();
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
// Pages size their sticky columns to the space below the header (top bar plus the verify banner).
function setHeaderHeight() {
  const h = document.querySelector(".hdr");
  if (h) document.documentElement.style.setProperty("--hh", h.offsetHeight + "px");
}
window.addEventListener("resize", setHeaderHeight);
function go(v) {
  // Coming back from the comparison table keeps the current selection.
  if (v === "select" && S.view !== "compare") S.sel = [];
  // Leaving the inbox counts as having read Jason's new message.
  if (S.view === "inbox" && v !== "inbox") S.jasonNew = false;
  if (v === "inbox") {
    // The unread badge moves from the Messages icon onto Jason's row in the list.
    if (!S.inboxRead) {
      S.jasonNew = true;
      S.conv = 0;
    }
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
const inboxLeaseDoc = () => {
  const x = inboxListing();
  return x && x.src ? x.src.leaseDoc : null;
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
  scheduleApplicantReply();
}
// You (as the renter) submit the application Priya sent. She reviews it and sends the lease.
function submitMyApp(v) {
  const th = convThread(CONVS.findIndex((c) => c.landlord)),
    date = new Date().toLocaleDateString("en-CA");
  S.myApp = Object.assign({ date }, v);
  th.push({ sys: "You completed the application " + date }, { me: 1, t: "I just submitted the application!" });
  S.modal = null;
  render();
  toast("Application sent to Priya.");
  setTimeout(() => {
    th.push(
      { t: "Thanks! I've reviewed it and everything looks great. Happy to offer you the unit." },
      { t: "Here is the lease agreement. Please review it and sign when you're ready." },
      { doc: "Residential Lease Agreement", kind: "mylease", them: 1 },
    );
    S.myLeaseSent = true;
    if (S.view === "inbox") render();
    toast("Priya sent you a lease.");
  }, 3000);
}
// You (as the renter) sign the lease Priya sent. She replies a moment later.
function signMyLease(name) {
  const i = CONVS.findIndex((c) => c.landlord),
    th = convThread(i),
    date = new Date().toLocaleDateString("en-CA");
  S.myLease = { name, date };
  th.push({ sys: "You signed the lease " + date });
  S.modal = null;
  render();
  toast("Lease signed. Priya will be notified.");
  setTimeout(() => {
    th.push({ t: "Thank you! Welcome home. I'll send move-in details closer to January 1st." });
    if (S.view === "inbox") render();
  }, 2500);
}
// The landlord only sends the form. Jason fills it out on his side a few seconds later,
// so the lease step can still be shown in the prototype.
let appTimer = null;
function scheduleApplicantReply(delay = 4000) {
  clearTimeout(appTimer);
  if (S.docs.app !== "Awaiting completion" || !S.thread) return;
  const listingId = S.inboxListingId;
  appTimer = setTimeout(() => {
    if (S.docs.app !== "Awaiting completion" || S.inboxListingId !== listingId || !S.thread) return;
    const a = APPLICANTS[0];
    S.application = {
      listingId,
      applicant: a.name,
      occupation: a.job,
      moveIn: a.move,
      income: a.income,
      people: a.people,
      pets: a.pets,
      documentName: S.docs.appName,
      submittedAt: new Date().toLocaleDateString("en-CA"),
    };
    S.docs.app = "Completed";
    S.thread.push(
      { sys: "Application form completed " + S.application.submittedAt },
      { t: "I submitted the application. I would like to move forward if the unit is available." },
    );
    // Flag the new message if Jason's conversation isn't the one on screen.
    if (S.view !== "inbox") S.inboxRead = false;
    else if (S.conv) S.jasonNew = true;
    save();
    render();
    toast("Jason completed the application form.");
  }, delay);
}
function prepareLease(name) {
  const listing = inboxListing(),
    validApplication =
      S.docs.app === "Completed" &&
      S.application &&
      S.application.applicant === name &&
      S.application.listingId === listing.id;
  if (!validApplication) {
    S.modal = { k: "leaseblocked", applicant: name };
    render();
    return;
  }
  const custom = inboxLeaseDoc(),
    existing = S.lease && S.lease.listingId === listing.id && S.lease.applicant === name;
  if (existing && S.lease.status === "Pending signature") {
    S.modal = { k: "leaseprep", preview: true, sent: true };
    render();
    return;
  }
  if (!existing)
    S.lease = {
      listingId: listing.id,
      applicant: name,
      tenant: S.application.applicant,
      address: listing.addr,
      rent: String(listing.price),
      start: S.application.moveIn,
      duration: String(listing.lease),
      templateName: custom ? custom.name : "Marketplace Standard Lease Agreement",
      custom: !!custom,
      status: "Draft",
    };
  save();
  S.modal = { k: "leaseprep", preview: false };
  render();
}
function sendPreparedLease() {
  const listing = inboxListing();
  if (
    !S.lease ||
    !S.application ||
    S.application.listingId !== listing.id ||
    S.application.applicant !== S.lease.applicant
  ) {
    S.modal = { k: "leaseblocked", applicant: S.lease ? S.lease.applicant : "Jason Smith" };
    render();
    return;
  }
  const required = [S.lease.tenant, S.lease.address, S.lease.rent, S.lease.start, S.lease.duration];
  if (required.some((v) => !String(v).trim()) || !(+S.lease.rent > 0)) {
    S.modal = { k: "leaseprep", preview: false };
    render();
    toast("Complete all lease fields before sending.");
    return;
  }
  if (!S.thread) S.thread = THREAD0();
  S.lease.status = "Pending signature";
  S.lease.sentAt = new Date().toLocaleDateString("en-CA");
  S.thread.push(
    { doc: S.lease.templateName, kind: "lease" },
    { sys: "Lease sent to " + S.lease.tenant + " for signature" },
  );
  S.docs.lease = "Pending signature";
  S.docs.leaseName = S.lease.templateName;
  S.modal = null;
  S.overlay = null;
  S.inboxRead = true;
  S.view = "inbox";
  save();
  render();
  toast("Lease sent to " + S.lease.tenant + " by DM.");
}
