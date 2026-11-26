# Furniture Vibe — Free-First Deployment & Operations Guide

## 1. Architecture Summary
- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 (built via Vite)
- **Backend**: Node.js + Express (`server.ts`) serving SSR/prerendered SEO metadata, `sitemap.xml`, `robots.txt`, 301 redirects, true 404 responses, Search Console verification/API proxy, rate-limited enquiry validation, and magic-byte verified image uploads.
- **Database & Auth**: Firebase Firestore (Enterprise / Spark Free Tier) & Firebase Authentication (Google Sign-In).

---

## 2. Environment Variables
Configure the following variables in your hosting environment (never commit real secrets to Git):
- `NODE_ENV=production`
- `PORT=3000` (or hosting provider port)
- `APP_URL=https://your-production-domain.com` (canonical URL for `sitemap.xml`, `robots.txt`, and `hreflang`)
- `GSC_SERVICE_ACCOUNT_JSON` *(Optional)* — Minified JSON credentials for a GCP Service Account with Search Console read access.
- `GSC_SITE_URL` *(Optional)* — Exact property URL in Search Console (e.g., `https://your-production-domain.com/`).
- `GOOGLE_SITE_VERIFICATION_META` *(Optional)* — Meta tag verification code.
- `GOOGLE_SITE_VERIFICATION_FILE` *(Optional)* — HTML filename verification token (e.g., `google1234abcd.html`).

---

## 3. Database & Single-Admin Setup
1. Provision Firebase Firestore and Firebase Auth (Google Provider enabled).
2. Deploy `firestore.rules` to your Firebase project (`firebase deploy --only firestore:rules` or via AI Studio DeployRules).
3. Sign in at `/admin/login` using the designated administrator Google account (`mohdadeeb00000@gmail.com`).
4. On first login, `/admins/{uid}` is bootstrapped automatically and you can click **Sync Catalog to Database** in **Dashboard Overview** to populate the editable services, pricing rates, gallery, and concept projects into Firestore.
5. Public admin registration is disabled at both the UI and Firestore Security Rules layers.

---

## 4. Free-First Hosting Options & Usage Limits
> **Important Notice**: Free-tier services have strict monthly/daily usage quotas—none offer unlimited free resources. Review quotas before scaling traffic.

- **Database & Auth (Firebase Spark Free Tier)**:
  - Firestore offers daily free read/write/delete quotas (Enterprise edition free daily read/write units) and 1 GB storage.
  - Firebase Auth Google Sign-In includes generous free monthly active users.
  - Exceeding daily read/write quotas triggers `"Quota exceeded."` until the next daily reset or until upgraded to Blaze pay-as-you-go.
- **Node.js / Express Hosting (Free-Tier Compatible)**:
  - **Render (Free Web Service)** or **Railway Trial / Koyeb Free Tier**:
    - Build Command: `npm install && npm run build`
    - Start Command: `npm run start`
    - Note: Free-tier Node web services typically sleep after inactivity (cold start ~15–30s) and have limited monthly compute hours and ephemeral local disk (`/uploads` files reset on redeploy unless backed by external object storage).
  - **Google Cloud Run** (Pay-as-you-go with monthly free allowance of 2M requests / 180k vCPU-seconds; requires billing account enabled on GCP).
- **HTTPS & Custom Domain**:
  - Enable automatic TLS/SSL certificates in your host's Custom Domain settings, point your `A`/`CNAME` DNS records, and update `APP_URL` plus **Admin > SEO & Diagnostics > Canonical Production URL** to `https://yourdomain.com`.

---

## 5. Google Search Console Verification & Sitemap Submission
1. Open Google Search Console and choose **URL Prefix** or **Domain**.
2. Use **any** of the 3 supported verification methods in **Admin > SEO & Diagnostics**:
   - **HTML Meta Tag**: Paste the verification token into `HTML Meta Verification Content` and save.
   - **HTML File**: Enter the exact `googleXXXX.html` filename into `HTML Verification Filename` and save; `/googleXXXX.html` will serve the exact verification string.
   - **DNS TXT**: Add the `google-site-verification=...` TXT record at your domain registrar.
3. Submit `https://yourdomain.com/sitemap.xml` inside Search Console > **Sitemaps**.

---

## 6. Backup & Data Export
- Use **Admin > Backup & Export** regularly to download complete JSON database backups and CSV spreadsheets of enquiries and customers.
- Note: On ephemeral free container hosts, download backups before redeploying and consider enabling Firebase Storage or Cloud Storage for persistent user uploads at higher traffic volumes.
