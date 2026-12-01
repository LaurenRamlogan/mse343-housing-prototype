
/* Compare listings: choose a collection and select listings. */

function vSelect() {
  const c = coll(S.cmpColl);

  const items = c ? collItems(c) : [];
  const ps = c && c.ai ? collPrefs(c) : [];
  const selected = S.sel.length;
  const ready = selected >= 2;

  const tile = (k) => {
    const its = collItems(k);
    const ok = its.length >= 2;
    const on = c && c.id === k.id;

    return `
      <button
        class="ctile ${on ? "on" : ""}"
        data-a="cmpcoll"
        data-c="${k.id}"
        ${off(
          !ok,
          its.length
            ? `Save at least 2 listings to ${k.name} to compare them.`
            : `${k.name} is empty. Save at least 2 listings here to compare them.`
        )}
        aria-pressed="${!!on}"
      >
        <span class="thumbs3">
          ${its.slice(0, 3).map((x) =>
            `<i style="background-image:url(${IMG[x.img]})"></i>`
          ).join("")}

          ${its.length ? "" : `
            <i class="none">${ic("bookmark", 20)}</i>
          `}
        </span>

        <span class="ct-t">
          <b>${collName(k)}</b>
          <small>${nListings(its.length)}</small>
        </span>

        ${on ? `
          <span class="ct-ok">${ic("check", 16)}</span>
        ` : ""}
      </button>`;
  };

  return `${mobnav()}
    <div class="bigtxt">

      <div class="ph-h">
        <h2>Compare Listings</h2>
      </div>

      <h3 class="step">1. Choose a collection</h3>

      <p class="meta">
        Choose a collection containing the listings you
        would like to compare.
      </p>

      <div class="ctiles">
        ${S.colls.map(tile).join("")}
      </div>

      ${c ? `
        <div class="step-h">
          <h3 class="step">2. Select your listings</h3>

          ${items.length > 2 ? `
            <button class="lnk" data-a="selall">
              ${selected === items.length ? "Clear all" : "Select all"}
            </button>
          ` : ""}
        </div>

        <div class="seek-selection">

          <div class="seek-selection-top">
            <div>
              <strong>Select at least 2 listings</strong>
              <p>
                Click the listings you want to compare.
                You can select more than two.
              </p>
            </div>

            <span
              class="seek-counter ${ready ? "ready" : ""}"
              role="status"
              aria-live="polite"
            >
              ${ready ? ic("check", 17) : ""}
              ${ready
                ? `${selected} listings selected`
                : `${selected} / 2 minimum`}
            </span>
          </div>

          <div class="seek-progress" aria-hidden="true">
            <span class="${selected >= 1 ? "complete" : ""}"></span>
            <span class="${selected >= 2 ? "complete" : ""}"></span>
          </div>

          <div class="seek-selection-hint">
            ${ic("sparkle", 18)}
            <span>
              <strong>Compare with Seek AI.</strong>
              Get personalized recommendations and
              explore the differences between your listings.
            </span>
          </div>

        </div>

        ${c.ai ? agentPanel(c) : ""}

        <div class="grid cgrid">
          ${items.map((x) => pickCard(x, ps)).join("")}
        </div>

        <div class="cbar">

          <span class="cbar-th">
            ${S.sel.map(byId).filter(Boolean).map((x) =>
              `<i style="background-image:url(${IMG[x.img]})"></i>`
            ).join("")}
          </span>

          <span class="cbar-n" aria-live="polite">
            <b>${selected} selected</b>

            ${ready
              ? " &middot; Ready to compare"
              : ` &middot; Select ${2 - selected} more`}
          </span>

          ${selected ? `
            <button class="lnk" data-a="selnone">
              Clear
            </button>
          ` : ""}

          <button
            class="btn bp big"
            data-a="docompare"
            ${off(!ready, "Select at least 2 listings to compare.")}
          >
            ${ic("sparkle", 22)}
            Compare${ready ? " " + selected : ""} with AI
          </button>

        </div>
      ` : S.colls.some((k) => collItems(k).length >= 2)
        ? ""
        : `
          <div class="empty">
            <b>Nothing to compare yet</b>
            Save at least 2 listings to the same collection
            to compare them.
            <br><br>
            <button class="btn bp" data-a="go" data-v="home">
              Browse listings
            </button>
          </div>
        `}
    </div>`;
}

/* Selectable listing card. */
function pickCard(x, ps) {
  const on = S.sel.includes(x.id);
  const badge = matchBadge(x, ps);

  return `
    <div class="pcwrap">
      <button
        class="card ${on ? "sel" : ""}"
        data-a="pick"
        data-id="${x.id}"
        aria-pressed="${on}"
      >
        <div class="ph"
          style="background-image:url(${IMG[x.img]})">
        </div>

        <span class="cbx">
          ${on ? ic("check", 16) : ""}
        </span>

        <div class="bd">
          <div class="pr">CA ${money(x.price)}</div>
          <div class="t">${esc(x.title)}</div>
          <div class="c">${esc(x.city)}, ON</div>
        </div>
      </button>

      ${badge}
    </div>`;
}
