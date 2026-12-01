/* Inbox: conversation with an applicant, application form and lease documents. */
function vInbox() {
  const convs = [
    ["Jason Smith", "2 Bed 1 Bath", "Perfect, that sounds great. I can…", "2h"],
    ["Troy Bolton", "2 Bed 1 Bath", "Wildcats, dorm hours", "2h"],
    ["Stefan Ivanov", "2 Bed 1 Bath", "I like the 1867 furniture", "2h"],
    ["Hermione Granger", "2 Bed 1 Bath", "Can this apartment fit 3 people?", "6h"],
    ["Belmont Reyes", "2 Bed 1 Bath", "Perfect, that's awesome. Thank…", "12h"],
    ["Beau Laurent", "2 Bed 1 Bath", "Awesome dude! Let's do it", "12h"],
  ];
  const t = S.thread;
  const D = S.docs;
  return `<div class="ib"><div class="cl"><div class="clh"><div class="crumb"><button class="crumbl" data-a="go" data-v="home">Housing</button> › Messaging</div><h1><button class="ibback" data-a="go" data-v="home" aria-label="Back to Housing">${ic("back", 22)}</button>Messaging Inbox</h1></div>${convs.map((c, i) => `<button class="cv ${i === 0 ? "on" : ""}" ${i ? `data-a="dev" data-w="This conversation"` : ""}>${avatar(c[0], i)}<span style="flex:1"><b>${esc(c[0].split(" ")[0])} · ${c[1]}</b><small>${esc(i === 0 && t.length ? t[t.length - 1].t || "Document sent" : c[2])} · ${c[3]}</small></span></button>`).join("")}</div>
 <div class="thr"><div class="hd">${avatar("Jason Smith", 0)}<div><b>Jason · 2 Bed 1 Bath</b> ${verTag("Jason Smith")}<br><small class="meta">Active 2h ago</small></div></div><div class="ms" id="tms">${t.map((m) => (m.sys ? `<div class="sys">${esc(m.sys)}</div>` : m.doc ? `<div class="docb"><div class="pg"></div><div>${esc(m.doc)}<span class="pdf">PDF</span></div></div>` : `<div class="bub ${m.me ? "me" : ""}" ${m.me ? "" : 'style="align-self:flex-start"'}>${esc(m.t)}</div>`)).join("")}</div>
 <form class="compose" data-a="dmform"><input id="dmin" placeholder="Aa" aria-label="Message Jason" autocomplete="off"><button class="send" aria-label="Send">${ic("up", 22)}</button></form></div>
 <div class="dp"><div class="who">${avatar("Jason Smith", 0)}<h3 style="margin:4px 0">Jason Smith</h3><span class="ver">${ic("lock", 12)} End-to-end encrypted</span> ${verTag("Jason Smith")}<div class="qa"><button data-a="dev" data-w="Viewing profiles"><span>${ic("group", 22)}</span>Profile</button><button data-a="mute" aria-pressed="${!!S.muted}"><span>${ic(S.muted ? "bellOff" : "bellf", 22)}</span>${S.muted ? "Unmute" : "Mute"}</button></div></div><h3>Documents</h3>
 <div class="dk"><b>Application Form</b><small>${D.app}</small>${D.app === "Not sent" ? `<br><button class="btn bp" data-a="sendapp">Send Application Form</button>` : ""}</div>
 <div class="dk"><b>Tour</b><small>${D.tour}</small><br><button class="btn bs" data-a="dev" data-w="Tour scheduling">Schedule tour</button></div>
 <div class="dk"><b>Lease</b><small>${D.lease}</small>${D.lease === "Not sent" ? `<br><button class="btn bp" data-a="sendlease" data-n="Jason Smith" ${off(D.app !== "Completed", "Wait for Jason to complete the application form first.")}>Send Lease</button>` : ""}</div></div></div>`;
}
const THREAD0 = () => [
  { t: "Hi, I am interested in your place. Is it still available?" },
  { me: 1, t: "Yes, when would you be interested in renting it?" },
  { t: "Starting December 1st." },
  { me: 1, t: "Cool, I will send over an application form." },
];
