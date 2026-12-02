
/* Compare Selected Listings: comparison table and Seek AI assistant. */

const COMPARE_PROMPTS = [
  {
    label: "Find my best match",
    question: "Which listing best aligns with my requirements?"
  },
  {
    label: "Compare prices",
    question: "How do the prices of these listings compare?"
  },
  {
    label: "Check laundry",
    question: "Which listings have an in-unit washer and dryer?"
  },
  {
    label: "Compare commute",
    question: "Which listing has the shortest distance and best transit?"
  },
  {
    label: "Compare lease lengths",
    question: "How do the lease lengths compare?"
  }
];

/* Display availability with an icon and descriptive text. */

function compareAvailability(value, label = "") {
  const available = Boolean(value);

  return `
    <span class="compare-availability ${available ? "available" : "unavailable"}">
      ${ic(available ? "check" : "x", 16)}
      <span>
        ${label
          ? `${esc(label)}: ${available ? "Yes" : "No"}`
          : available ? "Included" : "Not included"}
      </span>
    </span>
  `;
}

/* Highlight numerical advantages only when listings differ. */

function compareMetric(listings, key, direction, value, formatted, label) {
  const values = listings
    .map((x) => x[key])
    .filter((v) => v != null && v !== "" && Number.isFinite(Number(v)))
    .map(Number);

  if (
    value == null ||
    value === "" ||
    !Number.isFinite(Number(value)) ||
    values.length < 2
  ) {
    return `<span>${formatted}</span>`;
  }

  const target = direction === "min"
    ? Math.min(...values)
    : Math.max(...values);

  const different = Math.min(...values) !== Math.max(...values);
  const highlighted = different && Number(value) === target;

  return `
    <div class="compare-metric">
      <span class="${highlighted ? "metric-highlight" : ""}">
        ${formatted}
      </span>

      ${highlighted ? `
        <span class="compare-metric-badge">
          ${ic("check", 13)}
          ${esc(label)}
        </span>
      ` : ""}
    </div>
  `;
}

/* Main comparison page. */

