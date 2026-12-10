# Pre-deployment audit — Ahlem Bouchahoua

Date: 10 December 2026. No commit, push, repository creation or deployment was performed. Existing approved portfolio changes were preserved. This report distinguishes audit changes from work already present in the working tree.

## Result

Local production checks pass. No unresolved application build or tested interaction blocker remains. Before publishing, point `origin` at the actual personal repository; it currently points to `https://github.com/xkintaro/kintarowwwards.git`. Configure the confirmed production origin for complete absolute SEO metadata (see configuration below). No domain was invented.

## Security and installation

| Check | Result |
| --- | --- |
| Saved initial full npm audit | 29 advisories: 3 critical, 20 high, 5 moderate, 1 low |
| Saved initial production audit | 6 advisories: 1 critical, 4 high, 1 moderate |
| Final full and production npm audit | **0 reported vulnerabilities** |
| Clean `npm ci` | Pass; lockfile reproducible locally; 0 reported vulnerabilities |
| `npm run lint` | Pass |
| `npm run typecheck` | Pass |
| `npm run build` | Pass; Next.js 16.5.1, static English/Turkish pages and metadata routes |

Next.js and eslint-config-next were updated from 16.1.6 to 16.5.1; React/React DOM from 19.2.3 to 19.3.1. Compatible transitive updates were applied using `npm audit fix`, without `--force`. The unused shadcn CLI dependency was removed (256 packages pruned at that step); its exact existing CSS utilities and MIT license were preserved locally. No runtime feature dependency was added. Node is explicitly set to 24.x. Audit counts reflect the stored JSON snapshots; advisory databases can change. Zero findings is a dependency database result, not a guarantee against every security issue.

## Confidentiality and repository review

The pattern scan inspected 198 source/text files, 1,591 reachable Git objects, and 670 historical text blobs. No credential patterns, environment files/private-key paths, or original internship-report paths were found in the scanned history. Literal public asset paths and their case pass. Dynamic toolkit paths were checked separately. Pattern scanning cannot prove absence of every possible secret, especially arbitrary binary/encoded content.

Only two PDFs are publicly served: the intentionally downloadable English CV, and a Microsoft toolkit asset terms-of-use document. The CV intentionally contains public professional/contact information. Internship reports and original screenshot sources are not copied into public assets. PwC screenshots retain the user's explicit branding authorization and confirmation that displayed data is synthetic. SmartCruit and SpeedyGo retain the previously sanitized published copies; their preparation scripts remove candidate email/phone cells, parcel phone numbers, precise form/history addresses and local status URLs where applicable. Demonstration names and maps remain visible. Public assets are public irrespective of GitHub repository visibility.

Generated review screenshots, copied source material, caches and local/private folders are excluded by `.gitignore` and `.vercelignore`. `git check-ignore` verified representative environment/cache/private paths, and `.env.example` remains includable. None of these generated/private paths is currently tracked. Existing template history was scanned and left intact. Original MIT LICENSE text is unchanged (working-tree CRLF versus Git LF only); its public attribution copy remains available.

## Performance and design preservation

- The portrait changed from a 442,672-byte PNG to a 253,992-byte lossless WebP: **42.6% smaller**. Every alpha value and every nontransparent color value matches; only invisible RGB values beneath fully transparent pixels differ. Crop, dimensions and compositing remain unchanged.
- Unused template images/logo and superseded portraits were moved out of public serving into ignored audit storage, preserving recoverable originals. Public asset size decreased from 10,875,200 to 8,353,519 bytes, approximately **2.52 MB / 23.2%**, including the new sharing image.
- Detailed case-study code now loads dynamically when needed. A ~60 KB minified case-study chunk was absent from the initial HTML preload list. Galleries remain lazy through Next Image; full-resolution originals load inside the viewer. High-quality screenshots were retained.
- Each new case study starts with its own scroll state. Closing a project restores focus to its card. Existing architecture animation pausing, reduced-motion behavior, marquee speed/direction and visual styles remain intact.
- Stale template project data and author contact URLs were removed from the serialized language content. The approved visible project cards and case studies remain sourced from their personalized data.

## Responsive, browser and accessibility validation

Production Chrome review covered **1440, 768, 390 and 320 pixels**, all major sections, all three dialogs, expanded technical diagrams and galleries. No page/dialog horizontal overflow was found. All dialogs start at the top, galleries advance, nested image viewers open/close, Escape closes dialogs, and focus returns to project cards. English and Turkish route refreshes pass. One H1 and image alt attributes were verified. Screenshots were inspected for hero, About, Journey, project and sharing-image presentation.

The 146-check browser run passed 144 checks and identified two page-level accessibility checks affected by accessible-name mismatches. These were corrected. The final targeted recheck passed **6/6**, including both page-level WCAG scans and navigation open/Escape behavior. All three expanded project dialogs also have **zero automated WCAG violations** in the tested state. Some automated color-contrast/ARIA results require manual assessment; this is not a formal WCAG conformance certification or a screen-reader audit. Muted text and layouts were visually reviewed without changing the approved palette.

