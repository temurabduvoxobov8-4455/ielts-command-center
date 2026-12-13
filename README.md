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

## Listening studio

Open Listening studio from the sidebar or mobile navigation. It contains four original sections and four questions per section:
- Section 1: form completion
- Section 2: multiple choice
- Section 3: map labelling and matching
- Section 4: sentence completion

Practice mode allows replay. Exam mode limits each section to one playback. Default audio uses the browser's English speech voice. You can upload an MP3 for the current browser session or enter a reusable HTTP/HTTPS audio URL. Section scores and accuracy are saved in the ieltsListeningAttempts localStorage key. Incorrect answers are added to the existing ielts_mistakes notebook. This short practice set does not calculate an official IELTS band score.

### Listening test checklist
1. Open Listening studio and confirm all four sections appear.
2. In Practice mode, play a section twice and verify replay works.
3. Upload an MP3 or provide an audio URL and confirm it plays.
4. Switch to Exam mode, play a section once, and verify the play button is locked.
5. Answer and submit a section; verify the score, analytics and Mistake notebook.
6. Refresh and confirm saved attempt analytics remain.


## Reading Studio

The Reading library contains 40 original IELTS-style passages. Each passage now has four practice questions: main idea multiple choice, True/False/Not Given, short-answer key term, and matching the overall heading. Each passage has a 20-minute practice timer, immediate explanations, saved attempt history and accuracy, and incorrect answers are sent to the Mistake notebook. The library is practice material, not official IELTS content; four-question passage results are not converted into an official IELTS band score.

### Reading test checklist
1. Open Reading library and search/filter the 40 passages.
2. Open a passage and check the two-column reading/questions layout.
3. Start the timer and confirm it counts down.
4. Answer all four question types and submit.
5. Confirm correct answers, explanations and score out of 4 appear.
6. Confirm the attempt is saved, completion progress updates and incorrect answers appear in Mistake notebook.
7. Refresh and confirm reading history and completion progress remain.

## Writing Checker integrations

Submitted Writing Checker attempts are also recorded in Practice Sessions, contribute to the existing XP calculation, and appear in the activity heatmap without adding invented study minutes. Valid grammar, vocabulary and cohesion annotations can be added to the Writing section of the Mistake Notebook. Local-only diagnostics are never counted as AI band scores.

Writing Checker history, its saved draft, integration metadata and annotation links are included in JSON backups. Existing localStorage keys remain in place; additional integration records use the `ielts_writing_v2_` prefix. The private Firebase sync includes these namespaced integration records when cloud sync is configured.
