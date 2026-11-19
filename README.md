# Apply Filler

Firefox (and Chrome/Edge) extension that fills job application forms from your saved profile, attaches your CV, and drafts cover letters / open answers with free Google Gemini.

## Features

- Local field matching via `id`, `name`, `placeholder`, `label`, `aria-label`, `autocomplete`
- Vacancy text scraped from the page for Gemini context
- Cover letter + open / custom questions via Gemini (optional API key)
- Known profile fields always fill locally (email, phone, salary prefs, …) — no AI overwrite
- Resume import (PDF/DOCX) + auto-attach on Fill
- Profile and API key stored in extension local storage (no backend)

## Setup

```bash
npm install
npm run build
```

### Firefox (temporary — for development)

1. `npm run build` (patches the manifest for Firefox)
2. Open `about:debugging#/runtime/this-firefox`
3. **Load Temporary Add-on…** → select `dist/manifest.json`
4. After each rebuild, click **Reload** on the add-on card

Needs Firefox **140+** (AMO data-collection consent). Temporary add-ons disappear when Firefox closes.

### Firefox (permanent — signed XPI)

Release Firefox only installs **Mozilla-signed** add-ons. For personal permanent use, sign an **unlisted** build (stays private; not listed on AMO):

1. Create a [Mozilla Add-ons account](https://addons.mozilla.org/)
2. Generate API credentials: [API Keys](https://addons.mozilla.org/developers/addon/api/key/)
3. Copy env file and fill credentials:

```bash
cp .env.example .env
# edit .env → WEB_EXT_API_KEY + WEB_EXT_API_SECRET
```

4. Build + sign (private / permanent on your machine):

```bash
npm run sign:firefox
```

For a **public** AMO listing (needs `amo-metadata.json` with license/summary):

```bash
npm run publish:firefox
```

5. Install the file from `web-ext-artifacts/*.xpi` (unlisted), or wait for AMO review (listed).

### Chrome / Edge

1. `npm run build:chrome` (keeps `background.service_worker`)
2. Open `chrome://extensions` → Developer mode → **Load unpacked** → `dist` folder

## AI API key

1. Open the extension **Options** page → **AI** → pick a provider
2. Paste the API key (stored only in this browser)
3. Optionally **Import from resume** (PDF or DOCX) — parsed locally, no AI key needed
4. Open a job / apply page → click the extension icon → **Fill application**

Without a key, profile fields and CV still fill; cover letters fall back to Bio, and open questions are skipped.

**DeepSeek:** Options → AI → DeepSeek, then paste an API key.

- Official API: [platform.deepseek.com/api_keys](https://platform.deepseek.com/api_keys) (often blocked in Belarus).
- From Belarus without VPN: use any OpenAI-compatible gateway, paste that key, set **API base URL** (e.g. `https://api.aiai.by/v1`) and the gateway’s DeepSeek model slug if needed.

Gemini: [Google AI Studio](https://aistudio.google.com/apikey).

## Notes

- The extension never auto-submits forms — always review before sending
- Restricted pages (`about:`, AMO, etc.) cannot be scripted — use a normal job site tab
- Free Gemini quota limits may return a clear warning in the popup; profile fields still fill

## Privacy

- Profile data stays in your browser
- The API key is read only in the extension background when calling Gemini
- Vacancy text and open-question labels are sent to Gemini only when a key is set and those fields exist
