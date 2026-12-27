# ziankyle-portfolio

Personal portfolio and app downloads hub built with plain HTML, CSS, and ES modules. Zero build step, zero frameworks.

## Structure

- `index.html`, `style.css`, `work.css`, `work.js`, `scenes.js` — portfolio, time-of-day hero scenes, case-study dialog, and testimonials.
- `downloads/` — app hub (`lowfreq`, `still.`, `lowstream`, `tryingtoreadagain`, `HackaPH`, `lowindex`, `FlowState`, `Afterhours`) with Gallery/List views, halftone dot horizon (`horizon.js`), and Motion spring transitions.
- `interactions.js`, `transition.js`, `motion.css` — shared dialog, reveal, and page-curtain helpers.
- `vendor/motion.mjs` — locally vendored Motion (MIT) so animations load without a CDN.
- `fonts/`, `images/`, `Ziankyle_Piangco_Resume.pdf`, `_headers` — static assets and Cloudflare Pages headers.

## Run locally

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` (portfolio) or `http://localhost:8000/downloads/` (downloads hub).

## Deploy

Static site ready for Cloudflare Pages (build command: none, output directory: `/`).
