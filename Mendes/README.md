# CuraPay × Adyen — Basic Starter (React + Node.js)

This is a minimal, **working** starter that demonstrates:

1) Redirect **BNPL** checkout (via Adyen Checkout Sessions + Web Drop-in) and capturing approval/decline via **webhooks**.  
2) Querying **transactions** and **balance accounts** via Balance Platform & Transfers API.  
3) Creating **virtual cards**, managing **PIN**, and adding a simple **daily spend limit** rule.  
4) Viewing platform **transactions** (payments, payouts, card spend) in one feed.

> ⚠️ You must have the relevant features enabled in your Adyen test account: **Checkout**, **Platforms / Balance Platform**, **Issuing (cards)**, and configured **BNPL** methods as applicable.

---

## Quick Start

```bash
# 1) Server
cd server
npm i
cp .env.sample .env
# fill in your keys
npm run dev

# 2) Client (in a second terminal)
cd ../client
npm i
npm run dev

# Open http://localhost:5173
```

### .env (server)
Edit `server/.env` (created from `.env.sample`) with your values:
- `ADYEN_API_KEY` (Checkout/General API Key from your Adyen Customer Area)
- `ADYEN_CLIENT_KEY` (for Adyen Web on the client)
- `ADYEN_MERCHANT_ACCOUNT`
- `ADYEN_ENV` = `TEST` or `LIVE`
- `ADYEN_BALANCE_PLATFORM` (Balance Platform ID for issuing)
- `ADYEN_HMAC_KEY` (if you enable HMAC verification for webhooks)
- `PORT` (optional; defaults to 8080)

> Also configure a webhook endpoint in Adyen (e.g., `https://<ngrok-domain>/api/webhooks/adyen`) and select the event codes you want (at minimum: `AUTHORISATION`, `CAPTURE`, `REFUND`).

---

## Screens in the client

- **/checkout** — Launches Adyen Web Drop-in with a Session; handles redirects (e.g., BNPL), final outcome comes via webhook.
- **/cards** — Create a **virtual card**, optionally apply a **daily spend limit** (transaction rule), and notes for **PIN change/reveal**.
- **/transactions** — Lists **platform transactions** through Transfers API (you can filter by Balance Account ID).

---

## API Routes (server)

- `POST /api/checkout/sessions` — Creates a **Checkout Session**.
- `POST /api/webhooks/adyen` — Receives **webhooks**; caches results in-memory (for demo).
- `GET /api/payments/:pspRef` — Returns cached payment outcome (from webhook store) for a given `pspReference`.
- `GET /api/transfers` — Lists **platform transactions** (payments, payouts, card spend).
- `GET /api/balance-accounts/:id` — Fetches **balance account** details.
- `POST /api/cards` — Creates a **virtual (issuer) card** (payment instrument).
- `POST /api/cards/:id/pin` — Changes or reveals **PIN** (requires client-side key exchange per docs).
- `POST /api/cards/:id/rule` — Applies a simple **daily spend limit** transaction rule on a card.

---

## Handy Documentation Links (Adyen)

- **CuraPay site (context):** https://curapayglobal.com

### Checkout & BNPL
- Checkout overview: https://docs.adyen.com/online-payments/
- Sessions (Drop-in / Components): https://docs.adyen.com/online-payments/session-based-payments/
- Redirects & Result handling: https://docs.adyen.com/online-payments/payment-result-codes/
- Webhooks (Standard notifications): https://docs.adyen.com/online-payments/webhooks/
- Adyen Node API Library: https://github.com/Adyen/adyen-node-api-library

### Platforms / Balance Platform / Transfers
- Balance Platform overview: https://docs.adyen.com/marketplaces-and-platforms/
- Balance Accounts: https://docs.adyen.com/marketplaces-and-platforms/balance-platform/balance-accounts/
- Transfers API — Transactions list: https://docs.adyen.com/marketplaces-and-platforms/transactions/

### Issuing (Virtual Cards)
- Issuing overview: https://docs.adyen.com/issuing/
- Create payment instruments (cards): https://docs.adyen.com/issuing/payment-instruments/
- Manage card data & PIN: https://docs.adyen.com/issuing/manage-card-data/
- PIN change/reveal (API refs): https://docs.adyen.com/issuing/manage-card-data/pin-management/
- Transaction Rules (limits): https://docs.adyen.com/issuing/transaction-rules/

### Payouts & Reports (optional)
- Payout reports: https://docs.adyen.com/reporting/settlement-detail-report/

---

## Notes

- This demo uses **in-memory** stores. In production, persist data (e.g., Postgres/Redis) and implement HMAC verification for webhooks.
- For **PIN** operations, follow Adyen’s **key exchange** and **encryption** flows (client-side) before calling the server route.
- BNPL availability depends on your merchant setup and region; your **payment methods** will appear in Drop-in based on your Adyen configuration.
