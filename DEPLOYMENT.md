# Alchemazon deployment

## GitHub Pages frontend

The Pages workflow builds the Next.js frontend as a static export and deploys it at:

`https://danimesq.github.io/alchemazon/`

One-time repository setup:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions**.
3. Wait for the **Deploy Alchemazon to GitHub Pages** workflow to finish.

## API backend (required for live product and APY lookups)

GitHub Pages cannot run server-side code. The API is in `backend/` and is intended to be deployed as a separate Vercel project.

1. Import `danimesq/alchemazon` into Vercel.
2. Set the project's **Root Directory** to `backend`.
3. Deploy. The API endpoints are `/api/product` and `/api/yearn-rate`.
4. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables**.
5. Add the repository variable `ALCHEMAZON_API_URL` with the deployed backend origin, for example `https://your-backend.vercel.app` (no trailing slash).
6. Re-run the Pages workflow, or push a new commit.

The frontend remains deployable without the API variable, but live Amazon product lookups and automatic Yearn APY updates will remain unavailable until the backend URL is configured. The interest rate can still be entered manually.

## Vercel frontend alternative

The original Next.js app can also be deployed directly to Vercel from the `alchemazon/` directory without setting `GITHUB_PAGES=true`. That preserves a same-origin deployment model, but the separate API backend still needs to be deployed from `backend/`.
