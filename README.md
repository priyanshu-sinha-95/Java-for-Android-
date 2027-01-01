# Java for Android — V1.0.1 (repair build)

A lightweight, mobile-friendly Java editor intended for school students using Android devices.

## Included
- Java editor with line numbers and syntax highlighting
- Tap-to-insert suggestions for common Java keywords and school-level patterns
- Compiler proxy setup (keeps the API key off the public website)
- Save programs in this browser, download `.java` files
- Installable PWA with visible Install button and manual Android instructions
- Inline header logo, so the logo does not depend on an uploaded image path

## Important: finish compiler setup before sharing

The old Piston public endpoint now requires authorization and returns HTTP 401 to unauthorised requests. This repair build uses OnlineCompiler.io through a Cloudflare Worker proxy. The provider currently advertises a free allowance, but it requires an API key. Check its current terms and limits before distributing the app.

**Never put the API key in `app.js`, `index.html`, or any public GitHub file.**

### A. Create the compiler API key
1. Open https://onlinecompiler.io/ and follow its API key signup link.
2. Review the provider's current terms, usage limits and privacy information.
3. Ask a parent/guardian to help with any account or payment-related setup if needed.
4. Keep the API key private.

### B. Deploy the Cloudflare Worker
1. Create a Cloudflare account with a parent/guardian's help if required.
2. Open Workers & Pages and create a Worker named `java-for-android-compiler`.
3. Replace its starter code with the complete contents of `cloudflare-worker/worker.js`.
4. Deploy it.
5. In the Worker settings, add an environment variable as a **secret**:
   - Name: `ONLINECOMPILER_API_KEY`
   - Value: your API key
6. Save and redeploy if prompted.
7. Copy the Worker URL, for example `https://java-for-android-compiler.<your-subdomain>.workers.dev`.

### C. Connect the website to the Worker
1. Open `app.js` in your GitHub repository.
2. Find `PASTE_YOUR_CLOUDFLARE_WORKER_URL_HERE`.
3. Replace the entire placeholder with your Worker URL, keeping the quotation marks.
4. Commit the change.

### D. Publish the website
1. Upload all files and folders in this project to the root of your GitHub repository.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**, `main`, and `/ (root)`.
4. Save and wait for deployment.
5. Open the Pages website and test the sample program.

## Android installation
The Install button is always visible. If the browser offers a native install prompt, it opens it. Otherwise, it shows instructions:
1. Open the HTTPS website in Chrome.
2. Tap the browser menu (⋮).
3. Choose **Install app** or **Add to Home screen**.
4. Confirm.

A PWA is not a standalone APK. The site must be served over HTTPS and the browser must support installation. Some browsers may only offer Add to Home screen.

## Privacy and safety
Java source code is sent to the third-party compiler provider for execution. Do not submit passwords, personal information, or confidential material. The Worker is a relay; it does not store programs intentionally. Review the provider's current privacy policy and terms before making the app public.

## Current limitations
- Interactive keyboard input such as Scanner is not yet supported in the run panel.
- Suggestions are starter-level completions, not a full intelligent IDE.
- Programs save only in the current browser profile; they do not sync between devices.
- The editor's CodeMirror libraries load from a CDN, so first use needs internet.
- Compilation requires internet and a correctly configured Worker/API key.
