# Deploy

The app is fully static (all routes prerendered) with no environment variables.

## Vercel (recommended in the PRD)
1. Create a public GitHub repo `fieldbrain-concept` and push this folder:
   ```bash
   gh repo create fieldbrain-concept --public --source . --push
   ```
2. On vercel.com: **Add New → Project → Import** `fieldbrain-concept`. Keep the default Next.js settings (build `next build`, output automatic). Deploy.
3. Or from the CLI: `npx vercel` (preview), then `npx vercel --prod`.
4. Open the live URL on desktop and on a phone, and check:
   - `/flow`, `/fieldbrain`, `/fieldbrain/clusters/valve-seat-wear`, `/fieldbrain/ask?q=high vibration and bearing wear`, `/jobs/job-1`
   - dark mode, ⌘K, and no console errors

## Any static host
`npm run build && npm start` serves it with Node. The pages are prerendered, so any Node host works the same way.
