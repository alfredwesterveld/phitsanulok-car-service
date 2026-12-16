# Deployen naar Cloudflare Workers

Deze site is een volledige statische build (`dist/`) op Cloudflare Workers Static Assets, gedeployed met de Cloudflare CLI (`cf`).

```bash
cf auth login            # of gebruik CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID
bun run deploy           # astro build + cf deploy ./dist
bun run deploy:dry-run   # alleen bouwen en tonen wat geüpload wordt
```

- `cloudflare.config.ts` bevat de Worker-naam, `compatibilityDate`, `htmlHandling: "auto-trailing-slash"` en `notFoundHandling: "404-page"`. Zonder dit bestand geeft `cf deploy ./dist` een lege 404 terug.
- `cf deploy ./dist` uploadt de bestaande build; er is geen Cloudflare-adapter of Worker-runtime nodig.
- `wrangler.jsonc` dient voor lokale pariteitstests (`bunx wrangler dev --port 8788 --ip 127.0.0.1 --local`).
- GitHub Actions: `.github/workflows/deploy.yml` draait audit, check, build en deployt op push naar `main` als de secrets `CLOUDFLARE_API_TOKEN` en `CLOUDFLARE_ACCOUNT_ID` bestaan. Tokenrechten: Account → Workers Scripts → Edit en Account Settings → Read.
- Eigen domein: Cloudflare dashboard → Workers & Pages → Worker → Settings → Domains & Routes → Custom domain. Laat MX/SPF/DKIM/DMARC-records staan. Zet op zoneniveau Always Use HTTPS aan en WAF Managed Rules aan.
- Security headers en CSP staan in `public/_headers`. De CSP verbiedt inline scripts/styles: houd `build.inlineStylesheets: 'never'` en `vite.build.assetsInlineLimit: 0` in `astro.config.mjs` en gebruik geen `is:inline` scripts of `style="..."`.
- Redirects: `public/_redirects` (bijv. `/oude-pagina.html /nieuwe-pagina/ 301`).
- Verifiëren: `bun run verify:site` (check, build, audit, interacties, screenshots) of `BASE_URL=https://... bun run verify:site` voor een live URL.
