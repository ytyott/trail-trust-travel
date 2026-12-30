# Trail Trust Travel

The website at https://www.rajeshtiwari.com.np: plain HTML, CSS and JavaScript, no build step.

Netlify publishes every push to `main`. Each publish uses 15 of the free plan's 300 monthly credits, so collect changes and push them together. Pull requests get a free preview.

- `_headers`: security headers and caching. If the small menu script inside the pages changes, its `sha256` value there must change too.
- `_redirects`: the enquiry form address and redirects.
- `enquiry.html`: tells Netlify about the enquiry form. Don't delete it.
- `vercel.json`: the same rules for Vercel, the previous host.
