# eLab Nepal Card

Digital business card and link dashboard for **eLab Nepal — Lab Service at Home** (Sukedhara, Kathmandu).

## Run Locally

Requires Node.js 22+:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Build & Verify

```bash
npm run lint
npm test
npm run build
npm run preview
```

## Deploy on GitHub Pages

This repository includes a ready-to-use GitHub Actions workflow (`.github/workflows/deploy.yml`) and relative Vite asset paths (`base: './'`) so it deploys cleanly on both root domains and `https://<username>.github.io/<repo>/` URLs.

1. Push this project to your GitHub repository on the `main` branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Wait ~1 minute for the **Deploy to GitHub Pages** workflow to finish, then open your published GitHub Pages URL.
