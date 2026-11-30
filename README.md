# MSE 343 Housing Prototype (Group 1)

A coded, clickable prototype of our redesign of Facebook Marketplace for rental housing. It was built from our Milestone 3 Figma prototypes (vertical and horizontal).

This is an academic prototype for MSE 343 at the University of Waterloo. It is not affiliated with Meta. All listings, people and messages are fictional sample data.

## How to run

Open `index.html` in any modern browser. Nothing to install.

To show a logo in the top-left corner, add an image at `assets/img/logo.png`. Without it, a generic house icon is shown.

## Project structure

```
index.html                  Page shell. Loads the CSS and the scripts in order.
css/styles.css              All styles.
assets/img/                 Listing photos (and an optional logo.png).
js/
  icons.js                  Inline SVG icons and the ic() helper.
  utils.js                  Escaping, money format, avatars, localStorage wrapper.
  data.js                   Sample listings, housing groups, applicants, unverified users.
  state.js                  App state (S), lookups, saving, toast messages.
  filters.js                Search matching, filters, sorting, filter chips.
  components.js             Top bar, unverified notice, Verified tag, sidebar, listing card,
                            map and other shared UI.
  ai.js                     Compare assistant logic (scripted, uses listing data).
  router.js                 render() and go(): draws the current view.
  events.js                 All click, input, submit and keyboard handling.
  main.js                   Starts the app.
  views/
    browse.js               Browse page: search, Groups, filters, results.
    listing-overlay.js      Listing detail overlay.
    saved.js                Saved Listings and compare selection.
    compare.js              Comparison table and AI chat.
    verification.js         Privacy Checkup, ID form, face scan, confirmation.
    landlord.js             New listing, preview, publish, My Listings.
    inbox.js                Inbox, application form and lease.
    modals.js               Pop-up dialogs.
```

The scripts are plain JavaScript (no framework, no build step) and share one global scope, so they must stay in the order listed in `index.html`.

### Where to make common changes

- **Add or edit a listing:** `js/data.js`
- **Change which sample users are verified:** the `UNVERIFIED` list in `js/data.js`
- **Change the Privacy Checkup illustrations:** `PC_ART` in `js/views/verification.js`
- **Change colours or spacing:** the variables at the top of `css/styles.css`
- **Change what the AI says:** `js/ai.js`
- **Change a screen's layout:** the matching file in `js/views/`
- **Change what a button does:** find its `data-a` value in `js/events.js`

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
- Listing detail overlay with save (bookmark)
- Saved Listings, select 2 or 3 to compare, side-by-side comparison table
- Built-in AI assistant with sample prompts, loading state and stop button; recommends a listing from the user's non-negotiables (scripted, computed from listing data)

**Landlord flow (horizontal prototype)**
- New listing form with live preview, validation, save draft
- Preview, publish, and the published listing appears in the feed
- My Listings (Posted and Drafted)
- View applicants and send a lease
- Inbox with application form and lease documents

Features outside our use cases (Message seller, Share, Tour scheduling, etc.) show an "under development" message.

## Notes

- Saved listings, presets, drafts and verification are kept in the browser's local storage. Use **Reset demo** at the bottom of the left sidebar to start over.
- The camera and AI responses are simulated.
