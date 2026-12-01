/* Inbox: conversation with an applicant, application form and lease documents. */
function vInbox() {
  const listing = inboxListing(),
    listingLabel = listing ? listing.title.replace(" Apartment", "") : "2 Bed 1 Bath";
  const convs = [
    ["Jason Smith", listingLabel, "Perfect, that sounds great. I can…", "2h"],
    ["Troy Bolton", "2 Bed 1 Bath", "Wildcats, dorm hours", "2h"],
    ["Stefan Ivanov", "2 Bed 1 Bath", "I like the 1867 furniture", "2h"],
    ["Hermione Granger", "2 Bed 1 Bath", "Can this apartment fit 3 people?", "6h"],
    ["Belmont Reyes", "2 Bed 1 Bath", "Perfect, that's awesome. Thank…", "12h"],
    ["Beau Laurent", "2 Bed 1 Bath", "Awesome dude! Let's do it", "12h"],
  ];
  const t = S.thread;
  const D = S.docs;
  const appButton =
    D.app === "Not sent"
      ? '<button class="btn bp" data-a="sendapp">Send Application Form</button>'
      : `<button class="btn bs" data-a="viewapplication">${D.app === "Completed" ? "View completed application" : "Preview and complete"}</button>`;
  const leaseButton =
    D.lease === "Not sent"
      ? '<button class="btn bp" data-a="sendlease" data-n="Jason Smith">Prepare and Send Lease</button>'
      : '<button class="btn bs" data-a="viewlease">View sent lease</button>';
  return `<div class="ib"><div class="cl"><div class="clh"><div class="crumb"><button class="crumbl" data-a="go" data-v="home">Housing</button> › Messaging</div><h1><button class="ibback" data-a="go" data-v="home" aria-label="Back to Housing">${ic("back", 22)}</button>Messaging Inbox</h1></div>${convs.map((c, i) => `<button class="cv ${i === 0 ? "on" : ""}" ${i ? `data-a="dev" data-w="This conversation"` : ""}>${avatar(c[0], i)}<span style="flex:1"><b>${esc(c[0].split(" ")[0])} · ${c[1]}</b><small>${esc(i === 0 && t.length ? t[t.length - 1].t || "Document sent" : c[2])} · ${c[3]}</small></span></button>`).join("")}</div>
 <div class="thr"><div class="hd">${avatar("Jason Smith", 0)}<div><b>Jason · ${esc(listingLabel)}</b> ${verTag("Jason Smith")}<br><small class="meta">Active 2h ago</small></div></div><div class="ms" id="tms">${t.map((m) => (m.sys ? `<div class="sys">${esc(m.sys)}</div>` : m.doc ? `<button class="docb" ${m.kind === "application" ? 'data-a="viewapplication"' : m.kind === "lease" ? 'data-a="viewlease"' : ""}><div class="pg"></div><div><span><span title="${esc(m.doc)}">${esc(m.doc)}</span><small>${m.kind === "application" ? esc(D.app) : m.kind === "lease" ? esc(D.lease) : "Document sent"}</small></span><span class="pdf">${m.doc.toLowerCase().endsWith(".docx") ? "DOCX" : "PDF"}</span></div></button>` : `<div class="bub ${m.me ? "me" : ""}" ${m.me ? "" : 'style="align-self:flex-start"'}>${esc(m.t)}</div>`)).join("")}</div>
 <form class="compose" data-a="dmform"><input id="dmin" placeholder="Aa" aria-label="Message Jason" autocomplete="off"><button class="send" aria-label="Send">${ic("up", 22)}</button></form></div>
 <div class="dp"><div class="who">${avatar("Jason Smith", 0)}<h3 style="margin:4px 0">Jason Smith</h3><span class="ver">${ic("lock", 12)} End-to-end encrypted</span> ${verTag("Jason Smith")}<div class="qa"><button data-a="dev" data-w="Viewing profiles"><span>${ic("group", 22)}</span>Profile</button><button data-a="mute" aria-pressed="${!!S.muted}"><span>${ic(S.muted ? "bellOff" : "bellf", 22)}</span>${S.muted ? "Unmute" : "Mute"}</button></div></div><h3>Documents</h3>
 <div class="dk"><b>Application Form</b>${D.appName ? `<span class="dk-file">${ic("doc", 16)} ${esc(D.appName)}</span>` : ""}<small class="docstatus ${D.app === "Completed" ? "done" : D.app === "Awaiting completion" ? "wait" : ""}">${D.app}</small>${appButton}</div>
 <div class="dk"><b>Tour</b><small>${D.tour}</small><br><button class="btn bs" data-a="dev" data-w="Tour scheduling">Schedule tour</button></div>
 <div class="dk"><b>Lease</b>${D.leaseName ? `<span class="dk-file">${ic("doc", 16)} ${esc(D.leaseName)}</span>` : ""}<small class="docstatus ${D.lease === "Pending signature" ? "wait" : ""}">${D.lease}</small>${leaseButton}</div></div></div>`;
}
const THREAD0 = () => [
  { t: "Hi, I am interested in your place. Is it still available?" },
  { me: 1, t: "Yes, when would you be interested in renting it?" },
  { t: "Starting December 1st." },
  { me: 1, t: "Cool, I will send over an application form." },
];
