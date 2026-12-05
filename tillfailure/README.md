# TillfAIlure

**Train safe. Train smart.** TillfAIlure suggests. A human decides.

Website for TillfAIlure, a simulated fitness-tech startup created by Team 6 for the E3 course at FIME, UANL (2026). It includes a procedural 3D Smart Suit, a simulated store, Coach Academy enrollment, the ethics and investor pages, the legal documents and an account area with a Consent Center.

> TillfAIlure is a simulated startup created for the E3 course at FIME, UANL. Products, prices, orders and figures are for demonstration only. No real charges are made and no product is shipped.

## Requirements

- Node.js 20 or newer (tested with Node 24)
- MySQL 8 running locally
- A browser with WebGL for the 3D suit

## Windows: quick start

Double-click these files in the project folder:

| File | What it does |
|---|---|
| `instalar.bat` | Run once. Installs dependencies, creates `.env` (asks for your MySQL password), creates the database if it does not exist and creates the test accounts. Safe to run again: it never deletes data. |
| `iniciar.bat` | Starts the app in a window called "TillfAIlure servidor" and opens http://localhost:5173 in your browser. |
| `detener.bat` | Stops the app (closes the server window and frees ports 5173 and 4000). |

Requirements: Node.js 18+ and MySQL 8 running as a Windows service. The manual steps below do the same thing on any system.

## Setup

### 1. Create the database

From the `tillfailure/` folder:

```bash
mysql -u root -p < server/db/schema.sql
```

This creates the `tillfailure` database, all tables, the 6 products, the 5 Academy programs and the demo user. Run it once. To start over, run `DROP DATABASE tillfailure;` in MySQL first, then run the file again.

On Windows, if `mysql` is not on your PATH, use the full path, for example:

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -e "source server/db/schema.sql"
```

### 2. Configure `.env`

A `.env` file is already in the project root, copied from `.env.example` with a random `JWT_SECRET`. Open it and set your MySQL password:

```
DB_PASSWORD=your_mysql_password
```

If you start from scratch, copy `.env.example` to `.env` and replace `JWT_SECRET` with a long random string. The server reads `.env` from the project root (it also accepts `server/.env`).

### 3. Install and run

```bash
npm install
npm run dev
```

`npm run dev` starts the API on http://localhost:4000 and the website on **http://localhost:5173**. The website proxies `/api` to the API, so the login cookie stays on the same origin.

When the API starts it prints `MySQL connected to "tillfailure" (6 products).` If it prints `MySQL not ready (...)`, check the database step and `DB_*` in `.env`.

## Test users

The demo user comes with `schema.sql`. Create the other test accounts once with:

```bash
npm run seed
```

| Email | Password | Role |
|---|---|---|
| demo@tillfailure.example | Demo2026! | user |
| ana.garza@tillfailure.example | Test2026! | user (suit data consent on) |
| carlos.trevino@tillfailure.example | Test2026! | trainer |
| mariana.lopez@tillfailure.example | Test2026! | user (all consents off) |
| admin@tillfailure.example | Test2026! | admin |

Running the seed again resets these accounts' passwords, roles and consents. It never deletes anything.

Autofill buttons for demos:

- **Log in**: a "Test accounts" box fills the email and password of any account above.
- **Create account**: "Autofill test data" fills a random adult with a unique email, so you can register as often as you like.
- **Checkout**: "Autofill test address" fills a Monterrey shipping address.

You can also register a new account by hand (18+ only, both legal checkboxes required).

## What to try

1. Register, refresh the page (you stay logged in), log out, log in again.
2. Shop: add a Smart Suit Kit (pick a size) and Coach Plus, then check out with any of the three payment choices. The confirmation page shows an order number like `TF-2026-000001`.
3. Account: see the order, toggle the four consents, export your data (JSON download), delete your account.
4. Academy: enroll in a program (login required). It appears in your account.
5. `/suit`: the suit on its own. Switch between Good rep, Risky rep and X-ray. Deep links work: `/suit?mode=risky`, `/suit?mode=xray`. The home page and How it works show the athlete squatting in the suit.
6. Report a problem: the floating button on every page.

To see what was saved in MySQL:

```sql
USE tillfailure;
SELECT order_number, total_mxn, status FROM orders;
SELECT * FROM order_items;
SELECT * FROM consents;
SELECT * FROM enrollments;
SELECT * FROM problem_reports;
```

## Project structure

```
tillfailure/
  client/                 React 18 + Vite + TypeScript + Tailwind
    public/               favicon, images/ (product and program photos), models/athlete.glb (put journey-map.png here)
    src/
      content/            texts (site.ts, legal.ts), photo list (photos.ts), test accounts (testUsers.ts)
      components/suit/    Athlete.tsx (person squatting), SuitGarment.tsx (suit only), suitFx.tsx (pods,
                          vibration, X-ray, telemetry), canvas, HUD, mode switcher
      components/ui/      reveal, counters, magnetic buttons, tilt cards, marquee, modal...
      components/layout/  navbar, footer, report-a-problem, page transitions, auth guard
      pages/              one file per route
      store/              Zustand: auth, cart (localStorage), UI
  server/                 Express API
    db/schema.sql         schema + seed
    scripts/              hash-password.js, seed-test-users.js
    src/routes/           auth, products, orders, academy, consents, account, reports
  .env.example
