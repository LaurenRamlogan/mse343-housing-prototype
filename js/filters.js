/* Search matching, filtering and sorting of listings, and the active-filter chips. */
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
function results() {
  const f = S.f;
  let r = all().filter((x) => x.group === "Marketplace" || S.groups.includes(x.group));
  r = r.filter((x) => matchQ(x, S.applied));
  if (f.min !== "") r = r.filter((x) => x.price >= +f.min);
  if (f.max !== "") r = r.filter((x) => x.price <= +f.max);
  if (f.beds) r = r.filter((x) => x.beds >= f.beds);
  if (f.baths) r = r.filter((x) => x.baths >= f.baths);
  if (f.range !== "") r = r.filter((x) => x.dist <= +f.range);
  if (f.lease) r = r.filter((x) => x.lease === f.lease);
  if (f.furnYes && !f.furnNo) r = r.filter((x) => x.furnished);
  if (f.furnNo && !f.furnYes) r = r.filter((x) => !x.furnished);
  const s = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    near: (a, b) => a.dist - b.dist,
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
  if (f.beds) c.push(["beds", f.beds + "+ beds"]);
  if (f.baths) c.push(["baths", f.baths + "+ baths"]);
  if (f.range !== "") c.push(["range", "Within " + f.range + " km"]);
  if (f.lease) c.push(["lease", f.lease + " month lease"]);
  if (f.furnYes !== f.furnNo) c.push(["furn", f.furnYes ? "Furnished" : "Unfurnished"]);
  if (f.sort !== "relevance")
    c.push([
      "sort",
      { low: "Price: low to high", high: "Price: high to low", near: "Nearest first" }[f.sort],
    ]);
  return c;
}
