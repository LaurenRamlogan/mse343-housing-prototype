/* Inbox: conversation with an applicant, application form and lease documents. */
function vInbox() {
  const listing = inboxListing(),
    listingLabel = listing ? listing.title.replace(" Apartment", "") : "2 Bed 1 Bath";
  const convs = CONVS.map((c, i) => (i === 0 ? Object.assign({}, c, { listing: listingLabel }) : c));
  const ci = S.conv || 0,
    cur = convs[ci],
    first = cur.name.split(" ")[0];
  const D = S.docs;
  const appButton =
    D.app === "Not sent"
      ? '<button class="btn bp" data-a="sendapp">Send Application Form</button>'
      : `<button class="btn bs" data-a="viewapplication">${D.app === "Completed" ? "View completed application" : "View sent form"}</button>`;
  const leaseButton =
    D.lease === "Not sent"
      ? '<button class="btn bp" data-a="sendlease" data-n="Jason Smith">Prepare and Send Lease</button>'
      : '<button class="btn bs" data-a="viewlease">View sent lease</button>';
  return `<div class="ib"><div class="cl"><div class="clh"><div class="crumb"><button class="crumbl" data-a="go" data-v="home">Housing</button> › Messaging</div><h1><button class="ibback" data-a="go" data-v="home" aria-label="Back to Housing">${ic("back", 22)}</button>Messaging Inbox</h1></div>${convs.map((c, i) => convRow(c, i, ci)).join("")}</div>
 <div class="thr"><div class="hd">${avatar(cur.name, ci)}<div><b>${esc(first)} · ${esc(cur.listing)}</b> ${verTag(cur.name)}<br><small class="meta">Active ${cur.ago} ago</small></div></div><div class="ms" id="tms">${convThread(ci).map((m) => (m.sys ? `<div class="sys">${esc(m.sys)}</div>` : m.doc ? `<button class="docb ${m.them ? "them" : ""}" ${m.kind === "application" ? 'data-a="viewapplication"' : m.kind === "lease" ? 'data-a="viewlease"' : m.kind === "mylease" ? 'data-a="viewmylease"' : m.kind === "myapp" ? 'data-a="viewmyapp"' : ""}><div class="pg"></div><div><span><span title="${esc(m.doc)}">${esc(m.doc)}</span><small>${m.kind === "application" ? esc(D.app) : m.kind === "lease" ? esc(D.lease) : m.kind === "mylease" ? myLeaseStatus() : m.kind === "myapp" ? myAppStatus() : "Document sent"}</small></span><span class="pdf">${m.doc.toLowerCase().endsWith(".docx") ? "DOCX" : "PDF"}</span></div></button>` : `<div class="bub ${m.me ? "me" : ""}" ${m.me ? "" : 'style="align-self:flex-start"'}>${esc(m.t)}</div>`)).join("")}</div>
 <form class="compose" data-a="dmform"><input id="dmin" placeholder="Aa" aria-label="Message ${esc(first)}" autocomplete="off"><button class="send" aria-label="Send">${ic("up", 22)}</button></form></div>
 ${ci === 0 ? jasonPanel(D, appButton, leaseButton) : cur.landlord ? landlordPanel(cur, ci) : otherPanel(cur, ci)}</div>`;
}
// Details panel for Jason: the live application, tour and lease documents.
const jasonPanel = (D, appButton, leaseButton) => `<div class="dp"><div class="who">${avatar("Jason Smith", 0)}<h3 style="margin:4px 0">Jason Smith</h3><span class="ver">${ic("lock", 12)} End-to-end encrypted</span> ${verTag("Jason Smith")}<div class="qa"><button data-a="dev" data-w="Viewing profiles"><span>${ic("group", 22)}</span>Profile</button><button data-a="mute" aria-pressed="${!!S.muted}"><span>${ic(S.muted ? "bellOff" : "bellf", 22)}</span>${S.muted ? "Unmute" : "Mute"}</button></div></div><h3>Documents</h3>
 <div class="dk"><b>Application Form</b>${D.appName ? `<span class="dk-file">${ic("doc", 16)} ${esc(D.appName)}</span>` : ""}<small class="docstatus ${D.app === "Completed" ? "done" : D.app === "Awaiting completion" ? "wait" : ""}">${D.app}</small>${appButton}</div>
 <div class="dk"><b>Tour</b><small>${D.tour}</small><br><button class="btn bs" data-a="dev" data-w="Tour scheduling">Schedule tour</button></div>
 <div class="dk"><b>Lease</b>${D.leaseName ? `<span class="dk-file">${ic("doc", 16)} ${esc(D.leaseName)}</span>` : ""}<small class="docstatus ${D.lease === "Pending signature" ? "wait" : ""}">${D.lease}</small>${leaseButton}</div></div>`;
