# Content Gating & Previews

Decides who can read the destination guides on the Webflow site.

## Who sees what

| Visitor | Sees |
|---|---|
| Not logged in | Blurred guide with "Start free account" and "Sign in" buttons |
| Explorer (free) | **3 different guides per month.** Re-opening one already viewed doesn't count. |
| Voyager / Elite | Everything |

- The count resets on the **1st of each month** (UTC).
- After 3, the guide stays locked with an "Upgrade" button, and other guide cards on listing pages are locked too.
- Admins can give an Explorer 3 fresh previews from the [Admin Panel](./admin).

::: warning Good to know
The guide text is published by Webflow and is in the page source. The lock blurs or hides it, but a technical visitor could still read it.
:::

## How it works

1. `gating.js` on the Webflow page asks the app who's visiting.
2. For an Explorer on a guide page, it asks the app whether this guide is allowed.
3. The app checks this month's count in the database and answers.
4. The script blurs, hides or unlocks the content.

::: details For developers
- Script: `public/gating.js`. Endpoints: `GET /app/api/auth/session`, `POST /app/api/destinations/preview` with `{ "slug": "…" }`.
- Preview API responses: `allowed: true/false`, with `reason: "guest" | "limit_reached" | "error"`. Database errors lock the guide (fail closed).
- Limit `3` is hard-coded in `src/app/api/destinations/preview/route.ts`.
- Views are stored in `destination_previews`; rows from previous months are deleted automatically.
- Plan ranking: guest 0 → explorer 1 → voyager 2 → elite 3. A `voyager` gate opens for Voyager and Elite.
- Inside the app, `src/app/components/ProfileBinder.tsx` does the same show/hide and name/avatar filling.
- Attribute list: [Gating Attributes](/reference/gating-attributes).
:::
