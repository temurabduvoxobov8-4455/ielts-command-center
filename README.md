# IELTS Command Center — setup

## AI Writing Checker (Cloudflare Worker)

The website contains no Anthropic API key. Keep the key in a Cloudflare Worker secret only.

1. In Cloudflare, create a Worker named `ielts-writing-checker`.
2. Replace its starter code with `worker/index.js` from this repository and deploy.
3. In Worker settings → Variables and Secrets, add secret `ANTHROPIC_API_KEY` and enter your Anthropic API key. Never add it to GitHub or frontend files.
4. Optionally add text variable `ANTHROPIC_MODEL` to select a model enabled for your account.
5. Copy the deployed `https://…workers.dev` URL.
6. Open AI Writing Checker on the site, paste the URL and select Save endpoint.
7. Submit a practice response. A reachable Worker returns AI criterion estimates.

The Worker allows this GitHub Pages origin and localhost. Add any other development origin to `ALLOWED_ORIGINS` before deployment.

If the URL is empty or the Worker fails, a browser-only diagnostic runs automatically: word count, paragraph count, linking expressions, repeated words, average sentence length and a basic prompt-relevance signal. It deliberately does not invent an IELTS band score.

## Firebase Google sign-in and Firestore

1. Open Firebase Console and select project `ielts-center-e1b71`.
2. Authentication → Sign-in method → enable Google.
3. Authentication → Settings → Authorized domains → add `temurabduvoxobov8-4455.github.io`.
4. Create a Firestore database.
5. Publish these rules so each signed-in user can access only their own document:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

6. Check that the web app configuration in `firebase-config.js` matches the project. Firebase's client API key is public project configuration, not a service-account secret. Never commit a service-account JSON or private key.
7. Reload and choose Continue with Google. Before configuration, the site continues using local storage and clearly reports local saving.

### Local-to-cloud migration

After signing in, choose **Migrate local data to cloud** in the sign-in dialog. The migration merges supported local IELTS keys into the cloud snapshot; local values take precedence for matching keys. Download a JSON backup before migrating. Use the Firestore rules above to keep each user's data private.

## Quick tests

- Local Writing Checker: clear the Worker URL, submit 20+ words, confirm diagnostics display and no band score is shown.
- AI Writing Checker: configure the Worker URL and secret, submit a response, confirm four criterion scores appear.
- Firebase: enable Google and authorize the GitHub Pages domain; sign in and verify CLOUD SAVED.
- Migration: save a local score, sign in, migrate, reload and confirm the score remains.
