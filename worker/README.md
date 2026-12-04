# Lead-fogadó (Cloudflare Worker)

A `/kviz/` oldal ide küldi az ajánlatkéréseket, a Worker e-mailben továbbítja a `TO_EMAIL` címre.

1. Resend-fiók (resend.com), API kulcs létrehozása.
2. `npx wrangler deploy` a `worker/` mappából, majd `npx wrangler secret put RESEND_API_KEY`.
3. A kapott `https://fidera-lead.<fiok>.workers.dev` címet be kell írni a `kviz/kviz.js` elején a `LEAD_ENDPOINT` értékéhez.
4. Cloudflare → Security → Rate limiting: 5 kérés / perc / IP a Workerre.
