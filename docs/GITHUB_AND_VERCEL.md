# Step-by-step: GitHub + Vercel (zero cost)

This guide publishes the `illuminati-order-of-the-light` site for free using:
- **GitHub** (free) — stores your code
- **Vercel** (Hobby plan, free) — hosts the static site with HTTPS

No credit card is required for the basic flow below.

> The project is plain HTML/CSS/JS. There is no build step and no server required.

---

## Part A — Put the project on GitHub

### A1. Prerequisites (one-time)
1. Create a free GitHub account: https://github.com/signup
2. Install Git for Windows: https://git-scm.com/download/win
   - During install, the defaults are fine.
3. (Optional but recommended) Install VS Code: https://code.visualstudio.com/

Verify Git is installed (PowerShell):

```powershell
git --version
```

### A2. Configure Git (one-time)
Set the name/email that will appear on your commits:

```powershell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### A3. Create a GitHub repository
1. Sign in to GitHub.
2. Click **+** (top-right) → **New repository**.
3. Fill in:
   - **Repository name:** `illuminati-order-of-the-light` (or any name you like)
   - **Visibility:** Public (free and simplest) or Private (also fine on free plan)
   - **Do NOT** check "Add a README", ".gitignore", or "license" (this project already has files)
4. Click **Create repository**.
5. Leave the page open — you'll need the repository URL (looks like `https://github.com/<you>/illuminati-order-of-the-light.git`).

### A4. Create the local repo and make the first commit
Open PowerShell and go to the project folder:

```powershell
cd C:\opencodemax3\illuminati-order-of-the-light
```

Initialize Git, add files, and commit:

```powershell
git init
git add .
git commit -m "Initial commit: Illuminati Order of the Light site"
```

Name the branch `main` (GitHub's default):

```powershell
git branch -M main
```

### A5. Connect to GitHub and push
Replace `<YOUR_URL>` with the URL from step A3:

```powershell
git remote add origin <YOUR_URL>
git push -u origin main
```

Example:

```powershell
git remote add origin https://github.com/yourname/illuminati-order-of-the-light.git
git push -u origin main
```

**Sign-in prompt:** Git will ask you to authenticate.
- Easiest: a browser window opens — sign in and authorize. 
- If asked for a password, use a **Personal Access Token** (not your GitHub password): GitHub → Settings → Developer settings → Personal access tokens.

When it finishes, refresh your GitHub repository page — your files should be there.

### A6. Updating the site later (the daily workflow)
After you edit files:

```powershell
cd C:\opencodemax3\illuminati-order-of-the-light
git status                  # see what changed
git add .
git commit -m "Describe what you changed"
git push
```

That's it. Every `git push` will also trigger a fresh deploy on Vercel (once connected below).

---

## Part B — Deploy on Vercel (free)

### B1. Create a Vercel account
1. Go to https://vercel.com/signup
2. Choose **Continue with GitHub** (recommended — this makes linking automatic).
3. Authorize Vercel to access your GitHub account.

Vercel's **Hobby** plan is free for personal projects.

### B2. Import the GitHub repository
1. In the Vercel dashboard, click **Add New… → Project**.
2. Find `illuminati-order-of-the-light` in the list and click **Import**.
   - If you don't see it: click "Adjust GitHub App Permissions" and grant access to the repo.

### B3. Configure the project (important — it's a static site)
On the "Configure Project" screen:

- **Framework Preset:** `Other` (or "Other / No Framework")
- **Root Directory:** `./` (leave default, since `index.html` is at the repo root)
- **Build Command:** leave empty (toggle it off / override with nothing)
- **Output Directory:** leave empty
- **Install Command:** leave empty
- **Environment Variables:** none needed

Click **Deploy**.

### B4. Get your live URL
After ~30–60 seconds you'll get a live URL like:

`https://illuminati-order-of-the-light.vercel.app`

Open it and confirm the page loads, styles apply, and the form works.

### B5. Automatic deploys (already on)
Because you imported from GitHub:
- Every push to `main` → Vercel automatically builds & deploys a new production version.
- Pull requests get their own preview URLs (handy for testing).

### B6. (Optional) Custom domain — free
1. In Vercel, open your project → **Settings → Domains**.
2. Add your domain and follow the DNS instructions.
3. HTTPS is provisioned automatically (free).

> Domain registration itself may cost money depending on the registrar, but connecting a domain you already own is free on Vercel.

---

## Part C — Connect the membership form (Google API hook, free)

The membership form needs a place to send submissions. This project includes a simple hook to a **Google Apps Script** web app (free) that writes to a Google Sheet.

Follow the dedicated guide: **[docs/GOOGLE_APPS_SCRIPT.md](./GOOGLE_APPS_SCRIPT.md)**

Quick summary:
1. Create a Google Sheet + Apps Script web app (copy the provided script).
2. Deploy it as a Web App ("Anyone" can access).
3. Paste the Web App URL into `assets/app.js` (`GOOGLE_SCRIPT_URL`) or into the form's `data-endpoint` attribute.
4. Commit and push — Vercel redeploys automatically.

Until the URL is set, the form runs in **safe demo mode** (it confirms locally but does not send data anywhere).

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `git` is not recognized | Reopen PowerShell after installing Git, or install Git for Windows. |
| Push rejected / auth failed | Sign in via browser when prompted, or use a GitHub Personal Access Token instead of a password. |
| Vercel shows 404 / blank site | Make sure `index.html` is at the project root (the Root Directory in Vercel should be the folder that contains `index.html`). |
| CSS/JS not loading | Confirm the `assets/` folder was committed and paths in `index.html` are relative (`assets/styles.css`). |
| Form says "Demo mode" | You haven't set the Google Apps Script URL yet. See `docs/GOOGLE_APPS_SCRIPT.md`. |
| Form submitted but no row in Sheet | Redeploy the Apps Script as a new version and ensure access is "Anyone". |
| Old version still showing | Hard refresh (Ctrl+F5). Vercel deploys are atomic; check the latest deployment status in the Vercel dashboard. |

## Zero-cost checklist
- [x] GitHub free account
- [x] Vercel Hobby (free) — static hosting, HTTPS, auto-deploys
- [x] Google Sheets + Apps Script (free) — form submissions
- [x] No paid server, no paid database, no credit card required for this setup
