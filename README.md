# ILLUMINATI — Order of the Light

A fictional design study: a four-page static site with a dark/light dual theme, hand-drawn
SVG marks, no frameworks, and a membership form wired to a **free Google Apps Script +
Google Sheets** endpoint.

> **Not affiliated with illuminatiofficial.org or any organisation.** This is a design
> exercise, not a real order, church, or membership body. Nothing on the site confers
> membership.

## What's in this folder

```
index.html          Landing page: premise, four pillars, talisman, voices, dispatch preview
beliefs.html        Doctrine: the four pillars in full, four tenets, marks of the order
archive.html        Public reading room: filterable dispatches and founding documents
join.html           Terms, petition form (Google hook), process, FAQ
assets/styles.css   Design system + obsidian/ivory themes
assets/app.js       Behaviour (nav, reveals, slider, filters, FAQ, form, ambient canvas)
assets/favicon.svg  Favicon
docs/
  GITHUB_AND_VERCEL.md   Step-by-step, zero-cost GitHub -> Vercel deployment
  GOOGLE_APPS_SCRIPT.md  Step-by-step free membership endpoint (Google Sheet)
```

This is a **static** build: there is no `server.js` and no database. The original project's
SQLite-backed form has been replaced by the Google Apps Script hook so the site can be
hosted for free on Vercel or any static host.

## Run locally

The site works as plain files — open `index.html` directly. For the cleanest behaviour
(relative paths, fetch, themes), serve it with any static server:

```powershell
# Python
python -m http.server 8080

# or Node
npx serve .
```

Then open http://localhost:8080.

## Deploy for free (GitHub + Vercel)

Follow **`docs/GITHUB_AND_VERCEL.md`**. Short version:

1. Create a GitHub repo and push this folder.
2. Import the repo in Vercel, framework preset **Other**, no build command.
3. Vercel gives you a free HTTPS URL and redeploys on every push.

## Membership form (zero-cost backend)

Follow **`docs/GOOGLE_APPS_SCRIPT.md`**. Short version:

1. Create a Google Sheet.
2. Extensions → Apps Script → paste the provided `doPost` script.
3. Deploy as a Web App ("Execute as: Me", "Who has access: Anyone").
4. Paste the Web App URL into either place:
   - `join.html` → `<form id="petitionForm" data-endpoint="https://script.google.com/macros/s/.../exec">`
   - or `assets/app.js` → `var GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/.../exec";`

With no URL configured the form runs in **demo mode**: it validates, shows the sealed
confirmation, and sends nothing.

### How the hook works

- The form validates name, email, and consent client-side.
- It POSTs a JSON payload as `text/plain` with `mode: "no-cors"`, which avoids the CORS
  preflight that Apps Script web apps reject.
- Apps Script parses the JSON and appends a row to the sheet.
- If `fetch` fails, a hidden-iframe form post is used as a fallback.

Payload sent: `name`, `email`, `intent`, `consent`, `submittedAt`, `page`.

## Themes and behaviour

- **Obsidian** — near-black ground, gold gradient type, teal accents.
- **Ivory** — warm paper ground, darker gold, ink text.
- The header toggle persists to `localStorage` (`illum-theme`); first visit follows the OS
  `prefers-color-scheme`. An inline head script applies the theme before first paint.
- Mobile nav, dropdowns, scroll reveals/counters, testimonial slider, archive filters, FAQ
  accordion, and an ambient particle canvas — all feature-guarded per page in `app.js`.
- Everything motion-related is disabled under `prefers-reduced-motion: reduce`.

## Accessibility

- Skip link, visible focus rings, `aria-expanded`/`aria-controls` on disclosures.
- Form errors announced via `role="status"`/`aria-live` plus `aria-invalid`.
- One logical heading outline per page; contrast checked in both themes.

## Privacy

Petitions go to a spreadsheet owned by whoever deploys the endpoint. Update the copy on
`join.html` before collecting real personal data. The default text describes a fictional
design study and a private spreadsheet.