function vCompare() {
  const ls = S.cmp.map(byId).filter(Boolean);
  const best = S.best;
  const collection = coll(S.cmpColl);

  if (ls.length < 2) {
    return `${mobnav()}
      <div class="empty">
        <b>Select at least two listings to compare.</b>

        <button class="btn bp" data-a="go" data-v="select">
          Back to Compare Listings
        </button>
      </div>`;
  }

  /* Comparison table sections and feature definitions. */

  const sections = [
    {
      title: "Property details",
      rows: [
        {
          label: "Monthly rent",
          icon: "tag",
          format: (x) => compareMetric(
            ls,
            "price",
            "min",
            x.price,
            `<strong>${money(x.price)}</strong>
             <span class="compare-unit">/ month</span>`,
            "Lowest rent"
          )
        },
        {
          label: "Beds / Baths",
          icon: "bed",
          format: (x) => `
            <span>${x.beds ? esc(x.beds) + " bed" : "Studio"}, ${esc(x.baths)} bath</span>
          `
        },
        {
          label: "Lease length",
          icon: "cal",
          format: (x) => `${esc(x.lease)} months`
        }
      ]
    },
    {
      title: "Amenities",
      rows: [
        {
          label: "Furnished",
          icon: "sofa",
          format: (x) => compareAvailability(x.furnished)
        },
        {
          label: "Parking",
          icon: "car",
          format: (x) => compareAvailability(x.parking)
        },
        {
          label: "Washer / Dryer",
          icon: "washer",
          format: (x) => `
            <div class="compare-amenities">
              ${compareAvailability(x.washer, "Washer")}
              ${compareAvailability(x.dryer, "Dryer")}
            </div>
          `
        },
        {
          label: "Private bathroom",
          icon: "bath",
          format: (x) => compareAvailability(x.privateBath)
        },
        {
          label: "Kitchen",
          icon: "kitchen",
          format: (x) => compareAvailability(x.kitchen)
        }
      ]
    },
    {
      title: "Location & transportation",
      rows: [
        {
          label: "Location",
          icon: "pin",
          format: (x) => `
            <div class="compare-location">
              <strong>${esc(x.city)}</strong>
              ${x.addr ? `
                <span>${esc(x.addr)}</span>
              ` : ""}
            </div>
          `
        },
        {
          label: "Distance",
          icon: "navi",
          format: (x) => compareMetric(
            ls,
            "dist",
            "min",
            x.dist,
            `${esc(x.dist)} km`,
            "Closest"
          )
        },
        {
          label: "Transit score",
          icon: "bus",
          format: (x) => {
            const score = Number(x.transit);
            const valid = x.transit != null &&
              x.transit !== "" &&
              Number.isFinite(score);

            if (!valid) return "Not available";

            const width = Math.max(0, Math.min(100, score));

            return `
              <div class="compare-transit">
                ${compareMetric(
                  ls,
                  "transit",
                  "max",
                  x.transit,
                  `<strong>${esc(x.transit)}</strong>
                   <span class="compare-unit">/ 100</span>`,
                  "Highest transit score"
                )}

                <div class="compare-score-track"
                  role="meter"
                  aria-label="Transit score"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${width}">

                  <span style="width:${width}%"></span>
                </div>
              </div>
            `;
          }
        }
      ]
    }
  ];

  /* Generate listing headers. */

  const listingHeaders = ls.map((x, i) => `
    <th
      scope="col"
      class="compare-listing-header ${best === x.id ? "best" : ""}"
    >
      <div class="compare-property">

        <button
          type="button"
          class="compare-property-image"
          data-a="open"
          data-id="${esc(x.id)}"
          aria-label="View ${esc(x.title)}"
        >
          <img
            src="${esc(IMG[x.img])}"
            alt="${esc(x.title)}"
          >

          <span class="compare-listing-number">
            Listing ${i + 1}
          </span>

          ${best === x.id ? `
            <span class="seek-recommended">
              ${ic("sparkle", 15)}
              Recommended
            </span>
          ` : ""}
        </button>

        <div class="compare-property-info">

          <div class="compare-property-price">
            ${money(x.price)}
            <span>/ month</span>
          </div>

          <div class="compare-property-title">
            ${esc(x.title)}
          </div>

          <div class="compare-property-city">
            ${ic("pin", 15)}
            ${esc(x.city)}
          </div>

          <button
            type="button"
            class="compare-view-listing"
            data-a="open"
            data-id="${esc(x.id)}"
          >
            View listing
            ${ic("right", 16)}
          </button>

        </div>
      </div>
    </th>
  `).join("");

  /* Generate grouped comparison rows. */

  const comparisonRows = sections.map((section) => `
    <tr class="compare-section-row">
      <th colspan="${ls.length + 1}">
        ${esc(section.title)}
      </th>
    </tr>

    ${section.rows.map((row, index) => `
      <tr class="compare-data-row ${index % 2 ? "alternate" : ""}">

        <th scope="row" class="compare-feature">
          <span class="compare-feature-label">
            <span class="compare-feature-icon">
              ${ic(row.icon, 19)}
            </span>

            ${esc(row.label)}
          </span>
        </th>

        ${ls.map((x) => `
          <td class="${best === x.id ? "best" : ""}">
            ${row.format(x)}
          </td>
        `).join("")}

      </tr>
    `).join("")}
  `).join("");

  /* Generate recommended prompt pills. */

  const promptPills = COMPARE_PROMPTS.map((p, i) => `
    <button
      type="button"
      class="seek-pill"
      data-seek-prompt="${i}"
      title="${esc(p.question)}"
      ${S.busy ? "disabled" : ""}
    >
      ${ic("sparkle", 16)}
      ${esc(p.label)}
    </button>
  `).join("");

  /* Generate previous conversation messages. */

  const messages = S.chat.map((m) =>
    m.who === "me"
      ? `<div class="bub me">${esc(m.t)}</div>`
      : `
        <div class="seek-message">
          <span class="seek-avatar">
            ${ic("sparkle", 19)}
          </span>

          <div class="seek-message-content">
            <span class="seek-message-name">
              Seek AI
            </span>

            <div class="bub ai">${m.h}</div>
          </div>
        </div>
      `
  ).join("");

  /* Render the comparison and chat interface. */

  return `${mobnav()}
    <section class="seek-compare-page">

      <div class="ph-h seek-page-heading">
        <div>
          <h2>Compare Selected Listings</h2>

          <p class="meta">
            Comparing ${ls.length} listings
            ${collection
              ? ` &middot; ${collName(collection)}`
              : ""}
          </p>
        </div>

        <button class="btn bl" data-a="go" data-v="select">
          ${ic("left", 18)}
          Back to Compare Listings
        </button>
      </div>

      <!-- Seek AI entry point -->

      <div class="seek-intro">

        <span class="seek-avatar large">
          ${ic("sparkle", 26)}
        </span>

        <div class="seek-intro-text">
          <strong>Not sure which listing to choose?</strong>

          <p>
            Seek AI can compare your options based on your
            budget, requirements and preferences.
          </p>
        </div>

        <button
          type="button"
          class="seek-start"
          data-seek-start
        >
          ${ic("sparkle", 18)}
          Ask Seek AI
        </button>

      </div>

      <!-- Redesigned comparison card -->

      <section class="compare-panel">

        <div class="compare-panel-header">
          <div>
            <h3>Side-by-side comparison</h3>
            <p>Explore the differences between your selected listings.</p>
          </div>

          <span class="compare-count">
            ${ic("compare", 17)}
            ${ls.length} listings
          </span>
        </div>

        <div
          class="seek-table-wrap"
          tabindex="0"
          role="region"
          aria-label="Listing comparison table"
        >
          <table
            class="ct seek-table"
            style="min-width:${190 + ls.length * 230}px"
          >
            <thead>
              <tr>
                <th scope="col" class="compare-feature-heading">

                  <span class="compare-heading-icon">
                    ${ic("compare", 24)}
                  </span>

                  <strong>Features</strong>

                  <span class="compare-heading-description">
                    Compare what each property has to offer.
                  </span>

                </th>

                ${listingHeaders}
              </tr>
            </thead>

            <tbody>
              ${comparisonRows}
            </tbody>
          </table>
        </div>

        <div class="compare-panel-footer">
          ${ic("info", 16)}
          <span>
            Based on available listing information.
            Highlighted values indicate relative advantages,
            not necessarily the best overall match.
          </span>
        </div>

      </section>

      <!-- Seek AI chat -->

      <section
        class="chat seek-chat"
        id="seek-chat"
        aria-labelledby="seek-title"
      >

        <header class="seek-header">

          <span class="seek-avatar large">
            ${ic("sparkle", 26)}
          </span>

          <div class="seek-header-text">
            <h3 id="seek-title">Seek AI</h3>
            <p>Your housing comparison assistant</p>
          </div>

          <span class="seek-context">
            ${ls.length} listings selected
          </span>

        </header>

        <!-- Scrollable conversation -->

        <div
          class="msgs"
          id="msgs"
          role="log"
          aria-live="polite"
          aria-label="Conversation with Seek AI"
          tabindex="0"
        >

          <div class="seek-message">

            <span class="seek-avatar">
              ${ic("sparkle", 19)}
            </span>

            <div class="seek-message-content">

              <span class="seek-message-name">
                Seek AI
              </span>

              <div class="bub ai">
                <b>Let's find the right place for you.</b>

                I can help you compare your ${ls.length}
                selected listings, identify trade-offs,
                and determine which best meets your needs.

                <br><br>

                Choose a recommended prompt below or
                ask me your own question.
              </div>

            </div>
          </div>

          ${messages}

          ${S.busy ? `
            <div class="seek-message">

              <span class="seek-avatar">
                ${ic("sparkle", 19)}
              </span>

              <div class="seek-message-content">

                <span class="seek-message-name">
                  Seek AI is comparing your listings...
                </span>

                <div
                  class="dots"
                  role="status"
                  aria-label="Seek AI is preparing a response"
                >
                  <i></i>
                  <i></i>
                  <i></i>
                </div>

              </div>
            </div>
          ` : ""}

        </div>

        <!-- Recommended prompts and message input -->

        <div class="seek-footer">

          <div class="seek-prompts">

            <span class="seek-prompt-heading">
              ${ic("sparkle", 17)}
              Recommended prompts
            </span>

            <div class="seek-pills">
              ${promptPills}
            </div>

          </div>

          <form class="compose" data-a="chatform">

            <input
              id="chatin"
              placeholder="Ask Seek AI about your listings..."
              aria-label="Message Seek AI"
              autocomplete="off"
              value="${esc(S.draft || "")}"
              data-a="draft"
            >

            ${S.busy ? `
              <button
                type="button"
                class="send stop"
                data-a="stop"
                aria-label="Stop response"
              >
                ${ic("stop", 18)}
              </button>
            ` : `
              <button
                type="submit"
                class="send"
                aria-label="Send message"
              >
                ${ic("up", 22)}
              </button>
            `}

          </form>

          <p class="seek-disclaimer">
            ${ic("info", 14)}

            Seek AI uses available listing information.
            Verify details before contacting a landlord.
          </p>

        </div>

      </section>

    </section>`;
}

/* Handle recommended prompts and the Ask Seek AI button. */

document.addEventListener("click", (e) => {
  const prompt = e.target.closest("[data-seek-prompt]");
  const start = e.target.closest("[data-seek-start]");

  if (S.view !== "compare") return;

  if (prompt && !S.busy) {
    const item = COMPARE_PROMPTS[
      Number(prompt.dataset.seekPrompt)
    ];

    if (item) sendChat(item.question);
  }

  if (start) {
    const chat = document.getElementById("seek-chat");
    const input = document.getElementById("chatin");

    if (chat) {
      chat.scrollIntoView({
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches ? "auto" : "smooth",
        block: "start"
      });
    }

    if (input) {
      input.focus({
        preventScroll: true
      });
    }
  }
});

/* Clear pending responses when starting a new comparison. */

document.addEventListener("click", (e) => {
  const button = e.target.closest('[data-a="docompare"]');

  if (!button || S.sel.length < 2) return;

  clearTimeout(busyT);

  S.busy = false;
  S.draft = "";
}, true);
