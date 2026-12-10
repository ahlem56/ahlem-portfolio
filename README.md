# Ahlem Bouchahoua — AI & Software Engineer

Personal portfolio presenting engineering projects, technical skills, academic and professional milestones, certifications, and contact information. English and Turkish routes are available at `/en` and `/tr`; `/` redirects to `/en`.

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
- `contents/en.json`, `contents/tr.json`, `dictionaries/`: localized copy.
- `public/`: intentionally public assets, including the downloadable CV and sanitized demonstration screenshots. Everything here is publicly accessible after deployment.

Optional environment variable: `SITE_URL`, the confirmed HTTPS production origin with no path, query or fragment. Copy `.env.example` to `.env.local` for local configuration. On Vercel, `VERCEL_PROJECT_PRODUCTION_URL` can provide the origin automatically. No guessed domain is included. Without an origin, pages still work; absolute canonical/share-image URLs and sitemap entries are omitted. Configure the origin and rebuild once the production URL is confirmed. Do not add secrets to source or public assets.

## Vercel deployment (when approved)

Import the intended personal GitHub repository into Vercel. Choose **Next.js**, repository root, **Node 24.x**, install command `npm ci`, build command `npm run build`, and default output settings. Use the Hobby plan subject to its usage limits and eligibility. No custom rewrites or output-directory override is needed. Check `/`, `/en`, `/tr`, route refreshes, CV, project dialogs, `/robots.txt` and `/sitemap.xml` after deployment.

The current Git remote may still refer to the template repository: run `git remote -v`, then set `origin` to your own actual repository URL before pushing. This documentation does not create a repository or authorize a push/deployment.

`artifacts/`, caches, local environment files and private source folders are ignored. Files already tracked or present in Git history remain visible despite ignore rules. Keep reports and private originals outside `public/` and review staged files before publishing. Preparation scripts under `scripts/` are local tooling; some refer to original workstation asset paths and are excluded from Vercel uploads.

## Attribution

Adapted from [Kintarowwwards](https://github.com/xkintaro/kintarowwwards) by Mustafa TAŞAL (kintaro). The original MIT [LICENSE](LICENSE) and copyright notice are preserved. Public template attribution is available through `public/template-license.txt`. Locally preserved shadcn utilities retain their MIT notice in `public/shadcn-license.txt`. Other bundled toolkit assets retain their accompanying license files.
