# MSE 343 Housing Prototype (Group 1)

A coded, clickable prototype of our redesign of Facebook Marketplace for rental housing. It was built from our Milestone 3 Figma prototypes (vertical and horizontal).

This is an academic prototype for MSE 343 at the University of Waterloo. It is not affiliated with Meta. All listings, people and messages are fictional sample data.

## How to run

Open `index.html` in any modern browser. Nothing to install.

To serve it locally instead (closer to how it behaves when hosted), run this from the project folder and open http://localhost:8000:

```
python .claude/serve.py
```

This small server tells the browser not to cache files, so your edits show up on a normal refresh. With any other server (or opening the file directly), browsers sometimes keep old CSS or JS. If a change doesn't seem to appear, do a hard refresh (Ctrl+Shift+R, or Cmd+Shift+R on Mac). `.claude/launch.json` lets Claude Code start the same server in its preview pane.

To show a logo in the top-left corner, add an image at `assets/img/logo.png`. Without it, a generic house icon is shown.

## Project structure

```
index.html                  Page shell. Loads the CSS and the scripts in order.
.claude/serve.py            Optional local server with caching turned off (see How to run).
.claude/launch.json         Lets Claude Code start that server in its preview pane.
css/styles.css              All styles.
css/leaflet.css             Styles for the Leaflet street map (Leaflet 1.9.4, BSD-2-Clause).
assets/img/                 Listing photos (and an optional logo.png).
js/
  icons.js                  Inline SVG icons and the ic() helper.
  utils.js                  Escaping, money format, avatars, localStorage wrapper.
  data.js                   Sample listings, housing groups, applicants, unverified users.
  state.js                  App state (S), lookups, saving, toast messages.
  filters.js                Search matching, filters, sorting, filter chips.
  components.js             Top bar, sidebar, listing card, map and other shared UI.
  tooltip.js                Tooltip that explains why a button is disabled (off() helper).
  ai.js                     Compare assistant logic (scripted, uses listing data).
  router.js                 render() and go(): draws the current view.
  events.js                 All click, input, submit and keyboard handling.
  main.js                   Starts the app.
  views/
    browse.js               Browse page: search, Groups, filters, results.
    listing-overlay.js      Listing detail overlay.
    saved.js                Saved Listings, grouped by collection.
    compare-select.js       Compare Listings: pick a collection, then 2 or more listings.
    compare.js              Comparison table and AI chat.
    verification.js         Privacy Checkup, ID form, face scan, confirmation.
    landlord.js             New listing, preview, publish, My Listings.
    inbox.js                Messaging Inbox, application form and lease.
    modals.js               Pop-up dialogs.
    location.js             Location link and the Change location popup (street map, radius).
    aisearch.js             Search with AI tab: search contexts, needs to "Looking for", ranked results.
```

The scripts are plain JavaScript (no framework, no build step) and share one global scope, so they must stay in the order listed in `index.html`.

### Where to make common changes

- **Add or edit a listing:** `js/data.js`
- **Change which sample users are verified:** the `UNVERIFIED` list in `js/data.js`
- **Change the Privacy Checkup illustrations:** `PC_ART` in `js/views/verification.js`
- **Change the starting collections:** `COLLS0` in `js/state.js`
- **Change colours or spacing:** the variables at the top of `css/styles.css`
- **Change what the AI says:** `js/ai.js`
- **Change a screen's layout:** the matching file in `js/views/`
- **Change what a button does:** find its `data-a` value in `js/events.js`
- **Disable a button with an explanation:** add `${off(condition, "Why it's unavailable")}` to the button

## How the pieces fit together

### Views and the sidebar

`S.view` holds the current screen, and `go("name")` switches to it. Pages with the Housing sidebar are listed in `MARKET` in `js/router.js`. The others take the full width.

| `S.view` | Screen | File |
|---|---|---|
| `home` | Browse All | `views/browse.js` |
| `saved` | Saved Listings | `views/saved.js` |
| `select` | Compare Listings (choose collection and listings) | `views/compare-select.js` |
| `compare` | Compare Selected Listings (table and AI chat) | `views/compare.js` |
| `my` | My Listings | `views/landlord.js` |
| `inbox` | Messaging Inbox | `views/inbox.js` |

To add a sidebar page:
1. Add a row to the list in `sidebar()` in `js/components.js`.
2. Add a row to `mobnav()` in the same file (the phone-width pill menu).
3. If it has sub-screens, map them to the right sidebar item in `navCur()` so the item stays highlighted.
4. Add the view name to `MARKET` and its function to `render()` in `js/router.js`.

### Collections (saved listings)

