# Java for Android — Version 1

A lightweight, mobile-friendly Java editor intended for school students using Android devices.

## Features
- Java editor with line numbers and syntax highlighting
- Tap-to-insert suggestions for common Java keywords and school-level patterns
- Online compilation and execution through the Piston API
- Save programs in the browser on the current device
- Download source files as `.java`
- Installable PWA (Android supported browsers)
- Offline app shell; compilation requires internet

## Publish with GitHub Pages
1. Create a GitHub repository, for example `java-for-android`.
2. Upload **all files and folders inside this ZIP** to the repository root.
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for the Pages deployment to finish. Open the published URL.

## Compiler note
V1 sends source code to the public Piston API at `https://emkc.org/api/v2/piston/execute`. Internet access is required. Do not enter passwords, personal information, or sensitive code. The compiler service is third-party and its availability and data handling are outside this project's control. Before distributing widely, review the provider's current terms and privacy information.

## Install on Android
Open the deployed website in a supported browser (such as Chrome), then use the browser menu's **Install app** or **Add to Home screen** option. The in-page Install button appears when the browser offers the install prompt.

## Current limitations
- Java version is set to 15.0.2 for the V1 compiler request.
- Programs requiring interactive keyboard input (`Scanner`, for example) may not work correctly with this simple run panel.
- Suggestions are starter-level completions, not a full intelligent IDE.
- The app shell can open offline after it has been cached, but the editor libraries are loaded from a CDN and first use needs internet.
- Local saved programs stay in the same browser profile and are not automatically synced between devices.

## Project structure
- `index.html` — app layout
- `styles.css` — responsive styling
- `app.js` — editor, suggestions, saving, downloading, compiler connection
- `manifest.webmanifest` — installable app metadata
- `sw.js` — service worker
- `assets/logo.svg` — app logo
