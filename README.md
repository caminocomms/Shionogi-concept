# Colloquium concept

A one-page website concept for Colloquium, a scientific colloquium series. The whole site is `index.html`.

## Hosting and password gate

The site is a Cloudflare Worker with static assets, on the custom domain `colloquium-concept.caminolabs.ai`.

- `worker/index.js` runs before any file is served, so without a session cookie a visitor only ever gets the password page.
- **The password is not in this repo.** It is stored as the Worker secret `SITE_PASSWORD`; a second secret, `SESSION_SECRET`, signs the session cookie. If either is missing the site shows "not configured".
- A correct password is remembered on that device for 14 days. To sign out, visit `/_logout`.
- To change the password: `npx wrangler secret put SITE_PASSWORD`.

Deploy:

```bash
npx wrangler deploy
```
