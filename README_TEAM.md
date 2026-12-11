# ALERTA Team Setup

## Automatic Windows setup

Open the project in VS Code, open a terminal, and run:

```powershell
powershell -ExecutionPolicy Bypass -File setup-alerta.ps1
```

This script:

- creates an **ALERTA** desktop shortcut
- installs Node.js LTS if missing
- runs `npm install`
- installs Ollama if missing
- starts Ollama
- downloads `llama3.2`
- creates `.env` with Ollama configuration

Then start the complete app:

```bash
npm run start:alerta
```

## Editing the interface

The main files are:

- `src/App.jsx` — app screens and behavior
- `src/App.css` — visual design
- `src/index.css` — global styles
- `src/firebase.js` — only needed if Firebase authentication is later enabled

## Languages

The interface uses bundled translations and does not call an AI service to translate menus or guides. Available interface languages are English, Filipino, Spanish, Simplified Chinese, French, Brazilian Portuguese, Indonesian, Japanese, and Hindi. The warning interpretation language is selected separately and may be entered as a custom language. Review AI-translated emergency guidance against its original official source.

## Android app

```bash
npm run android:sync
npm run android:apk
```

The APK is copied to `ALERTA-debug.apk`.

## Automatic first workspace setup

VS Code tasks can run the setup script through **Terminal > Run Task > ALERTA: Install and configure**.
