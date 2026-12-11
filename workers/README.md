# AI Writing Checker — Cloudflare Worker setup

The website code is hosted on GitHub Pages. The AI request is sent to a separate Cloudflare Worker, so no private API key is placed in browser JavaScript.

## 1. Create the Worker

1. Create or sign in to a Cloudflare account.
2. Install Wrangler locally: `npm install -g wrangler`.
3. From the repository root, run `wrangler login`.
4. In `workers/wrangler.toml`, replace `YOUR-GITHUB-USERNAME` with the account name used in your GitHub Pages URL. For a project site, the origin is normally `https://USERNAME.github.io` (not the repository subpath).
5. Deploy from the `workers` folder: `wrangler deploy`.

The Worker uses the Cloudflare Workers AI binding named `AI` and model `@cf/meta/llama-3.1-8b-instruct`. Check the current Workers AI availability and account limits in Cloudflare before deployment; free allowances and model availability can change.

## 2. Connect the site

1. Open the deployed Worker URL, usually `https://ielts-writing-checker.SUBDOMAIN.workers.dev`.
2. Open IELTS Command Center → AI Writing Checker.
3. Paste the HTTPS Worker URL into **AI service endpoint** and select **Save endpoint**.
4. Submit a short practice response to confirm the connection.

## 3. Security notes

- Never add an OpenAI key, Cloudflare API token, service-account key, or other private secret to `index.html`, `app.js`, or any other GitHub Pages file.
- This Worker uses a Cloudflare AI binding, not a browser-visible API key.
- Set `ALLOWED_ORIGIN` to the exact GitHub Pages origin. CORS is not authentication; also configure Cloudflare rate limiting / WAF rules for the Worker to reduce abuse.
- Do not put personal or confidential information into practice essays.
- Submitted essay text is sent to Cloudflare Workers AI for feedback. Saved drafts and feedback history are stored in the current browser and, when signed in, the history key is included in the site's Firebase sync snapshot.
- AI bands are estimates for learning only. They are not official IELTS scores.

## Current module scope

Included: Task 1 / Task 2 selector, 20 / 40 minute timer, live word counter, local draft history, four criterion estimates, weak-sentence review, vocabulary alternatives, and optional Cloudflare Workers AI connection.

Not yet included in this deployment: audio listening tests, speech recording, spaced-repetition vocabulary, full mock exam, and the remaining roadmap modules.
