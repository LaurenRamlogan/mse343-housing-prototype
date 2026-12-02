
/* Seek AI: scripted housing comparison assistant.
   Responses are calculated from actual prototype listing data.
*/

const REQ = [
  {
    k: "bath",
    re: /(individual|private|own|ensuite)\s*bath/,
    lab: "Private bathroom",
    t: (x) => x.privateBath
  },
  {
    k: "laundry",
    re: /in[\s-]*unit[\s-]*laundry|laundry/,
    lab: "In-unit washer and dryer",
    t: (x) => x.washer && x.dryer
  },
  {
    k: "washer",
    re: /washer/,
    lab: "Washer",
    t: (x) => x.washer
  },
  {
    k: "dryer",
    re: /dryer/,
    lab: "Dryer",
    t: (x) => x.dryer
  },
  {
    k: "kitchen",
    re: /kitchen/,
    lab: "Full kitchen",
    t: (x) => x.kitchen
  },
  {
    k: "short",
    re: /short[\s-]*term|sublet/,
    lab: "Short-term lease (8 months or less)",
    t: (x) => x.lease <= 8
  },
  {
    k: "parking",
    re: /\b(parking|garage|car)\b/,
    lab: "Parking",
    t: (x) => x.parking
  },
  {
    k: "furn",
    re: /\bfurnished\b/,
    lab: "Furnished",
    t: (x) => x.furnished
  },
  {
    k: "unfurn",
    re: /\bunfurnished\b/,
    lab: "Unfurnished",
    t: (x) => !x.furnished
  },
  {
    k: "transit",
    re: /transit|bus|lrt/,
    lab: "Good transit (score of 70 or higher)",
    t: (x) => x.transit >= 70
  },
  {
    k: "wat",
    re: /waterloo/,
    lab: "Located in Waterloo",
    t: (x) => x.city === "Waterloo"
  },
  {
    k: "kit",
    re: /kitchener/,
    lab: "Located in Kitchener",
    t: (x) => x.city === "Kitchener"
  }
];

/* Return the currently selected listings. */
function seekListings() {
  return S.cmp.map(byId).filter(Boolean);
}

/* Convert supported natural-language requirements into tests. */
function parseReqs(t) {
  t = t.toLowerCase();

  const r = REQ.filter((q) => q.re.test(t));

  if (r.some((q) => q.k === "washer" || q.k === "dryer")) {
    for (let i = r.length - 1; i >= 0; i--) {
      if (r[i].k === "laundry") r.splice(i, 1);
    }
  }

  // Extract the user's maximum monthly budget.
  const budget = t.match(
    /(?:under|below|max(?:imum)?|less than|budget(?: of| is)?|up to)\s*\$?\s*(\d[\d,]*)/
  );

  if (budget) {
    const n = Number(budget[1].replace(/,/g, ""));

    r.push({
      k: "budget",
      lab: "Monthly budget of " + money(n) + " or less",
      t: (x) => x.price <= n
    });
  }

  // Extract the number of bedrooms. Counts are exact: "2 bedrooms" means exactly 2.
  const beds = t.match(
    /(\d+)\s*(?:\+\s*)?(?:bedrooms?|beds?|br)\b/
  );

  if (beds) {
    const n = Number(beds[1]);

    r.push({
      k: "beds",
      lab: bedsLab(n),
      t: (x) => x.beds === n
    });
  }

  // Extract the number of bathrooms (exact, like bedrooms).
  const baths = t.match(/(\d+)\s*(?:\+\s*)?(?:bathrooms?|baths?|washrooms?)\b/);

  if (baths) {
    const n = Number(baths[1]);

    r.push({
      k: "baths",
      lab: bathsLab(n),
      t: (x) => x.baths === n
    });
  }

  // Extract a specific lease length.
  const lease = t.match(/(\d+)[\s-]*months?\b/);

  if (lease) {
    const n = Number(lease[1]);

    r.push({
      k: "lease",
      lab: n + "-month lease",
      t: (x) => Number(x.lease) === n
    });
  }

  // Extract a maximum distance.
  const distance = t.match(
    /(?:within|under|less than|up to)\s*(\d+(?:\.\d+)?)\s*km/
  );

  if (distance) {
    const n = Number(distance[1]);

    r.push({
      k: "distance",
      lab: "Within " + n + " km",
      t: (x) => Number(x.dist) <= n
    });
  }

  return r;
}

