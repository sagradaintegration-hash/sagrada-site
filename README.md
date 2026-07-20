# sagradaintegration.com

Production website for SAGRADA Integration — Astro 7, fully static, deployed to
Hostinger via the `hostinger-deploy` branch (auto-deploys on push).

**Start here → [CLAUDE.md](CLAUDE.md)** — the full handbook: invariants
(voice-locked copy, allowed prices, approval flags), build & deploy workflow,
verification battery, external-system state (Hostinger, Stripe, MailerLite),
and known gotchas. Read it before changing anything.

```bash
export PATH="$HOME/.local/node/bin:$PATH"
npm install
npm run dev     # http://localhost:8140
npm run build   # emits dist/ (this is what deploys)
```

Branches: `main` = source · `hostinger-deploy` = built `dist/` contents
(deployed to `public_html` by Hostinger's Git integration).
