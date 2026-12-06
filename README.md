# My CFO connector

A **read-only** bank connector for Claude. It uses Plaid to read balances, transactions, credit card details and subscriptions. It has **no way to move money**.

Do these steps on a **computer**. You need [Node.js](https://nodejs.org) (the LTS version) installed.

---

## 1. Create a Plaid account

1. Sign up at **dashboard.plaid.com** (developer account, Trial plan).
2. Open **Developers → Keys**.
3. Keep that page open. You'll need the **client_id** and the **Production secret** in step 4.

Never paste these keys into a chat, including with Claude.

## 2. Create a Cloudflare account

Sign up free at **dash.cloudflare.com**.

## 3. Get the project ready

Unzip this folder, open a terminal in it, and run:

```
npm install
npx wrangler login
```

A browser opens. Approve the login.

Then create the two storage spaces:

```
npx wrangler kv namespace create OAUTH_KV
npx wrangler kv namespace create PLAID_KV
```

Each prints an **id**. Open `wrangler.jsonc` and paste them in place of `REPLACE_WITH_OAUTH_KV_ID` and `REPLACE_WITH_PLAID_KV_ID`.

## 4. Add your secrets

Run each line. Each one asks you to type or paste a value. It's stored encrypted in Cloudflare.

```
npx wrangler secret put PLAID_CLIENT_ID
npx wrangler secret put PLAID_SECRET
npx wrangler secret put OWNER_PASSWORD
npx wrangler secret put TOKEN_KEY
```

- **PLAID_CLIENT_ID / PLAID_SECRET:** from step 1 (use the Production secret).
- **OWNER_PASSWORD:** a new password, **at least 12 characters**. You type it when linking banks and when connecting Claude. Don't reuse a password from anywhere else.
- **TOKEN_KEY:** a random key that encrypts your bank access. Make one with this command and paste the result:
  ```
  node -e "console.log(crypto.randomUUID()+crypto.randomUUID())"
  ```

## 5. Deploy

```
npx wrangler deploy
```

It prints your address, like `https://my-cfo-connector.YOURNAME.workers.dev`.

Open `wrangler.jsonc`, put that address in `MCP_RESOURCE` with `/mcp` on the end, then deploy again:

```
npx wrangler deploy
```

## 6. Link your banks

1. Open `https://my-cfo-connector.YOURNAME.workers.dev/link`.
2. Enter your owner password.
3. Tap **Link a bank** and sign in through Plaid's own screen. Repeat for Chase and Citi.

## 7. Add it to Claude

In Claude's settings, add a **custom connector** with the URL:

```
https://my-cfo-connector.YOURNAME.workers.dev/mcp
```

Claude opens a sign-in page. Enter your owner password and tap **Allow**.

Then tell Claude: **"My bank connector is live."**

---

## What Claude can do with it

| Tool | What it reads |
|---|---|
| `list_accounts` | Balances and credit limits |
| `get_transactions` | Transactions between two dates |
| `spending_summary` | Spending by category and by day |
| `get_credit_cards` | Statement balance, minimum, due date, APRs |
| `list_recurring_charges` | Subscriptions and repeat charges |

## Safety

- Read-only: the code only calls Plaid endpoints that read data.
- Bank access tokens are encrypted with your TOKEN_KEY before they're stored.
- Claude, and anything else, must sign in with your owner password before it can read anything.
- 10 wrong passwords locks sign-in for an hour.
- To cut off access: unlink banks at `/link`, or delete the worker in the Cloudflare dashboard.
