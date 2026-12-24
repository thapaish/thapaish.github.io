# Sourceaz website

Static site (HTML + CSS + a little JavaScript, no build step), ready for GitHub Pages.

## Pages
index, outsourced-procurement-management, inventory-purchasing-management, supplier-management-cost-reduction,
global-supplier-sourcing, how-it-works, about, contact.

Product category pages (10): industrial-commercial-components, sensor-automatic-products, plastic, seals, screw,
micro, packaging, ceramic, alloys, glass.

Old addresses brass.html, steel.html and touch.html are now small redirect pages that send visitors to
industrial-commercial-components and sensor-automatic-products (so old links and Google results keep working).

## Enquiry forms (Formspree)
All forms are marked `data-enquiry` and handled by ONE file: `js/enquiry.js`.
- Paste your Formspree form ID into `formId` at the top of that file (the part after `/f/` in your form's URL).
- Each email subject names the page it came from, e.g. "New enquiry: Brass Components".
- Spam protection: a hidden honeypot field plus Formspree's own spam filtering. Captcha can be switched on in the Formspree dashboard if needed.

## Images
`img/` holds the background photos (bg1 ... bg18) and brand files (favicon, logo-mark, logo-full).
The pages also use images that are already in your repo's `img/` folder (product images, carousel-1.jpg, etc.),
so MERGE this folder into your existing `img/` - do not replace it.

## Deploy to GitHub Pages
Back up your current files, then upload everything to the root of the repository (keeping `js/` and `img/`) and commit.

## Clean URLs (no .html)
All internal links, canonical tags and the sitemap use clean addresses, e.g. `/brass` instead of `/brass.html`.
GitHub Pages serves `brass.html` at `/brass` automatically, so nothing else is needed there. If someone opens an
old `.html` address, `js/enquiry.js` tidies it in the address bar. For testing on a local Apache server (XAMPP),
the included `.htaccess` makes the same clean URLs work; GitHub ignores that file.
