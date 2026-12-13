# Ahlem Bouchahoua — AI & Software Engineer

Personal portfolio presenting engineering projects, technical skills, academic and professional milestones, certifications, and contact information. English and French routes are available at `/en` and `/fr`; `/` redirects to `/en`, and legacy `/tr` redirects permanently to `/fr`. Explicit language URLs take priority over the saved browser preference.

Built with Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, Lenis and Radix UI. Project galleries and interactive architecture diagrams run locally in the browser. No API key, database, paid service or contact backend is required. Contact uses email links and clipboard copying.

## Local development

Use Node.js **24.x** and npm. On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm`.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Validation and production preview:

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

Fonts are downloaded by `next/font` during the build and self-hosted in production; the build needs network access to Google Fonts. Screenshot originals and internship reports are not required to build.

## Configuration and content

- `contents/profile.ts`: professional links, email, CV and portrait.
- `contents/projects/`: three project case studies.
- `contents/journey.ts`, `contents/toolkit.ts`, `contents/contact.ts`: personalized section data.
- `contents/en.json`, `contents/fr.json`, `dictionaries/`: localized section content and interface dictionaries.
- `contents/fr-translations.json`: French interface and case-study source catalog; shared project identifiers, assets and technical names remain unchanged. `npm run translations` generates the interface catalog and an on-demand project catalog; `npm run build` runs this automatically. English receives no French catalog payload. Longer French case-study translations are loaded only when a project opens.
- `components/ui/localized.tsx` and `lib/localize.ts`: text/accessible-label localization without extra DOM wrappers; shared project data is localized before rendering.
- `components/widgets/cv-download.tsx`: one Radix menu used by all CV entry points.
- `components/projects/case-study-nav.tsx`: dialog-scoped sticky chapter navigation and active tracking.
- `contents/journey.ts`: six exact credential verification URLs, shared by both languages. The AWS Machine Learning Engineer – Associate entry is exam preparation, not a completed credential.
- `public/`: intentionally public assets, including the downloadable CV and sanitized demonstration screenshots. Everything here is publicly accessible after deployment.

Optional environment variable: `SITE_URL`, the confirmed HTTPS production origin with no path, query or fragment. Copy `.env.example` to `.env.local` for local configuration. On Vercel, `VERCEL_PROJECT_PRODUCTION_URL` can provide the origin automatically. No guessed domain is included. The confirmed production origin defaults to `https://ahlem-portfolio-nine.vercel.app`; `SITE_URL` or Vercel production-origin configuration can override it. The existing domain and Git remote are preserved. Do not add secrets to source or public assets.

## Vercel deployment (when approved)

Import the intended personal GitHub repository into Vercel. Choose **Next.js**, repository root, **Node 24.x**, install command `npm ci`, build command `npm run build`, and default output settings. Use the Hobby plan subject to its usage limits and eligibility. No custom rewrites or output-directory override is needed. Check `/`, `/en`, `/fr`, legacy `/tr` redirection, route refreshes, CV, project dialogs, `/robots.txt` and `/sitemap.xml` after deployment.

The existing repository is https://github.com/ahlem56/ahlem-portfolio and the production site is https://ahlem-portfolio-nine.vercel.app/en. No automatic push, new project or deployment is part of this update.

`artifacts/`, caches, local environment files and private source folders are ignored. Files already tracked or present in Git history remain visible despite ignore rules. Keep reports and private originals outside `public/` and review staged files before publishing. Preparation scripts under `scripts/` are local tooling; some refer to original workstation asset paths and are excluded from Vercel uploads.

## Attribution

