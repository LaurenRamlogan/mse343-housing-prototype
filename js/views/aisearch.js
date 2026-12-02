/* AI search: the "Search with AI" tab on Browse. You pick a search context (an AI collection such as
   Waterloo 2027), describe what you need, and the agent adds what it understood to that context's
   "Looking for" list (marked "From your search"). Listings are ranked by how many preferences they meet.
   Scripted: needs are picked out of the text with simple patterns, not a real language model. */

// Folder-flap tabs above the search panel.
const searchTabs = () => {
  const ai = S.smode === "ai";
  return `<div class="stabs" role="tablist" aria-label="Search type"><button role="tab" class="stab ${ai ? "" : "on"}" aria-selected="${!ai}" data-a="smode" data-m="manual">${ic("search", 16)} Manual search</button><button role="tab" class="stab ai ${ai ? "on" : ""}" aria-selected="${ai}" data-a="smode" data-m="ai">${ic("sparkle", 16)} Search with AI</button></div>`;
};

const AI_EXAMPLES = [
  "Furnished 2 bed under $1,400 with laundry near campus",
  "Private room under $900, 4 month lease, near transit",
];

// Pick needs out of a sentence. Returns preferences shaped like the ones you add yourself:
// { t: "m:<kind>", label, v? }. Labels match the existing ones so the same need shows once.
function parseNeeds(text) {
  const W = { one: 1, two: 2, three: 3, four: 4 };
  const t = (" " + text.toLowerCase() + " ").replace(/(\d),(\d{3})/g, "$1$2").replace(/\b(one|two|three|four)\b/g, (w) => W[w]);
  const out = [];
  const add = (k, label, v) => out.push(v === undefined ? { t: "m:" + k, label } : { t: "m:" + k, label, v });
  // Budget: the first amount of $200 or more after "under", "max", "budget", "$" and similar.
  for (const m of t.matchAll(/(?:under|below|less than|max(?:imum)?|up to|no more than|budget(?: of| is)?|\$)\s*\$?\s*(\d+(?:\.\d+)?)\s*(k\b)?/g)) {
    const n = Math.round(+m[1] * (m[2] ? 1000 : 1));
    if (n >= 200) {
      add("budget", `Under ${money(n)}/month`, n);
      break;
    }
  }
  // Bedroom and bathroom counts are exact: "2 bed" means exactly 2.
  let m = t.match(/(\d)\s*\+?\s*-?\s*(?:bed|bedroom|br\b|bdrm)/);
  if (m) add("beds", bedsLab(+m[1]), +m[1]);
  else if (/\bstudio\b/.test(t)) add("beds", bedsLab(0), 0);
  m = t.match(/(\d)\s*\+?\s*-?\s*(?:bath|bathroom|washroom|ba\b)/);
  if (m) add("baths", bathsLab(+m[1]), +m[1]);
  m = t.match(/(?:within|under|less than|max(?:imum)?)\s*(\d+(?:\.\d+)?)\s*km/);
  if (m) add("km", `Within ${+m[1]} km of campus`, +m[1]);
  else if (/(near|close to|walking distance|walk to|next to|by)\s*(the\s*)?(campus|uw|university|school|laurier|wlu)/.test(t))
    add("near", "Within 2 km of campus");
  m = t.match(/\bin (waterloo|kitchener|cambridge|toronto)\b/);
  if (m) {
    const city = m[1][0].toUpperCase() + m[1].slice(1);
    add("city", "In " + city, city);
  }
  const flag = (k, re) => re.test(t) && add(k, ADD_OPTS.find((o) => o[0] === k)[1]);
  flag("laundry", /laundry|washer|dryer/);
  flag("furnished", /\bfurnished\b/);
  flag("parking", /parking|garage|driveway|\bcar\b/);
  flag("bath", /(private|own|ensuite|en-suite|individual)\s*(bath|bathroom|washroom)|ensuite/);
  flag("kitchen", /kitchen/);
  flag("transit", /transit|\bbus\b|\blrt\b|\bion\b|\bgrt\b/);
  const mo = t.match(/(\d+)\s*-?\s*months?\b/),
    yr = t.match(/(\d)\s*-?\s*years?\b/);
  const lease = mo && [4, 8, 12].includes(+mo[1]) ? +mo[1] : yr ? (+yr[1] >= 3 ? 36 : +yr[1] === 2 ? 24 : 12) : 0;
  if (lease) add("lease", leaseTag(lease), lease);
  else flag("short", /short[\s-]*term|sublet|co-?op/);
  return out;
}

// Add what was understood to a context. Single-value needs (budget, bedrooms...) replace an older one.
// The whole sentence is also kept as a note. Returns the labels that were added.
function aiApply(c, text) {
  const added = [];
  parseNeeds(text).forEach((a) => {
    const single = ["m:budget", "m:beds", "m:baths", "m:city", "m:km", "m:lease"].includes(a.t);
    if (single) c.added = c.added.filter((x) => x.t !== a.t);
    else if (c.added.some((x) => x.t === a.t && x.src === "search")) return;
    c.added.push(Object.assign({ src: "search" }, a));
    added.push(a.label);
  });
  if (!c.added.some((x) => x.text === text)) c.added.push({ t: "note:" + Date.now(), text, src: "search" });
  return added;
}