/* Generate a clickable recommended listing card. */
function seekListingCard(x, index) {
  return `
    <button class="rec" data-a="open" data-id="${x.id}">
      <img src="${IMG[x.img]}" alt="">

      <span>
        <b>Listing ${index + 1} &middot; ${money(x.price)}/month</b>
        ${esc(x.title)}
        <br>
        <small>${esc(x.city)}, ON &middot; View listing</small>
      </span>
    </button>`;
}

/* Recommend the listing meeting the most recognized requirements.
   Use monthly rent as a tie-breaker.
*/
function recommend(reqs) {
  const ls = seekListings();

  if (!ls.length || !reqs.length) {
    return "Please select listings and tell me what matters most to you.";
  }

  const scores = ls.map((x, i) => ({
    x,
    i,
    met: reqs.filter((q) => q.t(x)),
    miss: reqs.filter((q) => !q.t(x))
  }));

  scores.sort((a, b) =>
    b.met.length - a.met.length ||
    a.x.price - b.x.price
  );

  const winner = scores[0];

  // Do not highlight a recommendation if nothing matches.
  if (!winner.met.length) {
    S.best = null;

    return `
      <b>No matching listings</b>
      None of your selected listings meets the requirements
      I recognized. You may want to revise your preferences
      or compare different listings.
    `;
  }

  S.best = winner.x.id;

  const fullMatch = winner.miss.length === 0;

  let h = `
    <div class="seek-answer-label">
      ${ic("sparkle", 16)}
      ${fullMatch ? "Best match" : "Closest available match"}
    </div>

    <b>Listing ${winner.i + 1} is my recommendation.</b>

    This listing meets ${winner.met.length} of your
    ${reqs.length} recognized requirements.

    <div class="seek-match-meter">
      <span style="width:${
        Math.round(winner.met.length / reqs.length * 100)
      }%"></span>
    </div>

    <div class="seek-match-percent">
      ${Math.round(winner.met.length / reqs.length * 100)}%
      of recognized requirements met
    </div>

    <ul class="seek-requirements">
      ${winner.met.map((q) => `
        <li class="met">
          ${ic("check", 16)}
          ${esc(q.lab)}
        </li>
      `).join("")}

      ${winner.miss.map((q) => `
        <li class="missing">
          ${ic("x", 16)}
          ${esc(q.lab)}
        </li>
      `).join("")}
    </ul>
  `;

  if (!fullMatch) {
    h += `
      <div class="seek-caution">
        This listing does not meet every requirement.
        Review the missing criteria before deciding.
      </div>
    `;
  }

  h += "<b>How the other listings compare</b>";

  scores.slice(1).forEach((o) => {
    const sameScore = o.met.length === winner.met.length;

    const difference = sameScore
      ? o.x.price > winner.x.price
        ? " It has a higher monthly rent."
        : " It has the same match count and monthly rent."
      : "";

    h += `
      <div class="seek-alternative">
        <strong>Listing ${o.i + 1}</strong>
        (${money(o.x.price)}/month)
        <br>
        Meets ${o.met.length} of ${reqs.length} requirements.
        ${difference}
        ${o.miss.length
          ? `<br>Missing: ${o.miss.map((q) =>
              esc(q.lab)).join(", ")}.`
          : ""}
      </div>
    `;
  });

  h += seekListingCard(winner.x, winner.i);

  h += `
    <p class="seek-answer-note">
      This recommendation weights recognized requirements
      equally and uses rent to break ties.
    </p>
  `;

  return h;
}

/* Compare the monthly prices of selected listings. */
function seekPrices(ls) {
  const sorted = ls.map((x, i) => ({ x, i }))
    .sort((a, b) => a.x.price - b.x.price);

  const cheapest = sorted[0];
  const expensive = sorted[sorted.length - 1];
  const difference = expensive.x.price - cheapest.x.price;

  return `
    <b>Monthly rent comparison</b>

    ${difference === 0
      ? "All selected listings have the same monthly rent."
      : `Listing ${cheapest.i + 1} has the lowest monthly rent.`}

    <ul>
      ${ls.map((x, i) => `
        <li>
          Listing ${i + 1}: ${money(x.price)}/month
        </li>
      `).join("")}
    </ul>

    ${difference > 0
      ? `The difference between the least and most expensive
         options is <strong>${money(difference)} per month</strong>,
         or ${money(difference * 12)} over 12 months.`
      : ""}

    ${seekListingCard(cheapest.x, cheapest.i)}

    <p class="seek-answer-note">
      Utilities and other additional expenses may not be
      included in the advertised rent.
    </p>
  `;
}