Adapted from [Kintarowwwards](https://github.com/xkintaro/kintarowwwards) by Mustafa TAŞAL (kintaro). The original MIT [LICENSE](LICENSE) and copyright notice are preserved. Public template attribution is available through `public/template-license.txt`. Locally preserved shadcn utilities retain their MIT notice in `public/shadcn-license.txt`. Other bundled toolkit assets retain their accompanying license files.

## Bilingual recruiter experience

The compact EN / FR selector uses client navigation, stores a lightweight local preference, and restores the current section. An open case study and its scroll position are restored across locale changes. The introductory animation is skipped for the locale transition. Browser language and geolocation never override an explicit route.

Both supplied PDFs are served unchanged from `public/ahlem/Ahlem_Bouchahoua_CV_EN.pdf` and `public/ahlem/Ahlem_Bouchahoua_CV_FR.pdf`. Every CV action offers both languages. The old English CV URL redirects to the new English file. The bilingual CV menu supports keyboard, touch, Escape and outside-click dismissal.

Project chapters scroll inside their own dialog, including reduced-motion support and manual-scroll active tracking. Completed credentials open their supplied verification URLs in a new tab with safe link attributes.

Focused regression checks: `node scripts/v2-review.cjs` (requires the local server and agent-owned Chrome debugging endpoint at port 9223). Build checks remain `npm run lint`, `npm run typecheck`, and `npm run build`.


## V2 local validation report

All five enhancements are implemented: EN/FR localization and SEO, shared bilingual CV downloads, sticky project chapter navigation, active My Journey navigation, and six credential verification links. Existing project source data, screenshots, favicon and social image are preserved. No dependencies were added. No commit, push or deployment was performed.

- Lint, TypeScript and production build pass. Production dependency audit reports zero vulnerabilities.
- Responsive browser review: 427/427 checks pass across EN/FR at 1440, 1280, 1024, 768, 390 and 320 pixels.
- Recruiter controls: 38/38; locale transitions: 6/6; SpeedyGo interaction regression: 38/38.
- Accessibility/layout review: 29/29; automated axe scans of both locales and all expanded case studies report no violations in the tested states. This is not a formal accessibility certification.
- Exact CV download hashes, PDF hyperlinks, canonical/hreflang metadata, legacy redirects, keyboard/touch controls, reduced motion, gallery/fullscreen behavior and dialog scrolling were verified locally.
- Case-sensitive import review: 216 imports checked, zero issues. Actual Linux/Vercel deployment was not run.

Browser scripts require Chrome with a dedicated debugging endpoint on port 9223. Set REVIEW_URL to the local production preview (for example http://localhost:3003); otherwise the helper uses its default local URL. The accessibility script also uses the cached local axe bundle at artifacts/predeployment/axe.min.js. Test outputs and screenshots are ignored under artifacts/.

### Source discrepancies retained for review

- MEDIANET 2024 dates differ: the French CV says June–August; the English CV and existing portfolio say July–August. Existing portfolio dates were retained.
- Both supplied CVs claim PwC report drafting improved from roughly two days to minutes. The existing case study does not claim measured time savings; its approved wording was retained.
- Both supplied PDFs link to the valid English /en portfolio URL, including the French PDF. Both documents remain byte-for-byte unchanged.
- Official technology/certification names and the authentic supplied screenshots retain their original language.

Recommended commit message: `feat: add bilingual recruiter experience`.

<details>
<summary>Exact V2 file inventory</summary>

### Created (20)

- `app/[lang]/[...missing]/page.tsx`
- `components/projects/case-study-nav.module.css`
- `components/projects/case-study-nav.tsx`
- `components/ui/localized.tsx`
- `components/widgets/cv-download.tsx`
- `components/widgets/recruiter-controls.module.css`
- `contents/fr-interface-translations.json`
- `contents/fr-project-translations.json`
- `contents/fr-translations.json`
- `contents/fr.json`
- `dictionaries/fr.json`
- `lib/localize.ts`
- `public/ahlem/Ahlem_Bouchahoua_CV_EN.pdf`
- `public/ahlem/Ahlem_Bouchahoua_CV_FR.pdf`
- `scripts/build-translations.cjs`
- `scripts/v2-accessibility-review.cjs`
- `scripts/v2-browser.cjs`
- `scripts/v2-controls-review.cjs`
- `scripts/v2-review.cjs`
- `scripts/v2-transitions.cjs`

### Modified (44)

- `README.md`
- `app/[lang]/layout.tsx`
- `app/globals.css`
- `app/sitemap.ts`
- `components/effects/manifesto-flow.tsx`
- `components/layout/navbar.tsx`
- `components/layout/preloader.tsx`
- `components/modals/about-modal.tsx`
- `components/modals/contact-modal.tsx`
- `components/modals/project-modal.tsx`
- `components/projects/architecture-marks.tsx`
- `components/projects/project-architecture.tsx`
- `components/projects/project-case-study.tsx`
- `components/projects/project-gallery.tsx`
- `components/projects/project-mobility-engines.tsx`
- `components/projects/project-mobility-journey.tsx`
- `components/projects/project-mobility.tsx`
- `components/projects/project-recruitment.tsx`
- `components/projects/project-technology.tsx`
- `components/sections/about.tsx`
- `components/sections/contact.module.css`
- `components/sections/contact.tsx`
- `components/sections/hero.tsx`
- `components/sections/not-found-content.tsx`
- `components/sections/projects.tsx`
- `components/sections/roadmap.module.css`
- `components/sections/roadmap.tsx`
- `components/sections/stack.tsx`
- `components/stack/technology-card.tsx`
- `components/stack/technology-marquee.tsx`
- `components/ui/dialog.tsx`
- `components/widgets/hanging-profile.tsx`
- `components/widgets/language-switcher.tsx`
- `contents/contact.ts`
- `contents/journey.ts`
- `contents/profile.ts`
- `dictionaries/en.json`
- `lib/i18n.ts`
- `lib/loaders.ts`
- `lib/site.ts`
- `next.config.ts`
- `package.json`
- `providers/hero-motion-provider.tsx`
- `providers/language-provider.tsx`

### Removed / replaced (3)

- `contents/tr.json`
- `dictionaries/tr.json`
- `public/ahlem/CV_Ahlem_Bouchahoua_EN.pdf`

The pre-existing untracked AGENTS.md is excluded from this task inventory and was preserved.

</details>
