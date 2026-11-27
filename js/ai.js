/* Compare assistant. Scripted, but answers are computed from the selected listings' data. */
const REQ = [
  {
    k: "bath",
    re: /(individual|private|own|ensuite)\s*bath/,
    lab: "individual bathroom",
    t: (x) => x.privateBath,
  },
  {
    k: "laundry",
    re: /in[\s-]*unit[\s-]*laundry|laundry/,
    lab: "in-unit laundry",
    t: (x) => x.washer,
  },
  { k: "washer", re: /washer/, lab: "washer", t: (x) => x.washer },
  { k: "dryer", re: /dryer/, lab: "dryer", t: (x) => x.dryer },
  { k: "kitchen", re: /kitchen/, lab: "full kitchen", t: (x) => x.kitchen },
  {
    k: "short",
    re: /short[\s-]*term|4[\s-]*month|sublet/,
    lab: "short-term lease (8 months or less)",
    t: (x) => x.lease <= 8,
  },
  { k: "parking", re: /parking|garage|car/, lab: "parking", t: (x) => x.parking },
  { k: "furn", re: /furnish/, lab: "furnished", t: (x) => x.furnished },
  {
    k: "transit",
    re: /transit|bus|lrt/,
    lab: "good transit (score 70+)",
    t: (x) => x.transit >= 70,
  },
  { k: "wat", re: /waterloo/, lab: "in Waterloo", t: (x) => x.city === "Waterloo" },
  { k: "kit", re: /kitchener/, lab: "in Kitchener", t: (x) => x.city === "Kitchener" },
];
function parseReqs(t) {
  t = t.toLowerCase();
  const r = REQ.filter((q) => q.re.test(t));
  if (r.some((q) => q.k === "washer" || q.k === "dryer"))
    for (let i = r.length - 1; i >= 0; i--) if (r[i].k === "laundry") r.splice(i, 1);
  const b = t.match(
    /(?:under|below|max(?:imum)?|less than|budget(?: of| is)?|up to)\s*\$?\s*(\d[\d,]*)/,
  );
  if (b) {
    const n = +b[1].replace(/,/g, "");
    r.push({ k: "budget", lab: "under " + money(n), t: (x) => x.price <= n });
  }
  const bd = t.match(/(\d)\s*(?:\+\s*)?(?:bed|br|bedroom)/);
  if (bd) {
    const n = +bd[1];
    r.push({ k: "beds", lab: n + "+ bedrooms", t: (x) => x.beds >= n });
  }
  return r;
}
function recommend(reqs) {
  const ls = S.cmp.map(byId);
  const sc = ls.map((x, i) => ({
    x,
    i,
    met: reqs.filter((q) => q.t(x)),
    miss: reqs.filter((q) => !q.t(x)),
  }));
  sc.sort((a, b) => b.met.length - a.met.length || a.x.price - b.x.price);
  const w = sc[0];
  S.best = w.x.id;
  const li = (q) => `<li>✓ ${esc(q.lab)}</li>`,
    lx = (q) => `<li>✗ ${esc(q.lab)}</li>`;
  let h = `<b>My recommendation: Listing ${w.i + 1}</b>This ${esc(w.x.city)} listing meets ${w.met.length} of your ${reqs.length} needs.<ul>${w.met.map(li).join("")}${w.miss.map(lx).join("")}</ul>`;
  sc.slice(1).forEach((o) => {
    h += `Listing ${o.i + 1} (${esc(o.x.city)}, ${money(o.x.price)}) meets ${o.met.length} of ${reqs.length}${o.met.length === w.met.length ? ", but costs more" : ""}${o.miss.length ? ". It is missing: " + o.miss.map((q) => esc(q.lab)).join(", ") : ""}.\n`;
  });
  h += `<button class="rec" data-a="open" data-id="${w.x.id}"><img src="${IMG[w.x.img]}" alt=""><span><b>CA ${money(w.x.price)}</b>${esc(w.x.title)}<br><small>${esc(w.x.city)}, ON · tap to view</small></span></button>`;
  return h;
}
function reply(t) {
  const lt = t.toLowerCase(),
    ls = S.cmp.map(byId),
    reqs = parseReqs(t);
  if (S.awaitReqs && reqs.length) {
    S.awaitReqs = false;
    return recommend(reqs);
  }
  if (
    /best|align|recommend|which (one|listing)|should i (pick|choose)/.test(lt) &&
    !/price range/.test(lt)
  ) {
    if (reqs.length >= 2) return recommend(reqs);
    S.awaitReqs = true;
    return "Yes. Please send me a list of your non-negotiables / requirements, for example: individual bathroom, in-unit laundry, full kitchen, short-term lease, under $1,300.";
  }
  if (/price|range|afford|cost/.test(lt)) {
    const cities = [...new Set(ls.map((x) => x.city))];
    const pool = all().filter((x) => cities.includes(x.city));
    const ps = pool.map((x) => x.price).sort((a, b) => a - b);
    const avg = Math.round(ps.reduce((a, b) => a + b, 0) / ps.length / 10) * 10;
    return `<b>Price range in ${esc(cities.join(" and "))}</b>Listings on Marketplace here range from ${money(ps[0])} to ${money(ps[ps.length - 1])} per month, with an average of about ${money(avg)}.<ul>${ls.map((x, i) => `<li>Listing ${i + 1}: ${money(x.price)}, ${x.price < avg ? "below" : "above"} average</li>`).join("")}</ul>A fair budget for a similar unit is roughly ${money(Math.round((avg * 0.85) / 50) * 50)} to ${money(Math.round((avg * 1.15) / 50) * 50)}.`;
  }
  if (/washer|dryer|laundry/.test(lt)) {
    return `<b>In-unit laundry</b><ul>${ls.map((x, i) => `<li>Listing ${i + 1}: ${x.washer && x.dryer ? "washer and dryer" : x.washer ? "washer only, no dryer" : "no in-unit laundry"}</li>`).join("")}</ul>${ls.filter((x) => x.washer && x.dryer).length ? "" : "None of these has both a washer and a dryer."}`;
  }
  if (reqs.length >= 2) return recommend(reqs);
  return "I can compare these listings on price, size, location, lease, parking, laundry and transit. Try one of the Sample Prompts, or ask which listing best fits your needs.";
}
let busyT;
function sendChat(t) {
  t = t.trim();
  if (!t || S.busy) return;
  S.chat.push({ who: "me", t });
  S.draft = "";
  S.busy = true;
  render();
  busyT = setTimeout(() => {
    S.busy = false;
    S.chat.push({ who: "ai", h: reply(t) });
    render();
  }, 1300);
}
