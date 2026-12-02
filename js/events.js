/* Event handling: one delegated click, input, submit and key handler for the whole app. */
const app = document.getElementById("app"),
  layer = document.getElementById("layer");
function onClick(e) {
  const t = e.target.closest("[data-a]");
  if (S.pop && !e.target.closest('.pop,.sbox,[data-a="pop"]')) {
    S.pop = null;
    if (!t || t.dataset.a === "scrim") {
      render();
      return;
    }
  }
  if (!t) return;
  if (t.getAttribute("aria-disabled") === "true") return;
  const a = t.dataset.a,
    id = t.dataset.id;
  if (
    t.tagName === "INPUT" ||
    t.tagName === "SELECT" ||
    t.tagName === "FORM" ||
    t.tagName === "TEXTAREA"
  )
    return;
  switch (a) {
    case "go":
      go(t.dataset.v);
      break;
    case "dev":
      dev(t.dataset.w || "This feature");
      break;
    case "pop":
      S.pop = S.pop === t.dataset.p ? null : t.dataset.p;
      if (S.pop === "filter") {
        S.df = Object.assign({}, S.f);
        S.leaseOpen = false;
      }
      render();
      break;
    case "search":
      runSearch(document.getElementById("q").value);
      break;
    case "runq":
      runSearch(t.dataset.q);
      break;
    case "clearrecent":
      S.recent = [];
      save();
      render();
      break;
    case "unq":
      S.q = "";
      S.applied = "";
      render();
      break;
    case "ungrp":
      S.groups = S.groups.filter((g) => g !== t.dataset.g);
      render();
      break;
    case "unf": {
      const k = t.dataset.k,
        b = blankF();
      if (k === "price") {
        S.f.min = "";
        S.f.max = "";
      } else if (k === "furn") {
        S.f.furnYes = false;
        S.f.furnNo = false;
      } else S.f[k] = b[k];
      S.activePreset = "";
      render();
      break;
    }
    case "clearall":
      S.f = blankF();
      S.groups = [];
      S.q = "";
      S.applied = "";
      S.activePreset = "";
      S.pop = null;
      render();
      break;
    case "step": {
      const k = t.dataset.k,
        d = +t.dataset.d;
      S.df[k] = Math.max(0, Math.min(5, S.df[k] + d));
      render();
      break;
    }
    case "locopen":
      S.modal = { k: "loc", name: S.loc.name, p: S.loc.p.slice(), ri: S.ri, q: S.loc.name, typing: false };
      render();
      break;
    case "locpick": {
      const pl = PLACES.find((p) => p.name === t.dataset.n);
      locSetPlace(S.modal, pl.name, pl.p.slice());
      document.getElementById("locr")?.focus();
      break;
    }
    case "locme": {
      // "Use my current location": ask the browser, then centre the map there.
      const m = S.modal;
      if (!navigator.geolocation) {
        toast("Your browser can't share your location. Type a place instead.");
        break;
      }
      toast("Finding your location…");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (S.modal !== m) return;
          locSetPlace(m, "Current location", fromLL(pos.coords.latitude, pos.coords.longitude));
          toast("Showing listings around your current location.");
        },
        () => toast("Couldn't get your location. Check your location permission, or type a place instead."),
        { timeout: 10000 },
      );
      break;
    }
    case "locapply": {
      const m = S.modal;
      S.loc = { name: m.name, p: m.p };
      S.ri = m.ri;
      S.modal = null;
      save();
      render();
      const n = results().length;
      toast(`Showing ${n} listing${n === 1 ? "" : "s"} ${S.ri >= ANY_R ? "at any distance from" : "within " + RADII[S.ri] + " km of"} ${S.loc.name}.`);
      break;
    }
    case "smode":
      // Manual search / Search with AI tabs
      S.smode = t.dataset.m;
      S.pop = null;
      render();
      document.getElementById(S.smode === "ai" ? "aiq" : "q")?.focus();
      break;
    case "aictx":
      S.aiColl = t.dataset.c;
      S.pop = null;
      render();
      break;
    case "newctx":
      S.pop = null;
      S.modal = { k: "newctx" };
      render();
      document.getElementById("ctxname")?.focus();
      break;
    case "aiex":
      // Example prompt: put it in the box so it can be tweaked before searching.
      S.aiq = t.dataset.q;
      render();
      document.getElementById("aiq")?.focus();
      break;
    case "undoai": {
      const u = S.undoAi;
      if (!u) break;
      coll(u.c).added = u.added;
      S.undoAi = null;
      save();
      render();
      toast("Undone. Your agent is back the way it was.");
      break;
    }
    case "closepop":
      // The x in the filter panel: close without applying, like clicking outside.
      S.pop = null;
      render();
      document.querySelector('[aria-label="Filters"]')?.focus();
      break;
    case "leasedd":
      S.leaseOpen = !S.leaseOpen;
      render();
      break;
    case "apply":
      S.f = Object.assign({}, S.df);
      S.pop = null;
      if (
        S.activePreset !== "" &&
        JSON.stringify(S.presets[S.activePreset].f) !== JSON.stringify(S.f)
      )
        S.activePreset = "";
      render();
      toast(results().length + " listings match your filters.");
      break;
    case "resetf":
      S.df = blankF();
      S.activePreset = "";
      render();
      break;
    case "savepreset":
      S.modal = { k: "preset" };
      render();
      setTimeout(() => {
        const p = document.getElementById("presetname");
        p && p.focus();
      }, 0);
      break;
    case "open": {
      const x = byId(id);
      if (!x) break;
      S.overlay = { id };
      S.modal = null;
      render();
      break;
    }
    case "closeov":
      S.overlay = null;
      render();
      break;
    case "save": {
      // Already saved: start from its collections. New save: nothing ticked; the suggested
      // collection is highlighted in the popup but the user ticks it themselves.
      const cur = S.colls.filter((c) => c.items.includes(id)).map((c) => c.id);
      S.modal = {
        k: "savecoll",
        step: "pick",
        id,
        picks: cur,
        likes: [],
        wishes: [],
        text: "",
      };
      render();
      break;
    }
    case "savecolls": {
      const m = S.modal,
        added = [],
        removed = [];
      // Remember where the listing was saved (and its feedback) so Undo can put it back.
      S.undo = {
        id: m.id,
        prev: S.colls.map((c) => ({ c: c.id, has: c.items.includes(m.id), note: c.notes[m.id] })),
      };
      S.colls.forEach((c) => {
        const has = c.items.includes(m.id),
          want = m.picks.includes(c.id);
        if (want && !has) {
          c.items.push(m.id);
          added.push(c);
        }
        if (!want && has) {
          c.items = c.items.filter((x) => x !== m.id);
          delete c.notes[m.id];
          removed.push(c);
        }
      });
      save();
      const ais = m.picks.map(coll).filter((c) => c.ai);
      if (ais.length) {
        // Feedback step. Start from any note already left in one of these collections.
        const n = ais.map((c) => c.notes[m.id]).find(Boolean);
        if (n) Object.assign(m, { likes: n.likes.slice(), wishes: n.wishes.slice(), text: n.text });
        m.step = "fb";
        render();
        document.querySelector(".modal .fbchip")?.focus();
      } else {
        S.modal = null;
        render();
        if (added.length || removed.length)
          toast(
            added.length
              ? "Saved to " + added.map((c) => c.name).join(" and ") + "."
              : "Removed from " + removed.map((c) => c.name).join(" and ") + ".",
            { label: "Undo", a: "undosave" },
          );
      }
      break;
    }
    case "undosave": {
      const u = S.undo;
      if (!u) break;
      S.colls.forEach((c) => {
        const p = u.prev.find((q) => q.c === c.id);
        c.items = c.items.filter((x) => x !== u.id);
        delete c.notes[u.id];
        if (p && p.has) c.items.push(u.id);
        if (p && p.note) c.notes[u.id] = p.note;
      });
      S.undo = null;
      save();
      S.modal = null;
      render();
      toast("Undone. The listing is back the way it was.");
      break;
    }
    case "cmpnow":
      // Open Compare Listings with this collection chosen and this listing already selected.
      S.cmpColl = t.dataset.c;
      go("select");
      S.sel = [id];
      render();
      break;
    case "unpref": {
      const c = coll(t.dataset.c),
        k = t.dataset.t,
        p = collPrefs(c).find((q) => q.t === k),
        n = c.added.find((a) => a.t === k);
      S.undoPref = {
        c: c.id,
        notes: JSON.parse(JSON.stringify(c.notes)),
        added: JSON.parse(JSON.stringify(c.added)),
      };
      // Remove it whether it was learned from feedback, added by you, or both.
      c.added = c.added.filter((a) => a.t !== k && !(p && a.label === p.label));
      dropPref(c, k);
      save();
      S.flash = null;
      render();
      toast(
        n && n.text
          ? "Note removed from your agent."
          : `Removed. Your agent won't look for "${p ? p.label : "that"}".`,
        { label: "Undo", a: "undopref" },
      );
      break;
    }
    case "addpref":
      S.modal = { k: "addpref", c: t.dataset.c, picks: [], budget: "", text: "" };
      render();
      document.querySelector(".modal .fbchip, #apbudget")?.focus();
      break;
    case "apchip": {
      const m = S.modal,
        k = t.dataset.k;
      m.picks = m.picks.includes(k) ? m.picks.filter((x) => x !== k) : m.picks.concat(k);
      render();
      document.querySelector(`.modal [data-k="${k}"]`)?.focus();
      break;
    }
    case "apsave": {
      const m = S.modal,
        c = coll(m.c),
        add = [];
      m.picks.forEach((k) => add.push({ t: "m:" + k, label: ADD_OPTS.find((o) => o[0] === k)[1] }));
      if (+m.budget > 0) {
        c.added = c.added.filter((a) => a.t !== "m:budget");
        add.push({ t: "m:budget", label: `Under ${money(+m.budget)}/month` });
      }
      if (m.text.trim()) add.push({ t: "note:" + Date.now(), text: m.text.trim() });
      c.added.push(...add);
      save();
      // Briefly highlight what was just added.
      S.flash = add.map((a) => a.label || a.text);
      S.modal = null;
      render();
      if (S.view === "saved") document.getElementById("coll_" + c.id)?.scrollIntoView({ block: "start" });
      toast("Added. Your agent will use this to find listings for " + c.name + ".");
      setTimeout(() => (S.flash = null), 2500);
      break;
    }
    case "agentpage":
      S.agentColl = t.dataset.c;
      S.agentBack = S.view; // so the agent page can go back to search or to Saved
      go("agent");
      break;
    case "undopref": {
      const u = S.undoPref;
      if (!u) break;
      coll(u.c).added = u.added;
      coll(u.c).notes = u.notes;
      S.undoPref = null;
      save();
      render();
      break;
    }
    case "editfb": {
      // Feedback for one collection only, opened from a saved card.
      const n = coll(t.dataset.c).notes[id] || { likes: [], wishes: [], text: "" };
      S.modal = {
        k: "savecoll",
        step: "fb",
        edit: true,
        id,
        picks: [t.dataset.c],
        likes: n.likes.slice(),
        wishes: n.wishes.slice(),
        text: n.text,
      };
      render();
      document.querySelector(".modal .fbchip")?.focus();
      break;
    }
    case "fbchip": {
      const l = S.modal[t.dataset.g],
        k = t.dataset.k,
        i = l.indexOf(k);
      if (i >= 0) l.splice(i, 1);
      else l.push(k);
      render();
      document.querySelector(`.modal [data-g="${t.dataset.g}"][data-k="${k}"]`)?.focus();
      break;
    }
    case "skipfb":
      S.modal = null;
      render();
      toast("Saved without feedback.");
      break;
    case "savefb": {
      const m = S.modal,
        ais = m.picks.map(coll).filter((c) => c.ai);
      ais.forEach(
        (c) =>
          (c.notes[m.id] = { likes: m.likes.slice(), wishes: m.wishes.slice(), text: m.text.trim() }),
      );
      save();
      m.step = "done";
      render();
      document.getElementById("fbdonebtn")?.focus();
      break;
    }
    case "addcoll":
      S.modal.adding = true;
      render();
      document.getElementById("collname")?.focus();
      break;
    case "canceladd":
      S.modal.adding = false;
      render();
      break;
    case "newcoll":
      S.modal = { k: "newcoll" };
      render();
      document.getElementById("collname")?.focus();
      break;
    case "cmpcoll":
      if (S.cmpColl !== t.dataset.c) S.sel = [];
      S.cmpColl = t.dataset.c;
      if (S.view === "select") render();
      else {
        S.sel = [];
        go("select");
      }
      break;
    case "pick": {
      const i = S.sel.indexOf(id);
      if (i >= 0) S.sel.splice(i, 1);
      else S.sel.push(id);
      render();
      break;
    }
    case "delcoll":
      S.modal = { k: "delcoll", c: t.dataset.c };
      render();
      document.getElementById("delok")?.focus();
      break;
    case "delcollok": {
      const i = S.colls.findIndex((c) => c.id === S.modal.c),
        c = S.colls[i];
      S.colls.splice(i, 1);
      S.undoDel = { c, i };
      // Forget it anywhere else it was chosen.
      if (S.cmpColl === c.id) {
        S.cmpColl = null;
        S.sel = [];
      }
      if (S.agentColl === c.id) S.agentColl = null;
      if (S.aiColl === c.id) S.aiColl = null;
      save();
      S.modal = null;
      render();
      toast("Deleted " + c.name + ".", { label: "Undo", a: "undodel" });
      break;
    }
    case "undodel": {
      const u = S.undoDel;
      if (!u) break;
      S.colls.splice(Math.min(u.i, S.colls.length), 0, u.c);
      S.undoDel = null;
      save();
      render();
      toast("Restored " + u.c.name + ".");
      break;
    }
    case "selall": {
      const all = collItems(coll(S.cmpColl)).map((x) => x.id);
      S.sel = S.sel.length === all.length ? [] : all;
      render();
      break;
    }
    case "selnone":
      S.sel = [];
      render();
      break;
    case "docompare":
      if (S.sel.length < 2) break;
      S.cmp = S.sel.slice();
      S.chat = [];
      S.best = null;
      S.awaitReqs = false;
      go("compare");
      break;
    case "prompts":
      S.modal = { k: "prompts" };
      render();
      break;
    case "usep":
      S.modal = null;
      S.draft = t.dataset.p;
      render();
      document.getElementById("chatin").focus();
      break;
    case "stop":
      clearTimeout(busyT);
      S.busy = false;
      S.chat.push({ who: "ai", h: "<i>Response stopped.</i>" });
      render();
      break;
    case "closem":
      S.modal = null;
      render();
      break;
    case "scrim":
      if (e.target === t) {
        S.modal = null;
        render();
      }
      break;
    case "goverify":
      go("privacy");
      break;
    case "hideunv":
      S.unvHidden = true; // hidden for this visit; it comes back after a reload
      render();
      break;
    case "snap":
      S.face = "scan";
      render();
      setTimeout(() => {
        S.face = "done";
        render();
      }, 1800);
      break;
    case "retake":
      S.face = "idle";
      render();
      break;
    case "finishverify":
      S.verified = true;
      save();
      S.face = "idle";
      go("verified");
      break;
    case "newlisting":
      S.nl = blankNL();
      S.nlErr = {};
      go("newl");
      break;
    case "addphoto":
      S.nl.photo = true;
      S.nlErr.photo = "";
      render();
      break;
    case "previewdoc":
      S.modal = { k: "docpreview", doc: t.dataset.k };
      render();
      break;
    case "replacedoc":
      document.getElementById("n_" + t.dataset.k).click();
      break;
    case "removedoc":
      S.nl[t.dataset.k] = null;
      render();
      toast("Document removed.");
      break;
    case "savedraft": {
      const i = S.drafts.findIndex((d) => d.id === S.nl.id);
      if (i >= 0) S.drafts[i] = Object.assign({}, S.nl);
      else S.drafts.push(Object.assign({}, S.nl));
      save();
      S.modal = { k: "draft" };
      render();
      break;
    }
    case "draftdone":
      S.modal = null;
      S.myTab = "Drafted";
      go("my");
      break;
    case "editdraft":
      S.nl = Object.assign(
        {},
        S.drafts.find((d) => d.id === id),
      );
      S.nlErr = {};
      go("newl");
      break;
    case "editlisting": {
      const x = byId(id);
      S.nl = x.src
        ? Object.assign({}, x.src)
        : Object.assign(blankNL(), {
            id: x.id,
            photo: true,
            type: x.type,
            price: String(x.price),
            beds: String(Math.min(x.beds, 4)),
            baths: String(Math.min(x.baths, 4)),
            bathType: x.privateBath ? "Private" : "Shared",
            furnished: x.furnished,
            addr: x.addr,
            city: x.city,
            lease: String(x.lease),
            desc: x.desc,
            people: "2",
          });
      S.overlay = null;
      S.nlErr = {};
      go("newl");
      break;
    }
    case "backedit":
      go("newl");
      break;
    case "publish": {
      const x = nlToListing(S.nl, "Active");
      const i = S.mine.findIndex((m) => m.id === x.id);
      if (i >= 0) S.mine[i] = x;
      else S.mine.unshift(x);
      S.drafts = S.drafts.filter((d) => d.id !== x.id);
      S.inboxListingId = x.id;
      S.thread = null;
      S.docs = { app: "Not sent", appName: null, tour: "No tour scheduled", lease: "Not sent", leaseName: null };
      S.application = null;
      S.lease = null;
      save();
      S.lastPub = x.id;
      S.nl = null;
      go("published");
      break;
    }
    case "resetdemo":
      try {
        Object.keys(localStorage)
          .filter((k) => k.startsWith("mh_"))
          .forEach((k) => localStorage.removeItem(k));
      } catch (err) {}
      S.verified = false;
      S.colls = COLLS0();
      S.cmpColl = null;
      S.sel = [];
      S.mine = MINE0.slice();
      S.drafts = [];
      S.recent = ["Apartments in Waterloo", "Apartments in Toronto"];
      S.thread = null;
      S.threads = null;
      S.myLease = null;
      S.myApp = null;
      S.myLeaseSent = false;
      S.conv = 0;
      S.inboxRead = false;
      S.muted = false;
      S.inboxListingId = "m1";
      S.docs = { app: "Not sent", appName: null, tour: "No tour scheduled", lease: "Not sent", leaseName: null };
      S.application = null;
      S.lease = null;
      S.f = blankF();
      S.groups = [];
      S.q = "";
      S.applied = "";
      S.verify = { first: "", last: "", dob: "", job: "", phone: "", id: false };
      S.loc = LOC0();
      S.ri = ANY_R;
      S.smode = "manual";
      S.aiColl = null;
      S.aiq = "";
      go("home");
      toast("Demo reset.");
      break;
    case "openconv":
      S.conv = +t.dataset.i;
      S.jasonNew = false; // they've seen the list and picked a conversation
      render();
      document.getElementById("dmin")?.focus();
      break;
    case "mute":
      S.muted = !S.muted;
      render();
      toast(S.muted ? "Conversation muted." : "Conversation unmuted.");
      break;
    case "mytab":
      S.myTab = t.dataset.t;
      render();
      break;
    case "applicants":
      if (id && id !== S.inboxListingId) {
        S.inboxListingId = id;
        S.thread = null;
        S.docs = { app: "Not sent", appName: null, tour: "No tour scheduled", lease: "Not sent", leaseName: null };
        S.application = null;
        S.lease = null;
        save();
      }
      S.modal = { k: "applicants" };
      render();
      break;
    case "viewapp":
      S.modal = { k: "app", i: +t.dataset.i };
      render();
      break;
    case "sendlease":
      prepareLease(t.dataset.n);
      break;
    case "leasepreview":
      S.modal = { k: "leaseprep", preview: true };
      render();
      break;
    case "leaseedit":
      S.modal = { k: "leaseprep", preview: false };
      render();
      break;
    case "confirmlease":
      sendPreparedLease();
      break;
    case "viewmyapp":
      S.modal = { k: "myapp" };
      render();
      break;
    case "viewmylease":
      S.modal = { k: "mylease" };
      render();
      break;
    case "viewlease":
      S.modal = { k: "leaseprep", preview: true, sent: true };
      render();
      break;
    case "sendapp":
      S.modal = null; // also used from the "Application required" popup
      sendApplication();
      break;
    case "viewapplication":
      S.modal = { k: "application" };
      render();
      break;
  }
}
app.addEventListener("click", onClick);
layer.addEventListener("click", onClick);
function onInput(e) {
  const t = e.target,
    a = t.dataset.a;
  if (!a) return;
  const discrete = t.type === "checkbox" || t.type === "file" || t.tagName === "SELECT";
  if (discrete !== (e.type === "change")) return;
  if (a === "pickcoll") {
    const p = S.modal.picks,
      c = t.dataset.c;
    S.modal.picks = t.checked ? p.concat(c) : p.filter((x) => x !== c);
    render();
  } else if (a === "apbudget" || a === "aptext") {
    const m = S.modal;
    if (a === "apbudget") {
      t.value = t.value.replace(/[^0-9]/g, "");
      m.budget = t.value;
    } else m.text = t.value;
    const b = document.querySelector('[data-a="apsave"]');
    if (b) {
      if (apAny(m)) {
        b.removeAttribute("aria-disabled");
        delete b.dataset.tip;
      } else {
        b.setAttribute("aria-disabled", "true");
        b.dataset.tip = "Pick something, enter a budget or write a note.";
      }
    }
  } else if (a === "fbtext") {
    const m = S.modal;
    m.text = t.value;
    // Update the button without re-rendering, so typing isn't interrupted.
    const b = document.querySelector('[data-a="savefb"]');
    if (b) {
      const none = !m.likes.length && !m.wishes.length && !m.text.trim();
      if (none) {
        b.setAttribute("aria-disabled", "true");
        b.dataset.tip = "Pick a chip or write a comment, or press Skip.";
      } else {
        b.removeAttribute("aria-disabled");
        delete b.dataset.tip;
      }
    }
  } else if (a === "q") {
    S.q = t.value;
    if (S.pop !== "recent") {
      S.pop = "recent";
      render();
    }
  } else if (a === "df") {
    S.df[t.dataset.k] = t.type === "select-one" ? t.value : t.value.replace(/[^0-9]/g, "");
    if (t.tagName === "SELECT") render();
  } else if (a === "aiq") {
    S.aiq = t.value;
  } else if (a === "locr") {
    // Radius menu: redraw only the map, so the popup isn't rebuilt.
    S.modal.ri = +t.value;
    locRefresh(S.modal);
  } else if (a === "locq") {
    // Typing a place: update just the suggestions, so the map keeps running.
    S.modal.q = t.value;
    S.modal.typing = true;
    t.setAttribute("aria-expanded", "true");
    document.getElementById("locsugbox").innerHTML = locSug(S.modal);
  } else if (a === "dfl") {
    // Lease length checkboxes. "Any" clears the rest.
    const v = t.value === "any" ? 0 : +t.value;
    if (!v) S.df.lease = [];
    else
      S.df.lease = t.checked
        ? S.df.lease.concat(v).sort((x, y) => x - y)
        : S.df.lease.filter((x) => x !== v);
    render();
  } else if (a === "dfc") {
    S.df[t.dataset.k] = t.checked;
  } else if (a === "grp") {
    const g = t.value;
    S.groups = t.checked ? S.groups.concat(g) : S.groups.filter((x) => x !== g);
    render();
  } else if (a === "preset") {
    S.activePreset = t.value;
    if (t.value !== "") {
      S.df = Object.assign(blankF(), S.presets[+t.value].f);
      S.f = Object.assign({}, S.df);
      toast("Preset applied: " + S.presets[+t.value].name);
    }
    render();
  } else if (a === "draft") {
    S.draft = t.value;
  } else if (a === "vf") {
    S.verify[t.dataset.k] = t.value;
    if (S.vErr[t.dataset.k]) {
      S.vErr[t.dataset.k] = "";
      render();
    }
  } else if (a === "idfile") {
    if (t.files[0]) {
      S.verify.id = t.files[0].name;
      S.vErr.id = "";
      render();
    }
  } else if (a === "rentaldoc") {
    if (t.files[0]) {
      const f = t.files[0];
      S.nl[t.dataset.k] = {
        name: f.name,
        type: f.name.toLowerCase().endsWith(".pdf") ? "PDF document" : "Word document",
      };
      render();
      toast("Document added.");
    }
  } else if (a === "leasefield") {
    S.lease[t.dataset.k] = t.value;
    save();
  } else if (a === "nf" || a === "nfc") {
    S.nl[t.dataset.k] = a === "nfc" ? t.checked : t.value;
    if (S.nlErr[t.dataset.k]) {
      S.nlErr[t.dataset.k] = "";
      t.closest(".fld")?.classList.remove("bad");
      const er = t.closest(".fld")?.querySelector(".err");
      er && er.remove();
    }
    document.getElementById("nlprev").innerHTML = nlPreview();
  }
}
app.addEventListener("input", onInput);
app.addEventListener("change", onInput);
layer.addEventListener("input", onInput);
layer.addEventListener("change", onInput);
app.addEventListener("focusin", (e) => {
  if (e.target.id === "q" && S.pop !== "recent") {
    S.pop = "recent";
    render();
  }
});
function onSubmit(e) {
  const f = e.target,
    a = f.dataset.a;
  e.preventDefault();
  if (a === "chatform") sendChat(document.getElementById("chatin").value);
  if (a === "collform") {
    const n = document.getElementById("collname").value.trim();
    if (!n) return;
    if (S.colls.some((c) => c.name.toLowerCase() === n.toLowerCase())) {
      toast("You already have a collection called " + n + ".");
      return;
    }
    const c = {
      id: "c" + Date.now(),
      name: n,
      ai: document.getElementById("collai").checked,
      items: [],
    };
    S.colls.push(c);
    c.notes = {};
    if (S.modal.k === "savecoll") {
      // Select the new collection; it is saved when the user presses Save.
      S.modal.picks.push(c.id);
      S.modal.adding = false;
    } else {
      S.modal = null;
      toast("Collection created: " + n);
    }
    save();
    render();
  }
  if (a === "aiform") {
    // AI search: add what was understood to the current context's "Looking for".
    const text = document.getElementById("aiq").value.trim(),
      c = coll(S.aiColl);
    if (!text) {
      toast("Describe what you're looking for first.");
      return;
    }
    S.undoAi = { c: c.id, added: JSON.parse(JSON.stringify(c.added)) };
    const added = aiApply(c, text);
    S.aiq = "";
    S.flash = added;
    save();
    render();
    document.getElementById("aiq")?.focus();
    toast(
      added.length
        ? `Added ${added.length} thing${added.length === 1 ? "" : "s"} to your ${c.name} agent. Listings are ranked by match.`
        : `Saved your note to ${c.name}. Try mentioning budget, bedrooms, laundry, parking, furnished, transit, lease length or distance to campus.`,
      { label: "Undo", a: "undoai" },
    );
    setTimeout(() => (S.flash = null), 2500);
  }
  if (a === "ctxform") {
    // New search context: an AI collection, optionally started with what you're looking for.
    const n = document.getElementById("ctxname").value.trim(),
      needs = document.getElementById("ctxneeds").value.trim();
    if (!n) return;
    if (S.colls.some((c) => c.name.toLowerCase() === n.toLowerCase())) {
      toast("You already have a context or collection called " + n + ".");
      return;
    }
    const c = { id: "c" + Date.now(), name: n, ai: true, items: [], notes: {}, added: [] };
    S.colls.push(c);
    S.aiColl = c.id;
    S.smode = "ai";
    S.flash = needs ? aiApply(c, needs) : null;
    save();
    S.modal = null;
    if (S.view !== "home") go("home");
    else render();
    toast(`Created ${n}. It's also in Saved Listings as an AI collection.`);
    setTimeout(() => (S.flash = null), 2500);
  }
  if (a === "presetform") {
    const n = document.getElementById("presetname").value.trim();
    if (!n) return;
    S.presets.push({ name: n, f: Object.assign({}, S.df) });
    S.activePreset = String(S.presets.length - 1);
    S.f = Object.assign({}, S.df);
    save();
    S.modal = null;
    S.pop = null;
    render();
    toast("Preset saved: " + n);
  }
  if (a === "dmform") {
    const i = document.getElementById("dmin");
    if (i.value.trim()) {
      if (S.conv) convThread(S.conv).push({ me: 1, t: i.value.trim() });
      else {
        S.thread.push({ me: 1, t: i.value.trim() });
        S.jasonNew = false;
        save();
      }
      i.value = "";
      render();
    }
  }
  if (a === "verifyform") {
    const v = S.verify,
      er = {};
    if (!v.first.trim()) er.first = "Enter your first name.";
    if (!v.last.trim()) er.last = "Enter your last name.";
    if (!v.dob) er.dob = "Enter your date of birth.";
    if (!v.job) er.job = "Choose an occupation.";
    if (!/^[\d\s()+-]{10,}$/.test(v.phone))
      er.phone = "Enter a 10-digit phone number, e.g. 519 555 0123.";
    if (!v.id) er.id = "Upload a photo of your government ID.";
    S.vErr = er;
    if (Object.keys(er).length) {
      render();
      const k = Object.keys(er)[0];
      const el = document.getElementById("v_" + k);
      el && el.focus();
    } else {
      S.face = "idle";
      go("face");
    }
  }
  if (a === "myappform") {
    const v = {},
      err = {};
    MYAPP_FIELDS.forEach(([k, l, req]) => {
      v[k] = document.getElementById("ma_" + k).value.trim();
      if (req && !v[k]) err[k] = k === "people" ? "Enter how many people are moving in." : "Enter your " + l.toLowerCase() + ".";
    });
    if (v.people && !(+v.people >= 1)) err.people = "Enter at least 1 person.";
    if (Object.keys(err).length) {
      S.modal = { k: "myapp", v, err };
      render();
      document.getElementById("ma_" + Object.keys(err)[0]).focus();
      return;
    }
    submitMyApp(v);
  }
  if (a === "signlease") {
    const name = document.getElementById("sl_name").value.trim(),
      ok = document.getElementById("sl_ok").checked;
    const err = !name ? "Type your full name to sign." : !ok ? "Check the box to confirm you agree to the lease." : "";
    if (err) {
      S.modal = { k: "mylease", err, name, ok };
      render();
      document.getElementById(name ? "sl_ok" : "sl_name").focus();
      return;
    }
    signMyLease(name);
  }
  if (a === "nlform") {
    const n = S.nl,
      er = {};
    if (!n.photo) er.photo = "Add at least one photo.";
    if (!n.type) er.type = "Choose a home type.";
    if (!(+n.price > 0)) er.price = "Enter a monthly price.";
    if (!n.beds) er.beds = "Choose the number of bedrooms.";
    if (!n.baths) er.baths = "Choose the number of bathrooms.";
    if (!n.bathType) er.bathType = "Choose a bathroom type.";
    if (!n.addr.trim()) er.addr = "Enter the street address.";
    S.nlErr = er;
    if (Object.keys(er).length) {
      render();
      toast("Fill in the highlighted fields to continue.");
    } else go("preview");
  }
}
app.addEventListener("submit", onSubmit);
layer.addEventListener("submit", onSubmit);
app.addEventListener("keydown", (e) => {
  if (e.target.id === "q" && e.key === "Enter") {
    e.preventDefault();
    runSearch(e.target.value);
  }
  if (e.key === "Enter" && e.target.classList.contains("pcard")) {
    e.target.click();
  }
  if (e.key === "Enter" && e.target.classList.contains("upl")) {
    e.target.querySelector("input").click();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (S.modal) S.modal = null;
    else if (S.overlay) S.overlay = null;
    else if (S.pop) S.pop = null;
    else return;
    render();
  }
});
