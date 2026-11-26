# Furniture Vibe — Verification & Testing Report

## 1. Automated Build, Typecheck & Security Rules Checks
- **TypeScript Typecheck (`npm run lint` / `tsc --noEmit`)**: Passed (0 errors).
- **Production Bundle (`npm run build` / `vite build`)**: Passed.
- **Firestore Security Rules ESLint (`npx eslint firestore.rules`)**: Passed (0 errors/warnings).
- **Firestore Security Rules Deployment (`DeployRules`)**: Deployed to `ai-studio-f8de2cf9-a7ea-4e26-88a2-c81ce763a3c8`.

## 2. Live Express + Vite Server Verification (`http://127.0.0.1:3000`)
- **21 Public English & Hindi Routes (`/`, `/about`, `/services`, all 7 `/services/*`, `/gallery`, `/projects`, `/projects/:slug`, `/pricing`, `/quote`, `/contact`, `/faq`, `/privacy-policy`, `/terms-and-conditions`, `/hi`, `/hi/services/modular-kitchen`)**:
  - Verified HTTP `200 OK`
  - Verified unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, `hreflang` alternates (`en-IN`, `hi-IN`, `x-default`), JSON-LD `<script type="application/ld+json">`, and absence of `noindex`.
- **301 Redirects**: Verified `/home` -> `/` returns HTTP `301`.
- **404 Handling**: Verified unknown paths return HTTP `404` and render `NotFoundPage`.
- **Admin Privacy**: Verified `/admin/login` emits `noindex, nofollow`.
- **`/sitemap.xml`**: Verified valid XML with 42 bilingual `<url>` entries and zero `/admin` routes.
- **`/robots.txt`**: Verified `Allow: /`, `Disallow: /admin`, `Disallow: /api/`, CSS/JS/images unblocked, and dynamic `Sitemap:` URL.
- **Enquiry Validation & Spam Protection (`/api/enquiries/preflight`)**:
  - Valid Indian 10-digit mobile + fields -> `200 OK`.
  - Honeypot bot submission -> `400 Bad Request` rejected.
  - Invalid phone number (`12345`) -> `400 Bad Request` rejected.
- **Image Upload Security (`/api/upload`)**:
  - Forged MIME / invalid magic bytes -> `400 Bad Request` rejected.
  - Valid PNG upload -> `200 OK`, served via `/uploads/*` with `X-Content-Type-Options: nosniff`.
- **Admin API Authorization**:
  - Unauthenticated `/api/seo/diagnostics` and `/api/gsc/performance` -> `401 Unauthorized` rejected.

## 3. Manual / External-Credential Items Requiring Live Browser Interaction
- **Google Sign-In Admin Flow (`/admin/login`)**: Requires interactive Google OAuth popup sign-in with `mohdadeeb00000@gmail.com` in the browser to exercise live Firestore Admin CRUD (`services`, `pricing`, `enquiries`, `customers`, `quotations`, `reviews`, `settings`) and jsPDF download.
- **Google Search Console API (`/api/gsc/performance`)**: Returns explicit unconfigured setup instructions until `GSC_SERVICE_ACCOUNT_JSON` and `GSC_SITE_URL` are supplied in environment secrets.
