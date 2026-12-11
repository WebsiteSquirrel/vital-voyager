# Introduction

## What the app does

Vital Voyager is a **membership site for travel-health guides**.

- The marketing site and destination guides are built in **Webflow**.
- This app adds the **members' area** at `/app`: sign up, log in, pay, and manage the account.

Members can:

- Sign up, verify their email and log in
- Pay for a plan by card (Stripe)
- Upgrade, downgrade or cancel
- Edit their profile, email and password

Staff get an **admin panel** at `/app/admin` to see members and collected email leads.

## Plans

| Plan | Price | Access |
|---|---|---|
| Explorer | Free | 3 destination guides per month |
| Voyager | $9.99 / month | Unlimited guides |
| Elite | $99 / year | Unlimited guides, plus anything marked Elite-only on the Webflow site |

## How the pieces connect

```mermaid
flowchart LR
  V["Visitor"] --> WF["Webflow site"]
  V --> APP["Members app (/app)"]
  WF -->|checks login & plan| APP
  APP --> SB[("Supabase<br/>members & data")]
  APP --> ST["Stripe<br/>payments"]
  ST -->|payment updates| APP
```

## Where to go next

- **Working with the live app:** [Quick Start](/setup/quick-start)
- **Answering client questions:** [Client Q&A](/client-qa)
- **New developer:** [Project Structure](./project-structure), then [Local Development](/setup/local-development)

## Editing these docs

- Every page is a Markdown file in the `docs/` folder.
- Run the site locally: `cd docs`, `npm install`, `npm run dev`, then open `http://localhost:5173`.
- To add a page, create a `.md` file and add it to the menu in `docs/.vitepress/config.mjs`.

::: details More editing tips
- "Edit this page on GitHub" links work once `docs/` is pushed to `main`.
- Callout boxes: `::: tip`, `::: warning`, `::: danger`, `::: details`.
- Diagrams use [Mermaid](https://mermaid.js.org/) code blocks.
- The docs have their own `package.json` and are not part of the app's Webflow Cloud build.
:::
