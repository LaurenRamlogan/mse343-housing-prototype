/* App state (S), lookups, saving to localStorage, and toast messages. */
const blankF = () => ({
  sort: "relevance",
  min: "",
  max: "",
  beds: 0,
  baths: 0,
  lease: [], // chosen lease lengths in months; empty means Any. 36 means 3+ years.
  furnYes: false,
  furnNo: false,
});
// Saved listings live in collections. A listing can be in more than one collection.
// AI collections also keep feedback per listing: notes[listingId] = { likes, wishes, text },
// and things you tell the agent directly: added = [{ t, label }] or [{ t, text }].
const COLLS0 = () => [
  { id: "general", name: "General", items: [], notes: {}, added: [] },
  { id: "waterloo-2027", name: "Waterloo 2027", ai: true, items: [], notes: {}, added: [] },
  { id: "vancouver", name: "Vancouver", ai: true, items: [], notes: {}, added: [] },
];
function loadColls() {
  const c = store.get("colls", null);
  if (c) {
    // Collections saved before AI collections existed take the flag from the defaults.
    c.forEach((x) => {
      const d = COLLS0().find((k) => k.id === x.id);
      if (x.ai === undefined) x.ai = !!(d && d.ai);
      if (!x.notes) x.notes = {};
      if (!x.added) x.added = [];
    });
    return c;
  }
  // Older saves were one flat list: move them into General.
  const old = store.get("saved", []);
  const d = COLLS0();
  d[0].items = old;
  return d;
}
// Saves from before Jason's reply was added end on our message: add his reply.
function loadThread() {
  const t = store.get("thread", null);
  if (t && t.length === 4 && t[3].me && t[3].t === "Cool, I will send over an application form.")
    t.push({ t: "Perfect, that sounds great. I can fill it out tonight." });
  return t;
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
  // Older saved presets stored lease as one number and had a range; convert them.
  presets: store
    .get("presets", [{ name: "Waterloo under $1,300", f: Object.assign(blankF(), { max: "1300" }) }])
    .map((p) => {
      const f = Object.assign(blankF(), p.f);
      delete f.range;
      if (!Array.isArray(f.lease)) f.lease = f.lease ? [f.lease] : [];
      return { name: p.name, f };
    }),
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
  inboxListingId: store.get("inboxListingId", "m1"),
  muted: false,
  thread: loadThread(),
  conv: 0, // which conversation is open in the inbox (0 is Jason)
  jasonNew: false, // Jason's latest message hasn't been read yet
  docs: Object.assign(
    { app: "Not sent", appName: null, tour: "No tour scheduled", lease: "Not sent", leaseName: null },
    store.get("docs", {}),
  ),
  application: store.get("application", null),
  lease: store.get("lease", null),
  verify: { first: "", last: "", dob: "", job: "", phone: "", id: false },
  vErr: {},
  face: "idle",
  smode: "manual", // Browse search tab: "manual" or "ai"
  aiColl: null, // search context (AI collection id) used by AI search
  aiq: "", // AI search box text
  loc: store.get("loc", LOC0()), // search location { name, p: [x, y] }
  ri: Math.min(store.get("ri2", ANY_R), ANY_R), // index into RADII; ANY_R means any distance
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
// Turn feedback into what the agent looks for, combined across listings.
// entries = [{ x: listing, n: note }]. Returns [{ t: topic, label, from: [listing ids] }].
const FEAT = {
  laundry: "In-unit laundry",
  furnished: "Furnished",
  transit: "Good transit nearby",
  parking: "Parking",
  bath: "Private bathroom",
  kitchen: "Full kitchen",
};
const FEAT_T = {
  laundry: (x) => x.washer,
  furnished: (x) => x.furnished,
  transit: (x) => x.transit >= 70,
  parking: (x) => x.parking,
  bath: (x) => x.privateBath,
  kitchen: (x) => x.kitchen,
  near: (x) => x.dist <= 2,
  short: (x) => x.lease <= 8,
};
function prefTopics(entries) {
  const T = {},
    order = [];
  const add = (t, x, v) => {
    if (!T[t]) {
      T[t] = { t, from: [], v: [] };
      order.push(t);
    }
    if (!T[t].from.includes(x.id)) T[t].from.push(x.id);
    T[t].v.push(v);
  };
  entries.forEach(({ x, n }) => {
    const km = Math.max(1, Math.ceil(x.dist));
    n.likes.forEach((k) => {
      if (k === "price") add("price", x, { p: x.price, under: n.wishes.includes("cheaper") });
      else if (k === "location") x.dist <= 5 ? add("near", x, { km }) : add("city:" + x.city, x, {});
      else add(k, x, {});
    });
    n.wishes.forEach((k) => {
      if (k === "cheaper") n.likes.includes("price") || add("price", x, { p: x.price, under: true });
      else if (k === "closer") add("near", x, { km, closer: true });
      else if (k === "shorter") add("shorter", x, { lease: x.lease });
      else add(k, x, {});
    });
  });
  const lab = (o) => {
    const v = o.v;
    if (o.t === "price") {
      const u = v.filter((q) => q.under).map((q) => q.p),
        ps = v.map((q) => q.p);
      if (u.length) return `Under ${money(Math.min(...u))}/month`;
      const lo = Math.min(...ps),
        hi = Math.max(...ps);
      return lo === hi ? `Around ${money(lo)}/month` : `${money(lo)}–${money(hi)}/month`;
    }
    if (o.t === "near") {
      const c = v.filter((q) => q.closer).map((q) => q.km);
      return c.length
        ? `Under ${Math.min(...c)} km from campus`
        : `Within ${Math.max(...v.map((q) => q.km))} km of campus`;
    }
    if (o.t === "shorter") return `Lease shorter than ${Math.min(...v.map((q) => q.lease))} months`;
    if (o.t.startsWith("city:")) return "In " + o.t.slice(5);
    return FEAT[o.t];
  };
  const test = (o) => {
    const v = o.v;
    if (o.t === "price") {
      const u = v.filter((q) => q.under).map((q) => q.p);
      if (u.length) return (x) => x.price < Math.min(...u);
      return (x) => x.price <= Math.max(...v.map((q) => q.p));
    }
    if (o.t === "near") {
      const c = v.filter((q) => q.closer).map((q) => q.km);
      return c.length
        ? (x) => x.dist < Math.min(...c)
        : (x) => x.dist <= Math.max(...v.map((q) => q.km));
    }
    if (o.t === "shorter") return (x) => x.lease < Math.min(...v.map((q) => q.lease));
    if (o.t.startsWith("city:")) return (x) => x.city === o.t.slice(5);
    return FEAT_T[o.t];
  };
  return order.map((t) => ({ t, label: lab(T[t]), from: T[t].from, test: test(T[t]) }));
}
// Everything the agent looks for in one AI collection: learned from feedback on listings still
// in it, plus preferences you added yourself. Same label shows once. [{ t, label, from, you }]
function collPrefs(c) {
  const ps = prefTopics(
    c.items
      .filter((id) => c.notes[id] && byId(id))
      .map((id) => ({ x: byId(id), n: c.notes[id] })),
  ).map((p) => Object.assign(p, { you: false }));
  // Added entries come from you (Add to agent) or from AI search (src: "search").
  c.added
    .filter((a) => a.label)
    .forEach((a) => {
      const by = a.src === "search" ? "search" : "you",
        same = ps.find((p) => p.label === a.label);
      if (same) same[by] = true;
      else ps.push({ t: a.t, label: a.label, from: [], you: by === "you", search: by === "search", test: addedTest(a) });
    });
  return ps;
}
// Labels for exact bedroom and bathroom counts, e.g. "2 bedrooms", "1 bathroom", "Studio".
const bedsLab = (n) => (n === 0 ? "Studio" : n + (n === 1 ? " bedroom" : " bedrooms"));
const bathsLab = (n) => n + (n === 1 ? " bathroom" : " bathrooms");
// How to check a listing against a preference you added or that came from AI search.
// v holds the number or city; older saved budgets only have it in the label.
function addedTest(a) {
  const k = a.t.slice(2),
    v = a.v !== undefined ? a.v : +a.label.replace(/[^0-9]/g, "");
  if (k === "budget") return (x) => x.price <= v;
  if (k === "beds") return (x) => x.beds === v; // exact count
  if (k === "baths") return (x) => x.baths === v;
  if (k === "city") return (x) => x.city === v;
  if (k === "km") return (x) => x.dist <= v;
  if (k === "lease") return (x) => leaseFits(x, v);
  return FEAT_T[k];
}
// Where a preference came from, in words, e.g. "From your search and from your feedback on ...".
function prefSrc(p) {
  const t = p.from.map((id) => byId(id).title),
    parts = [];
  if (p.search) parts.push("from your search");
  if (p.you) parts.push("added by you");
  if (t.length) parts.push("from your feedback on " + t[0] + (t.length > 1 ? ` and ${t.length - 1} more` : ""));
  const s = parts.join(" and ");
  return s[0].toUpperCase() + s.slice(1);
}
// Preferences you can add yourself (besides a budget and free text).
const ADD_OPTS = [
  ["laundry", "In-unit laundry"],
  ["furnished", "Furnished"],
  ["parking", "Parking"],
  ["bath", "Private bathroom"],
  ["kitchen", "Full kitchen"],
  ["transit", "Good transit nearby"],
  ["short", "Lease 8 months or less"],
];
// Remove one learned preference: take the matching chips out of every note in the collection.
function dropPref(c, t) {
  Object.keys(c.notes).forEach((id) => {
    const n = c.notes[id],
      x = byId(id);
    const keep = (k, g) => {
      if (t === "price") return !(k === "price" || k === "cheaper");
      if (t === "near") return !((k === "location" && x && x.dist <= 5) || k === "closer");
      if (t.startsWith("city:")) return !(k === "location" && x && "city:" + x.city === t);
      if (t === "shorter") return k !== "shorter";
      return k !== t;
    };
    n.likes = n.likes.filter((k) => keep(k, "likes"));
    n.wishes = n.wishes.filter((k) => keep(k, "wishes"));
  });
}
const isSaved = (id) => S.colls.some((c) => c.items.includes(id));
const save = () => {
  store.set("colls", S.colls);
  store.set("recent", S.recent);
  store.set("presets", S.presets);
  store.set("mine", S.mine);
  store.set("drafts", S.drafts);
  store.set("verified", S.verified);
  store.set("loc", S.loc);
  store.set("ri2", S.ri);
  store.set("inboxListingId", S.inboxListingId);
  store.set("thread", S.thread);
  store.set("docs", S.docs);
  store.set("application", S.application);
  store.set("lease", S.lease);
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
