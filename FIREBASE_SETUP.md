# Firebase Authentication Setup for ALERTA

ALERTA already contains the email, Google, password-reset, and phone authentication code. Authentication becomes active after a Firebase web app is configured.

## 1. Create Firebase project

1. Open Firebase Console and create or select a project.
2. Open **Authentication > Sign-in method**.
3. Enable **Email/Password**.
4. Enable **Google**.
5. Enable **Phone** if SMS phone sign-in is required.

## 2. Register the web app

1. In Project Settings, add a Web app.
2. Copy the Firebase web configuration values.
3. Create a `.env` file in the project root or copy `.env.example` to `.env`.
4. Add the values to:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Never place private service-account credentials in these `VITE_*` values. The Firebase web configuration is public app configuration; it is not an admin credential.

## 3. Authorized domains

Add these origins under **Authentication > Settings > Authorized domains**:

- `localhost`
- your LAN hostname/IP if using browser testing
- the production domain

For Android, register the app SHA-1/SHA-256 certificates for Google sign-in in Firebase Project Settings and add the Android app package `com.alerta.app`.

## 4. Phone verification

Phone authentication requires an eligible Firebase project/billing setup and reCAPTCHA verification. Test numbers may be added in Firebase Authentication for development. SMS availability and pricing depend on Firebase/Google Cloud configuration.

## 5. Restart

Restart the Vite server and rebuild the Android app after changing Firebase environment values:

```bash
npm run dev
npm run android:sync
npm run android:apk
```