// Details panel for the other conversations: same layout, documents not started yet.
const otherPanel = (c, i) => {
  const f = c.name.split(" ")[0];
  return `<div class="dp"><div class="who">${avatar(c.name, i)}<h3 style="margin:4px 0">${esc(c.name)}</h3><span class="ver">${ic("lock", 12)} End-to-end encrypted</span> ${verTag(c.name)}<div class="qa"><button data-a="dev" data-w="Viewing profiles"><span>${ic("group", 22)}</span>Profile</button><button data-a="mute" aria-pressed="${!!S.muted}"><span>${ic(S.muted ? "bellOff" : "bellf", 22)}</span>${S.muted ? "Unmute" : "Mute"}</button></div></div><h3>Documents</h3>
 <div class="dk"><b>Application Form</b><small class="docstatus">Not sent</small><button class="btn bp" data-a="dev" data-w="Sending documents to ${esc(f)}">Send Application Form</button></div>
 <div class="dk"><b>Tour</b><small>No tour scheduled</small><br><button class="btn bs" data-a="dev" data-w="Tour scheduling">Schedule tour</button></div>
 <div class="dk"><b>Lease</b><small class="docstatus">Not sent</small><button class="btn bp" data-a="dev" data-w="Sending documents to ${esc(f)}">Prepare and Send Lease</button></div></div>`;
};
// Details panel for a chat where you are the renter and the landlord sent you a lease.
const myLeaseStatus = () => (S.myLease ? "Signed " + S.myLease.date : "Awaiting your signature");
const myAppStatus = () => (S.myApp ? "Completed by you " + S.myApp.date : "Waiting for you to complete");
const landlordPanel = (c, i) =>
  `<div class="dp"><div class="who">${avatar(c.name, i)}<h3 style="margin:4px 0">${esc(c.name)}</h3><span class="ver">${ic("lock", 12)} End-to-end encrypted</span> ${verTag(c.name)}<div class="qa"><button data-a="dev" data-w="Viewing profiles"><span>${ic("group", 22)}</span>Profile</button><button data-a="mute" aria-pressed="${!!S.muted}"><span>${ic(S.muted ? "bellOff" : "bellf", 22)}</span>${S.muted ? "Unmute" : "Mute"}</button></div></div><h3>Documents</h3>
 <div class="dk"><b>Application Form</b><span class="dk-file">${ic("doc", 16)} Marketplace Rental Application</span><small class="docstatus ${S.myApp ? "done" : "wait"}">${myAppStatus()}</small><button class="btn ${S.myApp ? "bs" : "bp"}" data-a="viewmyapp">${S.myApp ? "View your application" : "Fill out application"}</button></div>
 <div class="dk"><b>Tour</b><small>Toured Nov 20</small></div>
 <div class="dk"><b>Lease</b>${S.myLeaseSent ? `<span class="dk-file">${ic("doc", 16)} Residential Lease Agreement</span><small class="docstatus ${S.myLease ? "signed" : "wait"}">${myLeaseStatus()}</small><button class="btn ${S.myLease ? "bs" : "bp"}" data-a="viewmylease">${S.myLease ? "View signed lease" : "Review and sign"}</button>` : "<small>Not sent yet</small>"}</div></div>`;