/* Estimate the regional price range from prototype data. */
function seekRegionalPrices(ls) {
  const cities = [...new Set(ls.map((x) => x.city))];

  const prices = all()
    .filter((x) => cities.includes(x.city))
    .map((x) => Number(x.price))
    .filter(Number.isFinite)
    .sort((a, b) => a - b);

  if (!prices.length) {
    return "There is not enough listing data to estimate a regional price range.";
  }

  const average = Math.round(
    prices.reduce((a, b) => a + b, 0) / prices.length
  );

  return `
    <b>Available prices in ${esc(cities.join(" and "))}</b>

    The ${prices.length} available prototype listings range
    from ${money(prices[0])} to
    ${money(prices[prices.length - 1])} per month.

    The average advertised rent is ${money(average)}.

    <ul>
      ${ls.map((x, i) => `
        <li>
          Listing ${i + 1}: ${money(x.price)}
          (${x.price < average
            ? "below"
            : x.price > average
              ? "above"
              : "equal to"} the sample average)
        </li>
      `).join("")}
    </ul>

    <p class="seek-answer-note">
      This is based on the prototype's available listings,
      not a live rental market valuation.
    </p>
  `;
}

/* Compare laundry amenities. */
function seekLaundry(ls) {
  const matches = ls.filter((x) => x.washer && x.dryer);

  return `
    <b>In-unit laundry comparison</b>

    <ul>
      ${ls.map((x, i) => `
        <li>
          Listing ${i + 1}:
          ${x.washer && x.dryer
            ? "Washer and dryer"
            : x.washer
              ? "Washer only"
              : x.dryer
                ? "Dryer only"
                : "Neither washer nor dryer listed"}
        </li>
      `).join("")}
    </ul>

    ${matches.length
      ? `${matches.length} of your ${ls.length} selected
         listings list both a washer and dryer.`
      : "None of your selected listings lists both a washer and dryer."}

    Confirm whether laundry facilities are private or shared
    with the landlord.
  `;
}

/* Compare distance and transit accessibility. */
function seekCommute(ls) {
  const entries = ls.map((x, i) => ({ x, i }));

  const distances = entries.filter(
    ({ x }) => x.dist != null && Number.isFinite(Number(x.dist))
  );

  const transit = entries.filter(
    ({ x }) => x.transit != null && Number.isFinite(Number(x.transit))
  );

  const closest = distances.slice().sort(
    (a, b) => a.x.dist - b.x.dist
  )[0];

  const bestTransit = transit.slice().sort(
    (a, b) => b.x.transit - a.x.transit
  )[0];

  return `
    <b>Location and commute comparison</b>

    <ul>
      ${entries.map(({ x, i }) => `
        <li>
          Listing ${i + 1}: ${esc(x.city)},
          ${esc(x.dist ?? "Unknown")} km,
          transit score ${esc(x.transit ?? "Unknown")}
        </li>
      `).join("")}
    </ul>

    ${closest ? `
      <b>Shortest listed distance</b>
      Listing ${closest.i + 1} (${closest.x.dist} km).
    ` : ""}

    ${bestTransit ? `
      <b>Highest transit score</b>
      Listing ${bestTransit.i + 1}
      (score of ${bestTransit.x.transit}).
    ` : ""}

    ${closest && bestTransit && closest.i !== bestTransit.i
      ? `The closest listing and the listing with the best
         transit score are different. Consider which matters
         more for your daily commute.`
      : ""}

    <p class="seek-answer-note">
      These are the distances and transit scores stored in
      the prototype, not live route or travel-time estimates.
    </p>
  `;
}

/* Compare lease lengths. */
function seekLeases(ls) {
  const sorted = ls.map((x, i) => ({ x, i }))
    .sort((a, b) => a.x.lease - b.x.lease);

  const shortest = sorted[0];

  return `
    <b>Lease length comparison</b>

    <ul>
      ${ls.map((x, i) => `
        <li>
          Listing ${i + 1}: ${x.lease} months
        </li>
      `).join("")}
    </ul>

    The shortest listed lease is ${shortest.x.lease} months
    (Listing ${shortest.i + 1}).

    If you are looking for a specific rental period, tell me
    your preferred lease length and I can check which listings
    match it.
  `;
}

