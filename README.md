# Vishal Charlie Pranesh — Portfolio

A cloud/DevOps-themed personal portfolio. Plain HTML, CSS, and JS — no build step, no framework, no dependencies.

## Files

```
.
├── index.html      # structure
├── styles.css      # all styling
├── script.js       # all interactivity
├── profile.jpg     # profile photo
├── resume.pdf      # downloadable résumé
└── vercel.json     # caching headers + clean URLs for Vercel
```

Keep all files in the same folder — `index.html` references the others by relative path.

## Deploy to Vercel

### Option A — Vercel CLI (fastest)

1. Install the CLI if you don't have it:
   ```bash
   npm i -g vercel
   ```
2. From inside this folder, run:
   ```bash
   vercel
   ```
3. Answer the prompts:
   - **Set up and deploy?** → Yes
   - **Which scope?** → your account
   - **Link to existing project?** → No (first time)
   - **Project name?** → whatever you'd like (e.g. `vishal-portfolio`)
   - **Directory?** → `./` (press Enter)
   - **Override settings?** → No — this is a static site, Vercel auto-detects it, no build command needed

That's it — you'll get a live `.vercel.app` URL immediately. Run `vercel --prod` afterward to push it to your production domain.

### Option B — GitHub + Vercel dashboard (recommended for ongoing edits)

1. Push this folder to a new GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) and import that repo.
3. Framework Preset: **Other** (Vercel will detect it as static automatically — leave Build Command and Output Directory blank).
4. Click **Deploy**.

Every future `git push` to `main` will auto-redeploy.

## Custom domain

In the Vercel dashboard: **Project → Settings → Domains** → add your domain and follow the DNS instructions (usually just an A record or CNAME).

## Notes

- No `package.json` is included on purpose — this keeps Vercel's zero-config static detection simple and avoids it trying to run an `npm install`/build step.
- `vercel.json` sets long-term caching on `styles.css`, `script.js`, and `profile.jpg`, and makes `resume.pdf` open inline in-browser instead of forcing a download when visited directly.
- If you update your résumé or photo later, just replace `resume.pdf` / `profile.jpg` with a new file of the same name — no code changes needed.