The Contact suite passed **41/41**, including clipboard pending/success/failure behavior, keyboard activation, correct email/CV/social links, back-to-top, navigation, mobile widths, reduced motion and Turkish copy. Clipboard tests use a controlled stub; no OS clipboard or mail client was changed. The SpeedyGo suite passed **38/38**, including normal-motion vehicle progression, repeated-click protection, reset, engine selection, keyboard stages, reduced-motion behavior, offscreen animation pausing, gallery zoom and preservation of the other two projects. No runtime/hydration errors or failed browser network responses were recorded in the full production review.

Local HTTP checks: `/` returns 307 to `/en`; `/en` and `/tr` return 200; unsupported `/xx` returns 404; CV, icon, sharing PNG, robots and sitemap return 200. GitHub and LinkedIn profile URLs both returned HTTP 200 and match the supplied professional information. No original-author contact or hardcoded localhost origin was found in rendered production HTML. Project source repositories/live deployments are not invented; the public case studies work locally in the portfolio.

167 relative/alias imports and 50 toolkit image paths passed case-sensitive checks. Build and clean-install execution occurred on Windows; no actual Linux/Vercel deployment was performed. The first Vercel build remains the final Linux environment check.

## Metadata and Vercel configuration

The requested exact title and description are configured, with a personalized AB favicon, 1200×630 social preview, Open Graph and Twitter card metadata. English/Turkish canonical and hreflang URLs, robots sitemap link and sitemap entries use a configured origin.

No secret environment variable is required. Optional `SITE_URL` must be the confirmed HTTPS origin without path/query/fragment. Otherwise the Vercel-provided `VERCEL_PROJECT_PRODUCTION_URL` is used. Without either, pages work and no guessed absolute URLs are emitted; absolute sharing-image/canonical links and sitemap entries are omitted. Set the origin and rebuild to enable complete SEO. The origin helper was tested with missing, valid, invalid and Vercel-supplied test values; fixture domains are not production configuration.

Recommended Vercel settings: **Next.js**, root directory `.`, **Node 24.x**, install `npm ci`, build `npm run build`, default Next.js output. No custom rewrite, paid infrastructure, database or external AI API is required. Fonts need Google Fonts access at build time and are self-hosted in production. Hobby eligibility and usage limits still apply; image optimization and traffic consume plan allowances. See [supported Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) and [Hobby plan](https://vercel.com/docs/plans/hobby).

## Exact audit file changes

Modified:

- `.gitignore`
- `README.md`
- `README-TR.md`
- `app/[lang]/layout.tsx`
- `app/favicon.ico`
- `app/globals.css` (CSS import only)
- `components/layout/navbar.tsx` (accessible link name only)
- `components/modals/project-modal.tsx`
- `components/widgets/hanging-profile.tsx` (accessible name only)
- `contents/en.json` (unused template project records only)
- `contents/tr.json` (unused template project records only)
- `contents/shared.json` (stale contact/social fields only)
- `contents/profile.ts` (portrait asset extension only)
- `eslint.config.mjs`
- `package.json`
- `package-lock.json`

Added:

- `.env.example`
- `.vercelignore`
- `PREDEPLOYMENT_AUDIT.md`
- `app/icon.svg`
- `app/robots.ts`
- `app/sitemap.ts`
- `app/styles/shadcn-utilities.css`
- `lib/site.ts`
- `public/ahlem/portrait-blazer.webp`
- `public/shadcn-license.txt`
- `public/social-preview.png`
- `scripts/predeployment-scan.cjs`
- `scripts/predeployment-compatibility.cjs`
- `scripts/predeployment-browser.cjs`
- `scripts/predeployment-final-accessibility.cjs`

Moved out of publicly served assets into ignored `artifacts/predeployment/unused-public/`:

- `public/ahlem/portrait-blazer.png`
- `public/ahlem/portrait-cutout.png`
- `public/ahlem/portrait.jpeg`
- `public/logo.png`
- `public/projects/20260305210513749.jpg`
- `public/projects/20260427093247620.jpg`
- `public/projects/20260427093247885.jpg`
- `public/hero-slider/atam-1.webp`
- `public/hero-slider/atam-2.webp`
- `public/hero-slider/kintaro-1.webp`
- `public/hero-slider/kintaro-2.webp`
- `public/hero-slider/makise-kurisu-1.webp`
- `public/hero-slider/makise-kurisu-2.webp`

The obsolete local `PROJECT_ANALYSIS.md` was also moved to ignored audit storage. Raw audit JSON, source/history scan results, browser reports and screenshots are under ignored `artifacts/predeployment/`; interaction suites retain their own ignored artifact folders. Previously existing working-tree changes belong to earlier portfolio work and are not represented as new audit edits here.
