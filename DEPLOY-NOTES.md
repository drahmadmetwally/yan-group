# Deploy notes — what must survive every deploy

Deployed address: https://yan-group.vercel.app (the only address that gets deployed; the old surge site is retired).

This repo is the source of truth. If you regenerate the site from the app, these pieces are easy to lose and each one has a real cost. Check them after every deploy.

## index.html

- `<link rel="canonical" href="https://yan-group.vercel.app/">` must stay exactly as it is.
- `<meta name='google-site-verification' content='bF8Q-GM8L88VzqW1XWuCXRIg-m1J1WeN1zxmZS4VPrQ' />` — this is Search Console ownership. Removing it unverifies the property.
- The JSON-LD block (Organization, WebSite, FAQPage). If you change the visible FAQ text, change the FAQPage answers with it, or the markup stops matching the page.
- The lead form (`id="lead"`) posting to `/api/enquiry`, with the small tracking script above it that sets `window.yanSource`.
- The honeypot input `name="hp"` must use the clip pattern:
  `position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%)`
  Do not use `left:-9999px`: that makes the document 10389 px wide at a 390 px viewport and the whole page scrolls sideways on a phone.

## listings.html

- `<meta name="robots" content="noindex,nofollow">` must stay. The listings on this page are demo rows; they must not enter Google.
- The enquiry form posts to `/api/enquiry` (`var ENQ='/api/enquiry';`).

## api/enquiry.js

Server-side forwarder and it is load-bearing. The admin API only allows browser POSTs from its own allowlist (it echoes the old surge origin and returns a wildcard for everything else, which the browser rejects), so a form posting straight to `https://yan-admin.vercel.app/api/public-enquiry` fails with "Failed to fetch" from this domain. The form posts to this same-origin function, which relays the lead server-to-server. It also caps field lengths and rejects a phone shorter than 8 digits.

## robots.txt

Allow crawling, keep the `Sitemap: https://yan-group.vercel.app/sitemap.xml` line.

## sitemap.xml

Home page only. Do not add the listings page: it is noindex.

## googleed668566fa50af40.html

Search Console HTML-file verification. Leave it in place.

## Contact block (both pages)

`.contact` with `.cbtns` / `.cbtn` styles: phone `tel:+201142636398`, WhatsApp `https://wa.me/201098700151`, email `mailto:vhsadrmito@gmail.com`. It must stay on the home page and the listings page.

## Channel tracking

Both pages read `?src=`, `?utm_source=` or the referring host, keep the first value in localStorage under `yan.src`, and send it with the enquiry as `source`, plus a visible suffix on the listing reference ("· عبر <channel>"). This is what tells us which channel brought a lead, so it has to keep working on any rebuilt form.

## After each deploy, verify

1. `/` and `/listings` return 200.
2. Document width equals viewport width at a 390 px and a 1440 px viewport.
3. The three contact links are present on both pages.
4. A test submission from the live form reaches the admin panel with its source field.
