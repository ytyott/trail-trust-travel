# Trail Trust Travel

The website at https://www.rajeshtiwari.com.np: plain HTML, CSS and JavaScript, no build step.

Netlify publishes every push to `main`. Each publish uses 15 of the free plan's 300 monthly credits, so collect changes and push them together. Pull requests get a free preview.

- `_headers`: security headers and caching. If the small menu script inside the pages changes, its `sha256` value there must change too.
- `_redirects`: the enquiry form address and redirects.
- `enquiry.html`: tells Netlify about the enquiry form. Don't delete it.
- `vercel.json`: the same rules for Vercel, the previous host. It also sends every `vercel.app` address to the real site. Keep the Vercel account, because it holds the domain's DNS.

## Booking page

- `/book` is `book.html`, `book.js` and `book.css`. It sends to the same Netlify form as the enquiry form (`trek-enquiry`), and nobody pays there.
- The trek list, prices and best months are in the data block `bk-treks` near the end of `book.html`. If you change a price or the days on a trek page, change them there too.
- `/book#mardi-himal` opens with that trek chosen. The trek pages link like this.
- The CRM reads the lines at the top of the message ("Booking request", "Start date: ..."). Keep those words the same.
- `book.webmanifest` and `icons/` let people add the page to their phone like an app.

## 3D mountains on the home page

- The section is in `index.html` (`<section class="range">`). The text of each mountain file is there, so you can edit it like any other text.
- `range.js` handles the swiping, the red marker and the 3D flight between two mountains. `range.css` is the look.
- At rest the page shows a picture (`range/<name>.webp`, and `-phone` for phones). The 3D part (`range/land.bin` and `range/land.webp`, about 0.5 MB) loads when the section is on screen. It measures how fast the device is and draws smaller pictures on slow ones. If it's too slow, or 3D is off, only the pictures change.
- Cameras, heights and labels are in the `STOPS` list in `range.js`. If you change a height, change it in `index.html` too.
- Keep the credit text under "How this view was made". The licences for the height data and the satellite colors require it.
