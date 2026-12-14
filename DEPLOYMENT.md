# Alchemazon

Alchemazon is a static marketplace search launcher. Search once, then open the same query on Amazon Brazil, Mercado Livre, Shopee, or Temu.

## GitHub Pages

The frontend is exported as a static Next.js site and deployed to:

`https://danimesq.github.io/alchemazon/`

One-time repository setup:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions**.
3. Wait for the **Deploy Alchemazon to GitHub Pages** workflow to finish.

## Architecture

- No custom backend or serverless API is required.
- Marketplace searches open on each marketplace's own website.
- Product listings, prices, availability, and shipping are supplied by the marketplaces.
- The interest calculator accepts a manually entered price and rate. It does not fetch live rates or submit transactions.
- No marketplace credentials or API secrets are stored in the static frontend.

## Future integrations

Official marketplace APIs can be added independently if access is granted. Any API requiring private credentials must use a secure server-side component; secrets must never be embedded in GitHub Pages JavaScript.

## Local development

From `alchemazon/`:

```bash
pnpm install
pnpm dev
```
