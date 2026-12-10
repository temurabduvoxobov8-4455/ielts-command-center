# Enable Google sign-in, CAPTCHA protection and cloud sync

The website code is ready, but cloud features stay disabled until you create/configure your own Firebase project.

## 1. Create a Firebase project
1. Open https://console.firebase.google.com/ and create a project.
2. Add a **Web app** to the project and copy its Firebase web configuration.
3. In **Authentication → Sign-in method**, enable **Google**.
4. In **Authentication → Settings → Authorized domains**, add:
   `temurabduvoxobov8-4455.github.io`
5. Open **Firestore Database** and create a database.

## 2. Add the Firebase web config
Open `firebase-config.js` in this repository and replace the four `PASTE_...` values with the matching values from your Firebase Web App configuration:
- `apiKey`
- `authDomain`
- `projectId`
- `appId`

Firebase web config values are public client identifiers. Never paste a service-account JSON file, private key, or Admin SDK credentials into this website.

## 3. Enable CAPTCHA / bot protection
1. In Google reCAPTCHA Admin, create a **reCAPTCHA v3** key for the GitHub Pages hostname above.
2. Copy its **site key** (not the secret key) into `IELTS_RECAPTCHA_SITE_KEY` in `firebase-config.js`.
3. In Firebase Console → **App Check**, register the web app with reCAPTCHA v3.
4. After testing, enable App Check enforcement for **Cloud Firestore** in Firebase App Check.

App Check's reCAPTCHA v3 runs automatically in the background; it is not a visible checkbox challenge. Firestore enforcement is what makes Firebase verify App Check tokens server-side.

## 4. Apply Firestore security rules
In Firebase Console → Firestore Database → Rules, replace the rules with the contents of `firestore.rules` and publish them. These rules let each signed-in user read/write only their own `users/{uid}` document.

## 5. Test
1. Wait for GitHub Pages to publish the latest commit.
2. Open the website and press **Continue with Google**.
3. Sign in. The status should change to **CLOUD SAVED**.
4. Add a test score or Reading attempt, wait a moment, then open the site on another device and sign in with the same Google account.

Until these steps are completed, the website continues to save data locally in the current browser. Keep using **Download backup** as an extra backup.
