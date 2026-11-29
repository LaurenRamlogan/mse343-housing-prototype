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
// Saved listings live in collections. A listing can be in more than one collection.
// AI collections also keep feedback per listing: notes[listingId] = { likes, wishes, text }.
const COLLS0 = () => [
  { id: "general", name: "General", items: [], notes: {} },
  { id: "waterloo-2027", name: "Waterloo 2027", ai: true, items: [], notes: {} },
  { id: "vancouver", name: "Vancouver", ai: true, items: [], notes: {} },
];
function loadColls() {
  const c = store.get("colls", null);
  if (c) {
    // Collections saved before AI collections existed take the flag from the defaults.
    c.forEach((x) => {
      const d = COLLS0().find((k) => k.id === x.id);
      if (x.ai === undefined) x.ai = !!(d && d.ai);
      if (!x.notes) x.notes = {};
    });
    return c;
  }
  // Older saves were one flat list: move them into General.
  const old = store.get("saved", []);
  const d = COLLS0();
  d[0].items = old;
  return d;
}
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
  colls: loadColls(),
  cmpColl: null,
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
  muted: false,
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
const coll = (cid) => S.colls.find((c) => c.id === cid);
// Collection name for display: AI collections get a sparkle in front.
const collName = (c) =>
  (c.ai ? `<span class="spark" role="img" aria-label="AI collection">${ic("sparkle", 21)}</span>` : "") +
  esc(c.name);
// Collection to pre-select when saving: an AI collection named after the listing's city, if any.
const suggestColl = (x) =>
  S.colls.find((c) => c.ai && c.name.toLowerCase().includes(x.city.toLowerCase())) || null;
// Feedback chips for AI collections. Likes show only features the listing has; wishes only ones it lacks.
const FB_LIKES = [
  ["location", "pin", "Location", () => true],
  ["price", "tag", "Price", () => true],
  ["laundry", "washer", "In-unit laundry", (x) => x.washer],
  ["furnished", "sofa", "Furnished", (x) => x.furnished],
  ["transit", "bus", "Transit", (x) => x.transit >= 70],
  ["parking", "car", "Parking", (x) => x.parking],
  ["bath", "bath", "Private bath", (x) => x.privateBath],
  ["kitchen", "kitchen", "Full kitchen", (x) => x.kitchen],
];
const FB_WISHES = [
  ["cheaper", "Cheaper", () => true],
  ["closer", "Closer to campus", (x) => x.dist > 2],
  ["shorter", "Shorter lease", (x) => x.lease > 8],
  ["parking", "Has parking", (x) => !x.parking],
  ["laundry", "Has laundry", (x) => !x.washer],
  ["furnished", "Furnished", (x) => !x.furnished],
  ["bath", "Private bath", (x) => !x.privateBath],
];
const isSaved = (id) => S.colls.some((c) => c.items.includes(id));
const save = () => {
  store.set("colls", S.colls);
  store.set("recent", S.recent);
  store.set("presets", S.presets);
  store.set("mine", S.mine);
  store.set("drafts", S.drafts);
  store.set("verified", S.verified);
};

let toastT;
// act = { label, a } adds a button (e.g. Undo) and keeps the toast up longer.
function toast(msg, act) {
  clearTimeout(toastT);
  const l = document.getElementById("toastbox");
  l.innerHTML = `<div class="toast" role="status">${ic("info", 18)}<span>${esc(msg)}</span>${act ? `<button class="tact" data-a="${act.a}">${esc(act.label)}</button>` : ""}</div>`;
  toastT = setTimeout(() => (l.innerHTML = ""), act ? 6000 : 2600);
}
const dev = (what) => toast(what + " is under development in this prototype.");
