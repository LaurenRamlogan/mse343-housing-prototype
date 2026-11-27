# MSE 343 Housing Prototype (Group 1)

A coded, clickable prototype of our redesign of Facebook Marketplace for rental housing. It was built from our Milestone 3 Figma prototypes (vertical and horizontal) as a single HTML page with no build step.

This is an academic prototype for MSE 343 at the University of Waterloo. It is not affiliated with Meta. All listings, people and messages are fictional sample data.

## How to run

Open `index.html` in any modern browser. Nothing to install.

To show a logo in the top-left corner, add an image named `logo.png` next to `index.html`. Without it, a generic house icon is shown.

## What's in it

**Renter flow (vertical prototype)**
- Identity verification gate: Privacy Checkup, ID form with validation, simulated face scan, confirmation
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