// One row in the conversation list. Unread rows get a bold preview and a blue dot.
function convRow(c, i, ci) {
  const th = convThread(i),
    last = th[th.length - 1] || {};
  const preview = last.t
    ? (last.me ? "You: " : "") + last.t
    : last.doc
      ? (last.them ? "Sent you " : "You sent ") + last.doc
      : last.sys || "";
  const unread = i === 0 && S.jasonNew;
  return `<button class="cv ${i === ci ? "on" : ""} ${unread ? "new" : ""}" data-a="openconv" data-i="${i}">${avatar(c.name, i)}<span style="flex:1;min-width:0"><b>${esc(c.name.split(" ")[0])} · ${esc(c.listing)}</b><small>${esc(preview)} · ${c.ago}</small></span>${unread ? '<span class="cvdot" aria-label="Unread message"></span>' : ""}</button>`;
}
// Messages for conversation i. Jason's thread is saved; the others last until the page reloads.
function convThread(i) {
  if (i === 0) return S.thread || THREAD0();
  if (!S.threads) S.threads = {};
  if (!S.threads[i]) S.threads[i] = CONVS[i].msgs.map((m) => Object.assign({}, m));
  return S.threads[i];
}
const CONVS = [
  { name: "Jason Smith", listing: "2 Bed 1 Bath", ago: "2h" },
  {
    name: "Troy Bolton",
    listing: "2 Bed 1 Bath",
    ago: "2h",
    msgs: [
      { t: "Hey! Is the 2 bed still open for January?" },
      { me: 1, t: "It is! Are you a student?" },
      { t: "Yep, at UW. Are there quiet hours in the building?" },
      { me: 1, t: "Quiet hours are 11pm to 7am on weeknights." },
      { t: "Wildcats, dorm hours" },
    ],
  },
  {
    name: "Stefan Ivanov",
    listing: "2 Bed 1 Bath",
    ago: "2h",
    msgs: [
      { t: "Hi, does the unit come furnished?" },
      { me: 1, t: "Yes, fully furnished. Some of the pieces are antiques." },
      { t: "I like the 1867 furniture" },
    ],
  },
  {
    name: "Hermione Granger",
    listing: "2 Bed 1 Bath",
    ago: "6h",
    msgs: [
      { t: "Hello! My friends and I are looking for a place for the fall term." },
      { t: "Can this apartment fit 3 people?" },
    ],
  },
  {
    name: "Belmont Reyes",
    listing: "2 Bed 1 Bath",
    ago: "12h",
    msgs: [
      { t: "Is parking included with the unit?" },
      { me: 1, t: "One spot is included, and a second is $50 a month." },
      { t: "Perfect, that's awesome. Thank you so much!" },
    ],
  },
  {
    name: "Beau Laurent",
    listing: "2 Bed 1 Bath",
    ago: "12h",
    msgs: [
      { t: "Could I come see the place this weekend?" },
      { me: 1, t: "Sure, how about Saturday at 2pm?" },
      { t: "Awesome dude! Let's do it" },
    ],
  },
  // You are the renter here: Priya is the landlord and has sent you a lease.
  {
    name: "Priya Patel",
    listing: "2 Beds 2 Baths",
    landlord: true,
    ago: "1d",
    msgs: [
      { me: 1, t: "Hi Priya! Is the 2 bedroom still available for January?" },
      { t: "Yes it is! I'd be happy to have you apply." },
      { t: "Here is the application form. Fill it out whenever you get a chance." },
      { doc: "Marketplace Rental Application", kind: "myapp", them: 1 },
    ],
  },
];
const THREAD0 = () => [
  { t: "Hi, I am interested in your place. Is it still available?" },
  { me: 1, t: "Yes, when would you be interested in renting it?" },
  { t: "Starting December 1st." },
  { me: 1, t: "Cool, I will send over an application form." },
  { t: "Perfect, that sounds great. I can fill it out tonight." },
];
