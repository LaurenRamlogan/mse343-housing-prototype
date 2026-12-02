/* Shared UI pieces: top bar, sidebar, mobile nav, listing card, map, yes/no icons. */

// Optional logo: put an image at assets/img/logo.png and it replaces the house icon.
let LOGO = false;
const logoImg = new Image();
logoImg.onload = () => {
  LOGO = true;
  render();
};
logoImg.src = "assets/img/logo.png";
function topbar() {
  const navs = [
    ["home", "Home"],
    ["users", "Friends"],
    ["play", "Video"],
    ["store", "Marketplace"],
    ["group", "Groups"],
  ];
  return `<header class="top"><button class="logo" data-a="go" data-v="home" aria-label="Marketplace Housing home"><b class="lg ${LOGO ? "has" : ""}">${ic("home", 22)}${LOGO ? '<img src="assets/img/logo.png" alt="">' : ""}</b><span>Housing<small>MSE 343 prototype</small></span></button>
 <nav class="nav" aria-label="Main">${navs.map(([n, t]) => `<button class="${n === "store" ? "on" : ""}" aria-label="${t}" data-a="${n === "store" ? "go" : "dev"}" data-v="home" data-w="${t}">${ic(n, 26)}</button>`).join("")}</nav>
 <div class="rt"><button class="circ" aria-label="Menu" data-a="dev" data-w="Menu">${ic("grid")}</button><button class="circ" aria-label="Messages" data-a="go" data-v="inbox">${ic("msg")}${S.inboxRead ? "" : '<span class="badge">1</span>'}</button><button class="circ" aria-label="Notifications" data-a="dev" data-w="Notifications">${ic("bell")}</button><button class="circ" aria-label="Profile" data-a="go" data-v="privacy">${ic("user")}</button></div></header>`;
}
// Small "Verified" tag shown next to another user's name. Unverified users show nothing.
const verTag = (name) =>
  isVerified(name) ? `<span class="vtag" title="Identity verified">${ic("vshield", 13)}Verified</span>` : "";
// Red notice under the top bar while the user hasn't verified. Does not block anything.
function unverifiedBanner() {
  if (S.verified || S.unvHidden || ["privacy", "verify", "face", "verified"].includes(S.view)) return "";
  return `<div class="unv" role="status">${ic("info", 18)}<span><b>You haven't verified your identity.</b> Verified users are more trusted by landlords and renters.</span><button data-a="goverify">Verify now ›</button><button class="unvx" data-a="hideunv" aria-label="Dismiss verification reminder">${ic("x", 18)}</button></div>`;
}
function sidebar() {
  const it = [
    ["home", "store", "Browse All"],
    ["dev", "bell", "Notifications"],
    ["inbox", "msg", "Messaging Inbox"],
    ["saved", "bookmark", "Saved Listings"],
    ["select", "compare", "Compare Listings"],
    ["dev", "shield", "Marketplace Status"],
    ["dev", "bag", "Buying"],
    ["my", "tag", "My Listings"],
  ];
  const cur = navCur();
  const items = it
    .map(
      ([v, i, t]) =>
        `<button class="si ${cur === v ? "on" : ""}" ${v === "dev" ? `data-a="dev" data-w="${t}"` : `data-a="go" data-v="${v}"`}><span class="ico">${ic(i)}${v === "inbox" && !S.inboxRead ? '<span class="badge">1</span>' : ""}</span>${t}</button>`,
    )
    .join("");
  return `<aside class="side" aria-label="Housing menu"><div class="crumb">Marketplace › Housing</div><h1>Housing</h1>${items}<button class="newbtn" data-a="newlisting">${ic("plus", 18)} Create New Listing</button><p class="foot">Academic prototype for MSE 343. Not affiliated with Meta.<br><button style="color:var(--blue);text-decoration:underline" data-a="resetdemo">Reset demo</button></p></aside>`;
}
// Which sidebar item is highlighted for the current view.
const navCur = () =>
  ({
    home: "home",
    saved: "saved",
    agent: "saved",
    select: "select",
    compare: "select",
    my: "my",
    inbox: "inbox",
  })[S.view];
function mobnav() {
  const cur = navCur();
  return `<div class="mobnav">${[
    ["home", "Browse"],
    ["saved", "Saved"],
    ["select", "Compare"],
    ["my", "My Listings"],
    ["inbox", "Messaging Inbox"],
  ]
    .map(
      ([v, t]) =>
        `<button class="${cur === v ? "on" : ""}" data-a="go" data-v="${v}">${t}</button>`,
    )
    .join("")}<button data-a="newlisting">+ New listing</button></div>`;
}
const card = (x, extra = "") =>
  `<button class="card ${extra}" data-a="open" data-id="${x.id}" aria-label="${esc(x.title)}, ${money(x.price)} per month, ${esc(x.city)}"><div class="ph" style="background-image:url(${IMG[x.img]})"></div>${x.group !== "Marketplace" ? `<span class="src">${esc(x.group)}</span>` : ""}${isSaved(x.id) && !extra ? `<span class="savedmark">${ic("bookmark", 16)}</span>` : ""}<div class="bd"><div class="pr">CA ${money(x.price)}</div><div class="t">${esc(x.title)}</div><div class="c">${esc(x.city)}, ${x.city === "Montréal" ? "QC" : "ON"}</div></div></button>`;
function mapSvg(city) {
  return `<div class="map" role="img" aria-label="Approximate location in ${esc(city)}"><svg viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 70 C80 40 140 100 220 60 S340 30 400 55" stroke="#9cc3e6" stroke-width="10" fill="none"/><path d="M0 20 L400 105 M60 0 L130 120 M260 0 L300 120 M0 100 L400 15" stroke="#fff" stroke-width="5"/><circle cx="200" cy="60" r="22" fill="rgba(8,102,255,.18)" stroke="#0866ff" stroke-width="2"/><text x="214" y="40" font-size="15" font-weight="700" fill="#333">${esc(city)}</text></svg></div>`;
}
const yn = (v, t = "") =>
  v
    ? `<span class="yes">${ic("check", 16)}</span>${t ? `<span>${t}</span>` : ""}`
    : `<span class="no">${ic("x", 16)}</span>${t ? `<span>${t}</span>` : ""}`;
