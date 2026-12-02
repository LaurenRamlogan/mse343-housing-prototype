/* Search matching, filtering and sorting of listings, and the active-filter chips. */
// Lease length options in months. 36 stands for "3+ years" and matches any lease of 36 months or more.
const LEASES = [
  [4, "4 months"],
  [8, "8 months"],
  [12, "12 months"],
  [24, "2 years"],
  [36, "3+ years"],
];
const leaseLab = (v) => (LEASES.find((o) => o[0] === +v) || [0, v + " months"])[1];
const leaseFits = (x, v) => (v >= 36 ? x.lease >= 36 : x.lease === v);
// Tag text on a listing, e.g. "8 Month Lease", "2 Year Lease", "3+ Year Lease".
const leaseTag = (v) => (v >= 36 ? "3+ Year Lease" : v === 24 ? "2 Year Lease" : v + " Month Lease");
const STOP = new Set([
  "in",
  "near",
  "for",
  "the",
  "a",
  "an",
  "to",
  "of",
  "at",
  "with",
  "and",
  "apartments",
  "apartment",
  "place",
  "places",
  "rental",
  "rentals",
  "housing",
  "home",
  "homes",
  "unit",
  "units",
  "rent",
]);
function matchQ(x, q) {
  const toks = q
    .toLowerCase()
    .split(/[^a-z0-9é]+/)
    .filter((t) => t && !STOP.has(t));
  if (!toks.length) return true;
  const hay = (
    x.title +
    " " +
    x.type +
    " " +
    x.city +
    " " +
    x.addr +
    " " +
    x.desc +
    " " +
    x.group
  ).toLowerCase();
  return toks.every((t) => hay.includes(t.replace(/s$/, "")));
}
// loc and ri default to the chosen location and radius; the location popup passes its own to preview a count.
function results(loc = S.loc, ri = S.ri) {
  const f = S.f;
  let r = all().filter((x) => x.group === "Marketplace" || S.groups.includes(x.group));
  r = r.filter((x) => matchQ(x, S.applied));
  if (f.min !== "") r = r.filter((x) => x.price >= +f.min);
  if (f.max !== "") r = r.filter((x) => x.price <= +f.max);
  // Exact counts: 2 bedrooms means exactly 2, not 2 or more.
  if (f.beds) r = r.filter((x) => x.beds === f.beds);
  if (f.baths) r = r.filter((x) => x.baths === f.baths);
  // One lease length: exact match. Several: a listing matching any of them.
  if (f.lease.length) r = r.filter((x) => f.lease.some((v) => leaseFits(x, v)));
  if (f.furnYes && !f.furnNo) r = r.filter((x) => x.furnished);
  if (f.furnNo && !f.furnYes) r = r.filter((x) => !x.furnished);
  if (ri < ANY_R) r = r.filter((x) => distKm(x, loc) <= RADII[ri]);
  const s = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    near: (a, b) => distKm(a, loc) - distKm(b, loc),
  }[f.sort];
  if (s) r = r.slice().sort(s);
  return r;
}
function chipsF(f) {
  const c = [];
  if (f.min !== "" || f.max !== "")
    c.push([
      "price",
      `${f.min !== "" ? money(f.min) : "Any"} to ${f.max !== "" ? money(f.max) : "Any"}`,
    ]);
  if (f.beds) c.push(["beds", f.beds + (f.beds === 1 ? " bed" : " beds")]);
  if (f.baths) c.push(["baths", f.baths + (f.baths === 1 ? " bath" : " baths")]);
  if (f.lease.length) c.push(["lease", "Lease: " + f.lease.map(leaseLab).join(", ")]);
  if (f.furnYes !== f.furnNo) c.push(["furn", f.furnYes ? "Furnished" : "Unfurnished"]);
  if (f.sort !== "relevance")
    c.push([
      "sort",
      { low: "Price: low to high", high: "Price: high to low", near: "Nearest first" }[f.sort],
    ]);
  return c;
}