Saved listings live in collections, stored in `S.colls`:

```js
{ id: "waterloo-2027", name: "Waterloo 2027", ai: true, items: ["a1", "a3"] }
```

- A listing can be in more than one collection. `items` holds listing ids from `js/data.js`.
- The bookmark on a listing opens the "Save to collection" pop-up (`savecoll` in `js/views/modals.js`). Ticking or unticking a box saves right away.
- Users can create collections from Saved Listings or from that pop-up.
- **AI collections** (`ai: true`) show a blue sparkle before their name. Waterloo 2027 and Vancouver start as AI collections, and the "New collection" form has a "Make this an AI collection" checkbox. For now the sparkle is the only difference; AI collections don't behave differently yet.
- Listings can only be compared within one collection. Compare Listings asks for a collection first, and a collection needs at least 2 listings before it can be picked.
- Helpers in `js/state.js`: `coll(id)` finds a collection, `isSaved(id)` checks whether a listing is in any collection, and `collName(c)` returns the display name (with the sparkle for AI collections). Always show a collection's name with `collName(c)` so the sparkle appears everywhere.

### Disabled buttons and tooltips

Don't use the plain `disabled` attribute on a button that needs an explanation. Use the `off()` helper from `js/tooltip.js`:

```js
`<button class="btn bp" data-a="docompare" ${off(S.sel.length < 2, "Select at least 2 listings to compare.")}>Compare</button>`
```

When the condition is true, the button looks disabled and shows a dark tooltip with the reason on hover or keyboard focus. Clicks are ignored for you, in `js/events.js`. The button stays focusable, so keyboard and screen reader users get the reason too.

### Design conventions

- **Colours:** use the variables at the top of `css/styles.css` (`--blue`, `--mut`, `--line`, `--soft` and so on) rather than new hex values.
- **Reuse existing classes:** `.btn` with `.bp` (primary blue), `.bs` (secondary grey) or `.bl` (light blue); `.card` and `.grid` for listing cards; `.empty` for empty states; `.meta` for small grey helper text; `.ph-h` for a page title row.
- **Sidebar labels use Title Case** ("Saved Listings", "Compare Listings").
- **Left column width:** the Housing sidebar and the Messaging Inbox list share `--side` (300px), so they always line up. Both reserve space for a scrollbar so their content widths match too.
- **Larger text:** Saved Listings and Compare Listings wrap their content in `.bigtxt`, which bumps up the text sizes. Wrap another page in it for the same treatment.
- **Icons:** add an SVG path to `P` in `js/icons.js` and render it with `ic("name", size)`.

## What's in it

**Identity verification (renters and landlords)**
- Optional: unverified users can still browse, open listings and create listings
- A red notice under the top bar, with a **Verify now** link, is shown until the user verifies
- Illustrated Privacy Checkup page with a highlighted "Verify your identity" card, also opened from the profile button in the top bar
- ID form with validation, simulated face scan, confirmation
- Verified tag next to verified users' names in listing details, the listing preview, applicants and the inbox. Unverified applicants are labelled "Not verified"; other unverified users have no tag

**Renter flow (vertical prototype)**
- Keyword search with saved recent searches
- Groups dropdown that adds posts from housing groups to the feed
- Filters: price, bedrooms, bathrooms, distance, lease length, furnished, sort; active filters shown as removable chips
- Saved filter presets
- Listing detail overlay with save (bookmark), which opens a "Save to collection" picker. A listing can be in several collections, and users can create new ones
- Saved Listings grouped by collection (General, Waterloo 2027 and Vancouver to start)
- Compare Listings page: choose a collection, select 2 or more of its listings, then see a side-by-side comparison table
- Built-in AI assistant with sample prompts, loading state and stop button; recommends a listing from the user's non-negotiables (scripted, computed from listing data)

**Landlord flow (horizontal prototype)**
- New listing form with live preview, validation, save draft
- Preview, publish, and the published listing appears in the feed
- My Listings (Posted and Drafted)
- View applicants and send a lease
- Messaging Inbox with application form and lease documents, and Profile and Mute buttons. The three columns scroll independently

Features outside our use cases (Message seller, Share, Tour scheduling, etc.) show an "under development" message.

## Notes

- Collections, saved listings, presets, drafts and verification are kept in the browser's local storage, under keys starting with `mh_` (for example `mh_colls`). Use **Reset demo** at the bottom of the left sidebar to start over. If you add new saved state, clear it in the `resetdemo` handler in `js/events.js` too.
- Older versions saved listings as one flat list (`mh_saved`). On first load those listings move into the General collection.
- The camera and AI responses are simulated.