/* Select the appropriate response based on the user's question. */
function reply(t) {
  const lt = t.toLowerCase();
  const ls = seekListings();
  const reqs = parseReqs(t);

  if (ls.length < 2) {
    return "Select at least two available listings to start comparing.";
  }

  const wantsRecommendation =
    /best|align|recommend|which (one|listing)|should i (pick|choose)/.test(lt);

  const isRegional =
    /price range|regional price|market average|price.*region/.test(lt);

  const isPrice =
    /price|rent|cheapest|afford|cost|expensive/.test(lt);

  const isLaundry =
    /washer|dryer|laundry/.test(lt);

  const isCommute =
    /commute|distance|closest|transit|transport/.test(lt);

  const isLease =
    /lease|rental period/.test(lt);

  // Respond to requirements supplied after a recommendation request.
  if (S.awaitReqs && reqs.length &&
      !/compare prices|how do|which listings have/.test(lt)) {
    S.awaitReqs = false;
    return recommend(reqs);
  }

  // Explicit personal criteria take priority.
  if (reqs.some((q) =>
      ["budget", "beds", "baths", "lease", "distance"].includes(q.k))) {
    S.awaitReqs = false;
    return recommend(reqs);
  }

  // Handle the recommended prompt categories.
  if (isRegional) {
    return seekRegionalPrices(ls);
  }

  if (isPrice && reqs.length === 0) {
    return seekPrices(ls);
  }

  if (isLaundry && !/requirements|budget|need|want/.test(lt)) {
    return seekLaundry(ls);
  }

  if (isCommute && !/requirements|budget|need|want/.test(lt)) {
    return seekCommute(ls);
  }

  if (isLease && reqs.length === 0) {
    return seekLeases(ls);
  }

  if (reqs.length) {
    S.awaitReqs = false;
    return recommend(reqs);
  }

  // Ask for preferences when they have not been provided.
  if (wantsRecommendation) {
    S.awaitReqs = true;

    return `
      <b>Absolutely. What matters most to you?</b>

      Tell me your housing requirements, and I will compare
      your selected listings against them.

      For example:
      <ul>
        <li>Budget under $1,300 per month</li>
        <li>Private bathroom</li>
        <li>In-unit laundry</li>
        <li>4-month lease</li>
        <li>Furnished apartment</li>
      </ul>

      You can enter several requirements in one message.
    `;
  }

  // Handle basic conversational messages.
  if (/^(hi|hello|hey)[!.\s]*$/.test(lt.trim())) {
    return `
      Hi! I'm Seek AI, your housing comparison assistant.
      Tell me what matters most in your housing search,
      or choose one of the recommended prompts below.
    `;
  }

  if (/^(thanks|thank you)[!.\s]*$/.test(lt.trim())) {
    return "You're welcome! Let me know if you want to compare anything else.";
  }

  // Explain unsupported questions rather than inventing information.
  return `
    <b>I couldn't identify a supported comparison criterion.</b>

    I can currently compare your selected listings based on
    price, bedrooms, location, distance, lease length,
    furnishings, parking, laundry, bathrooms and transit.

    Try one of the recommended prompts below or describe
    your requirements using those features.
  `;
}

/* Chat submission and simulated response delay. */
let busyT;

function sendChat(t) {
  t = String(t || "").trim();

  if (!t || S.busy) return;

  if (seekListings().length < 2) return;

  S.chat.push({
    who: "me",
    t
  });

  S.draft = "";
  S.busy = true;

  // Prevent an earlier pending response from being duplicated.
  clearTimeout(busyT);

  render();

  // Keep the latest conversation visible.
  seekScrollToBottom();

  busyT = setTimeout(() => {
    let response;

    try {
      response = reply(t);
    } catch (error) {
      console.error("Seek AI response error:", error);

      response = `
        <b>Something went wrong while comparing your listings.</b>
        Please try your question again or choose one of the
        recommended prompts.
      `;
    }

    S.busy = false;

    S.chat.push({
      who: "ai",
      h: response
    });

    render();
    seekScrollToBottom();
  }, 900);
}

/* Scroll the conversation, not the entire browser window. */
function seekScrollToBottom() {
  requestAnimationFrame(() => {
    const messages = document.getElementById("msgs");

    if (messages && S.view === "compare") {
      messages.scrollTop = messages.scrollHeight;
    }
  });
}
