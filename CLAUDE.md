# CLAUDE.md — sagradaintegration.com (Astro rebuild)

Handbook for any AI model or developer working on this site. Read this before
editing anything. Last updated: July 18, 2026.

---

## What this is

The production website for **SAGRADA Integration** — the practice of
**Ixel Madrigal** (founder/operator; never position her as a healer, coach, or
practitioner in copy). Astro 7, fully static output, deployed to Hostinger
shared hosting (Apache + PHP) via a Git-connected deploy branch.

- **Live domain:** sagradaintegration.com (connected July 18, 2026; DNS may
  still be propagating — Hostinger said "up to 24h")
- **Interim preview:** https://lightgreen-dugong-393735.hostingersite.com
- **GitHub:** https://github.com/sagradaintegration-hash/sagrada-site
  (`main` = source, `hostinger-deploy` = built output; SSH auth from IX's machine)
- **Hosting:** Hostinger hPanel → Websites → sagradaintegration.com (a
  "Custom PHP/HTML" site on the Unlimited plan; Git integration auto-deploys
  `hostinger-deploy` → `public_html` on every push)

The reference/content package this was built from lives one directory up
(`../REBUILD-SPEC.md`, `../*.html` v1 pages, `../Sagrada-Visual-Redesign-Spec.md`,
`../assets/img-source/`). Those are frozen references — do not edit them.

---

## Hard invariants (do not break these)

1. **Copy is voice-locked.** Page copy was ported verbatim from the approved v1
   package, then modified ONLY by explicit owner decisions (recorded below).
   Do not rewrite sentences, "improve" tone, or paraphrase. Diagnostic before
   aspirational; em-dashes; no exclamation points.
2. **Banned words** (must never appear in built HTML):
   healing journey, manifest, high-vibe, show up, transformative, unlock your
   potential, step into your power, tap into, find your bliss, raise your
   vibration, journey, hold space, safe space.
3. **Prices.** The ONLY dollar figures allowed sitewide: **$97** (First Signal),
   **$150** (Held), **$750** (Story Medicine™). One price per offer — owner
   decision, July 2026. In Connection is inquiry-only (no price). Sage is
   free-to-begin/waitlist. Never invent tiers, testimonials, or results.
4. **Founder name.** "Ixel Madrigal" only — never "(IX)", never "IX" alone in
   public copy or schema (owner decision, July 2026).
5. **Approval flags — REMOVED (owner decision, July 20, 2026).** The site once
   carried visible `<mark class="approval">OWNER APPROVAL REQUIRED …</mark>`
   boxes; Ixel had them removed when the site went live on the real domain.
   Verification now expects ZERO occurrences of "OWNER APPROVAL REQUIRED" in
   dist. The underlying open questions moved to "Open items" below — they are
   tracked there, not on-page. The `mark.approval` CSS remains in global.css in
   case a flag is ever needed again.
6. **No-JS readability.** All content must be fully visible with JavaScript
   disabled. Motion is applied via a `.js` class on `<html>` (set inline in
   `Base.astro`) and IntersectionObserver — never required. `prefers-reduced-motion`
   disables every animation.
7. **Entity paragraph** must stay verbatim-identical in three places: home page,
   about page, and `public/llms.txt`.
8. **FAQ sections** are native `<details>` elements, mirrored exactly by their
   FAQPage JSON-LD on the same page.
9. **JS budget:** < 25KB minified total (currently ~7KB, inlined by Astro).
   **Image budget:** no shipped file over 300KB.
10. Core line is sacred and travels intact:
    *"Insight changes understanding. Somatic healing changes the pattern."*

---

## Repo layout

```
astro.config.mjs        static output, build.format 'directory' (clean URLs on
                        any host), inlineStylesheets 'always' (LCP), sharp images
src/
  layouts/Base.astro    head/meta/fonts/schema slot, .js class, Umami gate,
                        props: title, description, schema, noindex, solidHeader
  components/
    Header.astro        nav; `solid` prop for pages with no dark hero
    Footer.astro        footer + newsletter capture form (every page)
  pages/                index, about, offers, story-medicine, sage, contact,
                        privacy, terms, 404  (copy lives inline in these files)
  styles/global.css     the whole design system (tokens, grounds, scrims,
                        ladder, doors, chooser, phone mock, forms, motion)
  scripts/
    main.js             THE FUNCTIONAL CONTRACT (see below) — nav, MailerLite
                        capture, analytics, chooser, STRIPE_CHECKOUT swap
    motion.js           reveals, parallax, 3D tilt, hero depth, pulse words,
                        nav tint — all gated: .js class + reduced-motion + pointer:fine
  assets/img/           15 licensed source photos (never crop a face into frame;
                        silhouettes and hands only)
public/                 .htaccess (301s + MIME types), contact.php, robots.txt,
                        sitemap.xml, llms.txt, favicon.svg  — llms.txt/robots/
                        sitemap are final; edit only to mirror owner decisions
dist/                   build output — never edit by hand; regenerated by build
```

Node lives at `~/.local/node/bin` on IX's machine (`export PATH="$HOME/.local/node/bin:$PATH"`).
Dev server: `npm run dev` → port 8140 (launch.json name `sagrada-site` in the
SAGRADA-OS root `.claude/launch.json`).

---

## Functional contracts in src/scripts/main.js

Config blocks at the top of the file — these are the ONLY places to paste IDs:

- **`ML_ACCOUNT` / `ML_FORMS`** — MailerLite account + form IDs (still TODO).
  Forms markup contract: `<form class="capture" data-path="sage|story-medicine|newsletter">`
  with `[name=email]`, optional `[name=name]`/`[name=note]`, `.hp` honeypot,
  `.form-msg`. Every lead is path-tagged; custom fields `path`, `source_page`,
  `note` must exist in MailerLite. Contact form posts to `/contact.php`
  (topic-tagged email, NOT MailerLite).
- **`STRIPE_CHECKOUT`** — live Stripe Payment Link URLs per offer key
  (`first-signal`, `held`, `story-medicine`). While empty, the three buy buttons
  (marked `data-checkout="…"`) keep their legacy Stan Store hrefs. Paste live
  links → rebuild → buttons swap and fire `outbound_stripe` analytics.
- **Umami analytics** — gated by `UMAMI_WEBSITE_ID` const in `Base.astro`
  (empty = no script ships). Events: `cta_primary`, `outbound_stan`,
  `outbound_stripe`, `form_start`, `form_submit`, `form_error`, `chooser_result`.
- **Offers chooser** — 2 questions, always both answered; routing:
  mode:daily→sage, mode:relational→in-connection, depth:ready→story-medicine,
  else first-signal.

---

## Build, verify, deploy

```bash
cd astro && export PATH="$HOME/.local/node/bin:$PATH"
npm run build                       # emits dist/
```

**Verification battery — run after every change, before pushing:**

```bash
# 1. banned words (expect 0)
grep -riE "healing journey|manifest|high.vibe|show(s)? up|transformative|unlock your potential|step into your power|tap into|find your bliss|raise your vibration|journey" dist/ --include="*.html" | wc -l
# 2. prices (expect only $97 $150 $750 variants)
node -e 'const fs=require("fs"),p=require("path");const F=[];(function w(d){for(const f of fs.readdirSync(d)){const x=p.join(d,f);fs.statSync(x).isDirectory()?w(x):x.endsWith(".html")&&F.push(x)}})("dist");const s=new Set();for(const f of F)for(const m of fs.readFileSync(f,"utf8").matchAll(/\$[\d,]+/g))s.add(m[0]);console.log([...s])'
# 3. approval flags (expect 0 — removed by owner decision July 20, 2026)
grep -ro "OWNER APPROVAL REQUIRED" dist --include="*.html" | wc -l
# 4. internal links resolve / 5. no file >300KB
find dist -size +300k | wc -l
# 6. JSON-LD parses on the 5 schema pages (see git history for the script)
# 7. name check: no standalone "IX" (expect clean)
```

**Deploy** (auto-deploys to Hostinger on push — verified working):

```bash
git add -A && git commit -m "…"
# regenerate the deploy branch: a commit whose tree IS dist/ contents
git add -f dist
FULLTREE=$(git write-tree); DISTTREE=$(git rev-parse "$FULLTREE:dist")
COMMIT=$(git commit-tree "$DISTTREE" -p hostinger-deploy -m "Deploy: …")
git branch -f hostinger-deploy "$COMMIT"; git reset -q
git push origin main hostinger-deploy
```

The site may be briefly unreachable (~1–2 min) during Hostinger's redeploy.
Old-route 301s (`/philosophy`→`/about`, `/work-with-me`→`/offers`, etc.), the
404 page, and `contact.php` execution only work on real Hostinger Apache — not
in `astro preview`.

---

## External systems

| System | State (July 18, 2026) |
|---|---|
| **GitHub** | `sagradaintegration-hash/sagrada-site`, public. SSH key auth works from IX's machine. |
| **Hostinger** | hPanel account (Ixel, Unlimited plan). This site = "sagradaintegration.com". Other slots — `sageapp.sagradaintegration.com` (Anchor-Point Node web app) and `papayawhip-cheetah-352044` — belong to OTHER projects; never deploy over them. |
| **Domain** | sagradaintegration.com connected by IX July 18; DNS propagating. Previous host was Lovable. |
| **Stripe** | Account `acct_1Tu5jJPnsyAvPiDZ` ("Ixel Madrigal"). **Sandbox only — business NOT verified; cannot take real payments yet.** A Stripe MCP connector is now available in Claude sessions. Sandbox Payment Links already built: First Signal $97 `buy.stripe.com/test_5kQdRb5E86qe9iNesQ5gc04` · Held $150 `buy.stripe.com/test_8x2cN78QkdSGbqVgAY5gc05` · Story Medicine™ $750 `buy.stripe.com/test_6oU4gBeaE6qegLfacA5gc06`. After IX verifies the business: create the same three links in LIVE mode, paste into `STRIPE_CHECKOUT`, rebuild, push. |
| **Stan Store** | Legacy checkout, still live on the buy buttons. Products carry OLD names/prices — flagged on-page. Retire after Stripe goes live. |
| **MailerLite** | Not set up. See `../REBUILD-SPEC.md` §2–3 for groups, custom fields, automations, and email copy. Supabase subscriber export (project `ngncputxptshwlkeprdl`) must be imported before the old Lovable site is fully retired. |
| **Umami** | Not set up. Create site at cloud.umami.is, paste ID into `UMAMI_WEBSITE_ID` in Base.astro. |

---

## Owner decisions log (these override the v1 reference files)

- July 17: Story Medicine™ = single price **$750**. Held = single price **$150**.
  One price per offer. Founder = "Ixel Madrigal", no "(IX)".
- July 18: Stripe is the target checkout (connector/dashboard); Stan is legacy.
  IX connected sagradaintegration.com to Hostinger herself.
- July 20: all on-page OWNER APPROVAL flags removed (site live on real domain).
  Their open questions live in "Open items" below.
- July 22: Sage is LIVE at https://sageapp.sagradaintegration.com (Hostinger web app
  slot deploying repo sagrada-architect-of-aliveness, main branch). All site Sage
  CTAs point at the app; waitlist framing replaced with "Sage is open." The
  sageapp DNS record (A sageapp -> 46.202.197.78, TTL 300) lives in Hostinger's
  DNS zone for sagradaintegration.com — do not delete it.

