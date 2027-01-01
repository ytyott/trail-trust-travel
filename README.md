# Trail Trust Travel

The website at https://www.rajeshtiwari.com.np: plain HTML, CSS and JavaScript. Nothing has to be installed.

Netlify runs `node build.mjs` before every publish. It copies the website's files into `_site` and gives every style and script an address that changes with its content, so browsers can keep them for a year. A new top-level file or folder has to be added to the list in `build.mjs`.

Netlify publishes every push to `main`, so collect changes and push them together. Pull requests get their own preview to test on.

- `_headers`: security headers and caching, one set for every address. If the small menu script inside the pages changes, or a `<style>` block in `book.html` or `index.html`, its `sha256` value there must change too. Don't use `style=""` attributes or `onclick`: the policy blocks them.
- `netlify/edge-functions`: small checks that run on the server. `enquiry.js` checks every form and limits how often one visitor can send it, `limit.js` limits how much one visitor can download, `journal.js` gives the ad script on journal articles a new code on each view.
- `_redirects`: the enquiry form address and redirects.
- `enquiry.html`: tells Netlify about the enquiry form. Don't delete it.
- `vercel.json`: the same headers for Vercel, the previous host. The checks in `netlify/edge-functions` don't run there. It also sends every `vercel.app` address to the real site. Keep the Vercel account, because it holds the domain's DNS.

## Speed

- Photos come as `.avif` (small) with a `.webp` next to it for older browsers, inside `<picture class="pic">`. Browsers keep photos for 30 days, so give a changed photo a new name.
- `next/static/media/archivo-2.woff2` and the other fonts ending in `-2` hold only the weights and widths the site uses: 400 to 800, and normal to wide. Until they arrive, `base.css` shows Arial or Roboto at the same width, so the text doesn't move.
- `ux.js` times how fast each page opens and sends three numbers to `/speed` when the visitor leaves. `netlify/lib/speed.js` adds them to this month's totals in Firebase (`settings/speed-2027-01`), without cookies or anything about the visitor. The customer list shows them under Numbers. The ranges there and in `crm-app/logic.js` must stay the same.

## Booking page

- `/book` is `book.html`, `book.js` and `book.css`. It sends to the same Netlify form as the enquiry form (`trek-enquiry`), and nobody pays there.
- The trek list, prices and best months are in the data block `bk-treks` near the end of `book.html`. If you change a price or the days on a trek page, change them there too. A new trek also goes in the list in `netlify/edge-functions/enquiry.js`, or its requests are refused.
- `/book#mardi-himal` opens with that trek chosen. The trek pages link like this.
- The CRM reads the lines at the top of the message ("Booking request", "Start date: ..."). Keep those words the same.
- `book.webmanifest` and `icons/` let people add the page to their phone like an app.

## 3D mountains on the home page

- The section is in `index.html` (`<section class="range">`). The text of each mountain file is there, so you can edit it like any other text.
- `range.js` handles the swiping, the red marker and the 3D flight between two mountains. `range.css` is the look.
- At rest the page shows a picture (`range/<name>.webp`, and `-phone` for phones). The 3D part (`range/land.bin` and `range/land.webp`, about 0.5 MB) loads when the section is on screen. It measures how fast the device is and draws smaller pictures on slow ones. If it's too slow, or 3D is off, only the pictures change.
- Cameras, heights and labels are in the `STOPS` list in `range.js`. If you change a height, change it in `index.html` too.
- Keep the credit text under "How this view was made". The licences for the height data and the satellite colors require it.

## Customer list (CRM) at crm.rajeshtiwari.com.np

- The files are in `crm-app/`. `netlify/lib/crm.js` shows them only on that address and gives them their own content policy. On the website's address they don't exist.
- Signing in and the storage are Firebase (Google), free plan. `crm-app/config.js` says which project; those values are public by design. Who may read or change customers is decided by the rules in Firebase, not by the page.
- `crm-app/cloud.js` is a built file. Its source and the rules are kept outside this repository.
- Every form that passes the check in `enquiry.js` is also added to the list by `netlify/lib/intake.js`. It needs `CRM_KEY` in Netlify's environment variables. Without it the form still works and the email still arrives. Never put that key in this repository.

## Payment test

`test-shop/` is a built copy of the test shop from the booking platform (`npm run shop` there). It is served at `/test-shop/` with its own policy from `netlify/lib/test-shop.js`, is not linked anywhere and not indexed. Remove it before real payments go live.