```

## API

| Method | Route | Auth |
|---|---|---|
| POST | /api/auth/register, /api/auth/login, /api/auth/logout | |
| GET | /api/auth/me | (returns `{ user: null }` when logged out) |
| GET | /api/products, /api/products/:slug | |
| POST | /api/orders | yes |
| GET | /api/orders/mine, /api/orders/:orderNumber (owner only) | yes |
| GET | /api/academy/programs | |
| POST | /api/academy/enroll | yes |
| GET | /api/academy/mine | yes |
| GET, PUT | /api/consents | yes |
| GET | /api/account/export | yes |
| DELETE | /api/account (body `{ "confirm": "DELETE" }`) | yes |
| POST | /api/reports | optional |

## Security notes

- Passwords are hashed with bcrypt (cost 12). The session is a JWT in an httpOnly, `sameSite=lax` cookie that lasts 7 days (`secure` when `NODE_ENV=production`).
- Login and register are rate limited to 10 requests per 15 minutes per IP. Wrong email or password returns one generic message, and an unknown email takes as long to check as a known one.
- The server never logs passwords, tokens, cookies or request bodies. Errors are logged as method, path and error code only.
- Order prices are always read from MySQL on the server. The client total is only a preview.
- Checkout has no card, CVV or bank password fields.
- `helmet`, a strict CORS origin (`CLIENT_URL`), a 50 KB JSON limit and zod validation on every input.

## Decisions not specified in the brief

- **Shipping**: free when the subtotal is $3,000 MXN or more, otherwise $149 MXN. Standard and express use the same rule. Pickup at a partner gym is always free. Delivery times shown (3 to 5 and 1 to 2 business days) are illustrative.
- **Sizes**: Smart Suit Kit has XS, S, M, L, XL, 2XL, 3XL, 4XL and Adaptive Fit. Sensor Bands Lite has "One size". Other products have no size. Quantity is 1 to 10 per line.
- **Seed texts**: the product seed in `schema.sql` uses the section 6 wording (for example Coach Plus keeps `"Why am I seeing this?"` and "Nuevo León" keeps its accent). The content pack's SQL had shorter wording. Academy programs come from the database; the page also shows the longer section 7 wording from `client/src/content/site.ts`.
- **Account deletion**: problem reports are deleted together with the account (the schema would otherwise keep them with `user_id = NULL`).
- **Session check**: protected API routes also confirm the user still exists, so a deleted account's cookie stops working at once.
- **Risky rep pods**: the suit has no knee pods, so the left and right quad pods (closest to the knee) and the lower back pod turn red and vibrate.
- **Bloom**: instead of `@react-three/postprocessing`, pods glow with emissive materials plus an additive glow sprite (the spec allows this). It keeps the bundle smaller and runs on low-power phones.
- **Home auto-rotate** turns the model itself instead of using OrbitControls, so a finger on the hero still scrolls the page on phones. `/suit` uses OrbitControls (zoom off on mobile).
- **Investor charts**: the use-of-funds donut uses a colorblind-checked palette (orange, blue, green, violet) instead of the brand's two oranges, which would be too hard to tell apart. Both charts have a "View as table" option.
- **Icons**: `lucide-react` was added for icons. There are no AI-generated images.
- **Photos**: shop and Academy photos are real stock photos from [StockSnap.io](https://stocksnap.io), licensed CC0 (public domain, no attribution required), downloaded through the [Openverse](https://openverse.org) API. The source page of each one is listed in `client/src/content/photos.ts`. The "On a real body" section of /suit uses two more CC0 photos by Direct Media ([front](https://stocksnap.io/photo/stretching-exercises-BIOFWEIURU), [back](https://stocksnap.io/photo/men-fitness-DHFRHWFYAH)); the orange pod markers are drawn on top in HTML to show where the sensors go.
- **3D athlete**: the home page and How it works use the rigged "X Bot" character from Mixamo, as shipped in the three.js examples (`client/public/models/athlete.glb`), recolored as a person in the suit. The squat is posed in code with two-bone IK (feet planted, hands on the bar), so no animation file is needed. `/suit` shows the suit alone, built in code from lathe profiles.
- **Real data**: the numbers on the home page, the problem cards and the investor "Market context" are published figures with a source link (INEGI MOPRADEF 2024, INEGI DENUE, WHO, Kerr et al. 2010, Global Market Insights). Only our own traction, revenue, funding and impact goals are simulated, and the pages say so.
- **Page transitions**: pages fade in with a CSS animation and there is no exit animation. The earlier framer-motion version could leave a page invisible after a fast click.
- **Dev-only screenshot helpers**: in `npm run dev`, `?pose=0.9` freezes the squat depth and `?rot=90` turns the athlete. They do nothing in a production build.
- **3D performance**: the 3D code loads only on pages that need it. Phones and devices with 4 or fewer CPU cores get DPR 1, no reflections and no contact shadows. With `prefers-reduced-motion`, the 3D loop starts paused (a Play button resumes it) and page motion is reduced.
- **Journey map**: `journey-map.png` was not included with this build. Copy it to `client/public/journey-map.png` and it shows on `/how-it-works`. Until then the dev server shows a placeholder note there, and a production build hides the section.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | API + website with reload |
| `npm run build` | Typecheck and build the website into `client/dist` |
| `npm run start` | API only |
| `npm run setup` | Create `.env` and the database if missing (used by instalar.bat) |
| `npm run seed` | Create or reset the test accounts |
| `npm run hash -w server -- "Password1"` | Print a bcrypt hash for seeding users |
