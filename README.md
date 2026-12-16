# Sourceaz website

Static site (HTML + CSS + a little JavaScript, no build step), ready for GitHub Pages.

## Pages (19)
index.html, outsourced-procurement-management.html, inventory-purchasing-management.html,
supplier-management-cost-reduction.html, global-supplier-sourcing.html, how-it-works.html, about.html, contact.html,
and the 11 category pages: brass, steel, touch, plastic, seals, screw, micro, packaging, ceramic, alloys, glass.

## Enquiry forms (Web3Forms)
All forms are marked `data-enquiry` and handled by ONE file: `js/enquiry.js`.
- The Web3Forms access key, the hCaptcha switch (`useCaptcha`) and the wording live at the top of that file.
- Each email subject names the page it came from, e.g. "New enquiry: Brass Components".
- Turn on hCaptcha for your key in the Web3Forms dashboard, or set `useCaptcha: false` in `js/enquiry.js`.

## Images
`img/` holds the background photos (bg1 ... bg18) and brand files (favicon, logo-mark, logo-full).
The pages also use images that are already in your repo's `img/` folder (product images, carousel-1.jpg, etc.),
so MERGE this folder into your existing `img/` - do not replace it.

## Deploy to GitHub Pages
Back up your current files, then upload everything to the root of the repository (keeping `js/` and `img/`) and commit.
