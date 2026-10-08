# Lobbywise website

Marketing site for Lobbywise, an agency that builds and manages AI receptionists
for local businesses.

- Plain HTML, CSS, and JavaScript. No build step, no framework.
- Vercel serverless functions in `/api` for the forms (placeholders until you wire them up).
- Database migrations and backend setup steps in `/backend`.

## Project structure

```
lobbywise/
├── index.html              Home page
├── privacy.html            Privacy policy (template, needs your details)
├── terms.html              Terms of service (template, needs your details)
├── assets/
│   ├── css/styles.css      All styles; colors and fonts are variables at the top
│   ├── js/main.js          Nav, hero call demo, form handling
│   └── favicon.svg
├── api/                    Vercel serverless functions (backend placeholders)
│   ├── contact.js          POST /api/contact
│   ├── demo-call.js        POST /api/demo-call
│   ├── webhooks/voice.js   POST /api/webhooks/voice
│   └── _lib/               Shared helpers (not routes)
├── backend/
│   ├── README.md           Step-by-step backend setup
│   └── migrations/         SQL files, run in order
├── .env.example            Every environment variable the API uses
├── vercel.json             Clean URLs + security headers
└── package.json
```

## Deploy: GitHub → Vercel

1. Unzip, then create a new repository on GitHub (for example `lobbywise-site`).
2. Upload the **contents** of the `lobbywise` folder (so `index.html` is at the repo root).
   - On github.com: **Add file → Upload files**, drag everything in, commit.
   - Or from a terminal:
     ```bash
     cd lobbywise
     git init && git add . && git commit -m "Initial Lobbywise site"
     git branch -M main
     git remote add origin https://github.com/YOUR-USERNAME/lobbywise-site.git
     git push -u origin main
     ```
3. On vercel.com: **Add New → Project**, import the repo.
   Framework preset: **Other**. Leave build and output settings empty. Click **Deploy**.
4. Add your domain under **Settings → Domains**.

The forms work right away in placeholder mode: submissions show a thank-you message
and appear in Vercel's function logs. Follow `backend/README.md` to save them to a
database, get email alerts, and turn on live demo calls.

> Note: GitHub's web uploader skips files starting with a dot (`.gitignore`, `.env.example`)
> if your system hides them. Using the terminal steps above avoids that.

## Before you launch: things to edit

| What | Where |
|---|---|
| Prices, minutes, setup fee | `index.html`, `#pricing` section |
| Contact email (`hello@lobbywise.com`) | `index.html`, `privacy.html`, `terms.html`, `assets/js/main.js` |
| Integrations you actually support | `index.html`, `.integrations` section |
| Demo call scripts in the hero | `assets/js/main.js`, the `SCRIPTS` object |
| Legal details in brackets | `privacy.html`, `terms.html` (have a lawyer review) |
| Client results / testimonials | `index.html`, placeholder comment after Integrations; add only real ones |
| Colors and fonts | Top of `assets/css/styles.css` |

## Run locally

Open `index.html` directly for a quick look (forms won't submit), or run the full
site with the API:

```bash
npm i -g vercel
vercel dev
```