// Listings for a context, best matches first. Location and groups still apply; manual filters don't.
function aiRanked(c) {
  const ps = collPrefs(c).filter((p) => p.test);
  let r = all().filter((x) => x.group === "Marketplace" || S.groups.includes(x.group));
  if (S.ri < ANY_R) r = r.filter((x) => distKm(x) <= RADII[S.ri]);
  r = r
    .map((x) => ({ x, n: ps.filter((p) => p.test(x)).length }))
    .sort((a, b) => (ps.length ? b.n - a.n : 0) || a.x.price - b.x.price)
    .map((o) => o.x);
  return { ps, r };
}

// "3 of 4 match" badge, with what it has and is missing on hover. Also used on Compare Listings.
function matchBadge(x, ps) {
  if (!ps.length) return "";
  const met = ps.filter((p) => p.test && p.test(x)),
    miss = ps.filter((p) => p.test && !p.test(x)),
    n = met.length + miss.length;
  if (!n) return "";
  const tip = (met.length ? "Has: " + met.map((p) => p.label).join(", ") : "") + (met.length && miss.length ? ". " : "") + (miss.length ? "Missing: " + miss.map((p) => p.label).join(", ") : "");
  return `<span class="mbadge ${met.length === n ? "all" : ""}" data-tip="${esc(tip)}" tabindex="0">${ic("sparkle", 14)} ${met.length} of ${n} match</span>`;
}

// Browse page in AI mode.
function aiHome() {
  const ctxs = S.colls.filter((k) => k.ai);
  let c = coll(S.aiColl);
  if (!c || !c.ai) {
    c = ctxs[0];
    S.aiColl = c ? c.id : null;
  }
  if (!c)
    return `${searchTabs()}<div class="spanel ai"><div class="empty" style="padding:24px"><b>No search contexts yet</b>A context keeps one housing search separate, like a city or a term.<br><br><button class="btn bp" data-a="newctx">${ic("plus", 18)} New search context</button></div></div>`;
  const { ps, r } = aiRanked(c);
  const pop =
    S.pop === "ctx"
      ? `<div class="pop ctxpop" role="menu"><h4 style="margin:4px 8px 6px">Your search contexts</h4>${ctxs.map((k) => `<button class="ctxi ${k.id === c.id ? "on" : ""}" role="menuitem" data-a="aictx" data-c="${k.id}"><span style="flex:1"><b>${collName(k)}</b><small>${nListings(collItems(k).length)} saved · ${collPrefs(k).length} preference${collPrefs(k).length === 1 ? "" : "s"}</small></span>${k.id === c.id ? ic("check", 18) : ""}</button>`).join("")}<button class="ctxi ctxnew" role="menuitem" data-a="newctx">${ic("plus", 18)} New search context</button></div>`
      : "";
  return `${searchTabs()}<div class="spanel ai"><form class="aibar" data-a="aiform"><div class="ctxwrap"><button type="button" class="ctxbtn" data-a="pop" data-p="ctx" aria-haspopup="menu" aria-expanded="${S.pop === "ctx"}"><span class="ctxl"><small>Search context</small><b>${collName(c)}</b></span>${ic("chev", 16)}</button>${pop}</div><div class="aiin"><input id="aiq" data-a="aiq" value="${esc(S.aiq || "")}" placeholder="Describe what you need, e.g. furnished 2 bed under $1,400 with laundry" aria-label="Describe what you're looking for" autocomplete="off"></div><button class="btn bp aigo">Search</button></form>
 ${agentPanel(c, true)}
 ${ps.length ? "" : `<div class="aiex"><span class="meta">Try:</span>${AI_EXAMPLES.map((e) => `<button type="button" class="fbchip" data-a="aiex" data-q="${esc(e)}">${esc(e)}</button>`).join("")}</div>`}</div>
 <div class="meta locline"><span>${nListings(r.length)} ${ps.length ? "ranked for" : "in"} ${esc(c.name)}${ps.length ? " · best matches first" : ""}</span>${locPill()}</div>
 ${r.length ? `<div class="grid">${r.map((x) => `<div class="pcwrap aim">${card(x)}${matchBadge(x, ps)}</div>`).join("")}</div>` : `<div class="empty"><b>No listings in this area</b>Try widening your distance.</div>`}`;
}

// New search context popup.
const ctxForm = () =>
  `<form data-a="ctxform"><h3><span class="spark">${ic("sparkle", 22)}</span>New search context</h3><p class="meta">A context keeps one housing search separate, like a different city or term. Your agent learns what you want for each one, and it also appears in Saved Listings.</p><label class="fld"><span>Name</span><input id="ctxname" placeholder="e.g. Toronto Fall 2027" maxlength="40" required></label><label class="fld"><span>What are you looking for? (optional)</span><textarea id="ctxneeds" maxlength="300" placeholder="e.g. Furnished room under $1,000, near transit, 4 month lease"></textarea></label><div class="mfoot"><button type="button" class="btn bs" data-a="closem">Cancel</button><button class="btn bp">Create</button></div></form>`;