## Open items (in priority order)

1. IX: complete Stripe "Verify your business" → then build 3 LIVE Payment Links
   and paste into `STRIPE_CHECKOUT`. Until then the three buy buttons point at
   legacy Stan products whose names/prices don't match the site ($97 First
   Signal → Stan "story-rewrite-intensive"; $150 Held → Stan workbook listing;
   $750 Story Medicine → Stan product at old monthly pricing).
2. MailerLite setup + IDs into `ML_FORMS` (+ Supabase subscriber import).
3. Umami ID into `Base.astro`.
4. Formerly-flagged open questions (no longer shown on-page): Story Medicine
   duration/session count and container inclusions; Held group-call cadence;
   Sage public launch-window language; real founder photo for the About
   monstera panel; privacy/terms legal review (processors must match launch
   stack); confirm hello@sagradaintegration.com mailbox exists and is monitored
   (old pages used sagradaintegration@gmail.com); re-affirm the epigenetics
   "reverse the molecular signature of chronic stress" claim.
5. After DNS lands: submit sitemap in Search Console/Bing, validate schema at
   validator.schema.org, post-launch smoke test (`../README-DEPLOY.md` §5).

## Gotchas learned the hard way

- **Astro strips HTML comments** — a "commented-out" script tag ships LIVE.
  Gate optional scripts behind frontmatter consts instead.
- **`<Picture>` fallback img defaults to the ORIGINAL image size** — always pass
  `width={…}` or multi-MB JPEGs ship.
- The grainy AI-generated PNGs (fern-spiral, woman-jungle, texture-element)
  compress terribly — cap widths (≤1280) and drop quality (50–65); they sit
  under heavy scrims so it's invisible. `fern-spiral.png` is actually golden
  meadow grass, not a fern.
- Hostinger Apache lacks AVIF/WebP MIME types — `.htaccess` declares them; keep.
- Absolutely-positioned `<picture>` needs explicit sizing rules (see
  `.s-media .media picture` in global.css) or `height:100%` collapses.
- In-app browser-pane screenshots freeze when the pane is hidden — verify
  visuals with headless Chrome (`/Applications/Google Chrome.app`) or puppeteer-core
  instead; a `shoot.mjs`/`functest.mjs` harness pattern exists in session scratchpads
  and is easy to recreate.
- `grep -c` counts lines, not occurrences — minified HTML puts everything on one
  line; use `grep -o … | wc -l`.
