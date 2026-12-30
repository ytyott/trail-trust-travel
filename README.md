# Trail Trust Travel

The website at https://www.rajeshtiwari.com.np: plain HTML, CSS and JavaScript, no build step.

Netlify publishes every push to `main`. Each publish uses 15 of the free plan's 300 monthly credits, so collect changes and push them together. Pull requests get a free preview.

- `_headers`: security headers and caching. If the small menu script inside the pages changes, its `sha256` value there must change too.
- `_redirects`: the enquiry form address and redirects.
- `enquiry.html`: tells Netlify about the enquiry form. Don't delete it.
- `vercel.json`: the same rules for Vercel, the previous host.

## Booking page

- `/book` is `book.html`, `book.js` and `book.css`. It sends to the same Netlify form as the enquiry form (`trek-enquiry`), and nobody pays there.
- The trek list, prices and best months are in the data block `bk-treks` near the end of `book.html`. If you change a price or the days on a trek page, change them there too.
- `/book#mardi-himal` opens with that trek chosen. The trek pages link like this.
- The CRM reads the lines at the top of the message ("Booking request", "Start date: ..."). Keep those words the same.
- `book.webmanifest` and `icons/` let people add the page to their phone like an app.
