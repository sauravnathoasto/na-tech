# NA TECH UK

Standalone React.js and TypeScript landing page with Vite, Express and MariaDB (XAMPP). Run all commands from this directory. Use Node 22.17+ or Node 24 LTS. Node 22 may print an experimental SQLite warning during isolated tests.

## Run locally

Start MySQL in XAMPP. On a fresh installation, import schema.sql through phpMyAdmin and create a local na_tech_app account with SELECT, INSERT and UPDATE on the enquiries table. Copy .env.example to .env and set DB_PASSWORD to the account password. Windows may display NA-TECH as na-tech.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5174. Use separate databases for development and production.

The development preview starts even if MariaDB is unavailable. If the terminal reports a database warning, check XAMPP MySQL and the connection settings in .env. Failed submissions can be retried after MariaDB recovers. Restart the dev server if you change .env. Production requires a successful database check before startup.

## Production deployment

1. Deploy this directory as its own Node service. Leave the existing sibling client and server deployments alone. Use the domain root and forward the original Host header from your HTTPS proxy.
2. Set build and runtime variables using .env.example as a guide. Leave PUBLIC_URL blank locally. Set it to the deployment origin to generate canonical and social metadata. Rebuild after changing public settings.
3. Install dependencies with npm ci, then run npm run build. The build type-checks and pre-renders the React page into dist with search metadata. Keep server.mjs, src, package files and dependencies with dist. A static-only upload will break submissions.
4. Configure DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD for a private MariaDB instance. Run one instance. Set HOST to 0.0.0.0 for a container or 127.0.0.1 behind a same-host proxy. Configure PORT and enable TRUST_ONE_PROXY only when there is exactly one trusted proxy between the visitor and this service.
5. Start with npm start. Terminate HTTPS at the hosting platform. Limit filesystem access to the service account. Back up the database, restrict staff access and define a retention and deletion process.
6. Verify the public domain, enquiry delivery, authorised business details, applicable policy, campaign settings and consent before buying traffic. This project does not replace a live site automatically.

## FAQ assistant

Edit the questions, answers and search keywords in `src/faq.mjs`. The assistant ranks up to two entries and uses them as context for generation. It first checks for an available browser language model without requesting a download. Otherwise it posts the question to `/api/faq` in Express. Keep `faq-api.mjs` alongside `server.mjs` when deploying.

For server generation, set `FAQ_MODEL_URL` to the full chat completions endpoint, `FAQ_MODEL` to the deployed model name and `FAQ_API_KEY` if required. Use a trusted HTTPS provider or a local loopback endpoint. Restart the server after editing `.env`. The provider receives the question and matching FAQs. Keep credentials out of client variables.

Without a model or when the endpoint is unavailable, the browser shows saved answers and their source links. Unmatched questions direct visitors to the enquiry form. FAQ search does not use MariaDB.

## Enquiries

POST /api/enquiries accepts same-origin JSON. The server validates with the shared schema and checks international numbers, rejects the honeypot, rate limits requests and stores a unique submission ID before confirming. The review screen lets visitors amend answers. An identical retry receives confirmation without inserting a duplicate. A changed payload with an existing ID returns a conflict.

The private MariaDB table enquiries holds id, received (UTC), category, payload (JSON) and synced. Only authorised staff should access it. The application provides no public lead list. Use phpMyAdmin or configure a CRM. There is no email delivery service enabled. The public email link opens the visitor’s mail app.

Configure CRM_URL as a trusted HTTPS endpoint and CRM_TOKEN as a server-only bearer token. Every 30 seconds the server tries pending records in batches of 20. It sends JSON with the form fields, received and category plus an Idempotency-Key header. A 2xx response marks a record synced. The CRM should deduplicate by ID, respect the marketing flag and monitor failed deliveries. No external CRM is contacted by default.

High priority classification is off until approved. Set PRIORITY_TIMELINES to exact timeline choices separated by a vertical bar. Callbacks are classified separately. Other enquiries are standard unless their timeline matches Right now, In a week, Within a month or More than 1 month in PRIORITY_TIMELINES. Every valid enquiry is retained. GBP ranges are planning inputs. Contact time is a requested UK-local preference, with no appointment guarantee.

## Campaigns and consent

Use ?offer=new, ?offer=redesign, ?offer=ecommerce, ?offer=b2b or ?offer=maintenance. Optional utm_source, utm_medium, utm_campaign, utm_content and utm_term are read only with advertising permission. Use campaign labels without personal data.

Configure only NA TECH IDs. VITE_GA_ID loads GA4 after analytics opt-in. VITE_GTM_ID loads the advertising container after advertising opt-in. Before enabling tags, configure the container to respect consent, avoid duplicate GA4 measurement and disable automatic form field collection. Only send approved, non-personal fields. Configure Google Ads, Meta and LinkedIn tag destinations in the approved container and review the restrictive server CSP for each vendor before activation. No vendor credentials or pixels are bundled. Clearing optional permissions reloads the page. The footer can reopen preferences.

Use form_submitted for the main conversion. callback_requested and consultation_requested identify intent. Avoid counting both the main event and its subtype as separate conversions. The other events cover page views, hero and navigation clicks, services, portfolio selections, form progress and abandonment, phone and optional WhatsApp clicks.

## Content and assets

The original supplied logo is public/na-tech.png. The displayed WebP uses the same artwork. The concept layouts use Unsplash photographs of [an interior](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0) and [a product](https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b). The Keel Works concept uses an AI-generated bridge image. These are illustrative briefs. The comparison is also illustrative.

The footer uses contact details from the NathoAsto homepage and contact page. Privacy and cookie settings open locally. Free quotes were confirmed. Confirm the legal entity, applicable privacy wording, terms URL, WhatsApp number and any desired campaign-specific contact hours before adding them. Add approved client proof only with permission. Edit the testimonials in the reviews array in src/content.ts.

## Verification

```sh
npm test
npm run build
npx playwright test
```

Browser tests use installed Chrome by default. Set BROWSER_CHANNEL=msedge for Edge. Tests default to in-memory SQLite with CRM disabled. To exercise MariaDB in a transaction that rolls back on disconnect, run node --env-file=.env --test tests/enquiry.test.mjs with TEST_MARIADB=1 set in the shell. The checks cover twelve widths from 320 to 1920 px, mobile navigation, campaign headlines, the slider, portfolio preselection, editing, platform recommendations, maintenance plans, callback, validation, failed delivery and retry, and declining tracking. Server tests cover validation, international numbers, duplicate requests and throttling.

A local mobile Lighthouse run against the compressed release scored 99 performance, 100 accessibility, 100 best practices and 100 SEO. LCP was 1.8 s, CLS 0 and total blocking time 10 ms. These are lab measurements without third-party campaign tags. Field INP requires actual visits. Safari, Firefox, physical phones, embedded social browsers and live vendor delivery still need verification. The 15.5 s clip was sampled throughout. A scripted browser recording was resampled to 930 time points for a structural comparison with the cropped reference. Copy, logo, interactive content, section lengths and timing differ.
