# Pixel Posterz

Pixel Posterz runs on Node.js 24 with SQLite and a JavaScript storefront. Application code is in `server.mjs` and `public/`. The database schema lives in `migrations/001.sql`.

## Run the development storefront

```sh
npm start
```

Open http://localhost:3000. The landing page shows the animated logo once per browser session. The account page also has a replay button. The development database contains four sample listings and a `WALL10` coupon. Choose sample details when signing in, and select cash on delivery to exercise checkout.

Start with `DEMO_ADMIN=1 npm start` to expose the demo admin sign-in at `/admin`. This mode is for private development previews. A customer account receives a forbidden response from admin APIs.

## Configure a live store

1. Copy `.env.example` to `.env`. Keep `NODE_ENV=production`. Set a strong unique `ADMIN_PASSWORD` of at least 14 characters. An optional separate `STAFF_PASSWORD` allows staff to manage the day-to-day shop while owner settings stay restricted.
2. Create a Firebase web app, enable Phone authentication, authorize your production hostname and add the web configuration to the environment. Firebase sends OTP messages and handles reCAPTCHA. The backend validates the Firebase token and verified Indian number before issuing the storefront session.
3. Add Razorpay keys and a webhook secret. Register the HTTPS endpoint `/api/payments/webhook` for `payment.captured`. Enable automatic payment capture. Verify test-mode checkout, payment failure, retry and webhook delivery before switching keys.
4. Deploy a single Node process behind HTTPS. Mount `DATA_DIR` on a persistent volume with restricted access, and back up the SQLite database and media together. Set `PUBLIC_HOST` to the external host if the proxy rewrites the incoming host. This architecture uses persistent disk and is unsuitable for a stateless/serverless deployment.
5. Set the business details, fulfillment policies, shipping charges and tax in Admin → Settings. Upload customer-safe preview images and publish the catalogue. The live database starts with categories and no demo posters, demo sign-in or demo coupon.

## Functional checks

With Playwright and Chromium installed, run the development server with `DEMO_ADMIN=1` on a fresh temporary data directory and run `python work/smoke.py`. Set `TEST_URL` if the server uses another URL. The smoke test covers entry effects, mobile layout, search, variant pricing, cart persistence, demo sign-in, checkout, invoice, admin authorization, status updates and support messages.

In a live-provider test environment also validate real SMS delivery, rejected and expired OTPs, Razorpay capture and webhooks, and business delivery and tax settings.

## Current scope

The preview includes real persisted development orders, admin uploads and publication, coupon and category management, role checks, support tickets with live updates, and in-app order notifications. Production OTP and payments require provider configuration and live-provider verification.

SQLite and local preview storage replace the suggested Supabase stack. Keep high-resolution printing files in your own private storage and upload only customer-safe previews, since the preview media endpoint serves uploaded images. PIN-based delivery dates are estimates. Tamil covers core storefront labels. Policy pages have editable starter copy.

Still pending from the broader commerce brief are cloud/private printing-file uploads, carrier serviceability and SMS/email order notifications, automated refunds and return tracking, full Tamil localization, granular staff accounts and MFA, and advanced chat features such as attachments, presence and unread counts. Invoice downloads are text summaries.
