/* App state (S), lookups, saving to localStorage, and toast messages. */
const blankF = () => ({
  sort: "relevance",
  min: "",
  max: "",
  beds: 0,
  baths: 0,
  range: "",
  lease: 0,
  furnYes: false,
  furnNo: false,
});
const S = {
  view: "home",
  verified: store.get("verified", false),
  q: "",
  applied: "",
  groups: [],
  f: blankF(),
  df: blankF(),
  pop: null,
  presets: store.get("presets", [
    { name: "Waterloo under $1,300", f: Object.assign(blankF(), { max: "1300", range: "5" }) },
  ]),
  activePreset: "",
  recent: store.get("recent", ["Apartments in Waterloo", "Apartments in Toronto"]),
  saved: store.get("saved", []),
  sel: [],
  cmp: [],
  chat: [],
  awaitReqs: false,
  busy: false,
  overlay: null,
  modal: null,
  mine: store.get("mine", null) || MINE0,
  drafts: store.get("drafts", []),
  nl: null,
  nlErr: {},
  myTab: "Posted",
  lastPub: null,
  inboxRead: false,
  thread: null,
  docs: { app: "Not sent", tour: "No tour scheduled", lease: "Not sent" },
  verify: { first: "", last: "", dob: "", job: "", phone: "", id: false },
  vErr: {},
  face: "idle",
};
const all = () => DATA.concat(S.mine.filter((m) => m.status === "Active" && m.id !== "m1"));
const byId = (id) =>
  DATA.find((x) => x.id === id) ||
  S.mine.find((x) => x.id === id) ||
  S.drafts.find((x) => x.id === id);
const save = () => {
  store.set("saved", S.saved);
  store.set("recent", S.recent);
  store.set("presets", S.presets);
  store.set("mine", S.mine);
  store.set("drafts", S.drafts);
  store.set("verified", S.verified);
};

let toastT;
function toast(msg) {
  clearTimeout(toastT);
  const l = document.getElementById("toastbox");
  l.innerHTML = `<div class="toast" role="status">${ic("info", 18)}<span>${esc(msg)}</span></div>`;
  toastT = setTimeout(() => (l.innerHTML = ""), 2600);
}
const dev = (what) => toast(what + " is under development in this prototype.");
