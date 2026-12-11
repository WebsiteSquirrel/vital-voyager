# Gating Attributes

::: info
Technical reference for developers.
:::

Custom attributes you add to elements in **Webflow Designer** (Element Settings → Custom Attributes). They're read by `public/gating.js` on Webflow pages and by `ProfileBinder.tsx` inside the app.

The longer original guide is `GATING_INSTRUCTIONS.md` in the repo root.

## Installing the script

Webflow **Site Settings → Custom Code → Before `</body>`**:

```html
<script src="/app/gating.js" defer></script>
```

The Webflow site and the app must be on the **same domain** so the login cookie reaches `/app/api/auth/session`.

## Anti-flicker CSS

Webflow **Site Settings → Custom Code → Head**, so gated content never flashes before the script runs:

```html
<style>
  [data-auth] { display: none !important; opacity: 0; }

  [data-tier-gate] > *:not(.dossier-lock-overlay) {
    filter: blur(14px) !important;
    pointer-events: none !important;
    user-select: none !important;
    opacity: 0.5 !important;
    transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) !important;
  }

  [data-tier-gate][data-gate-action="hide"] { display: none !important; }
</style>
```

## Login state: `data-auth`

| Value | Shown to |
|---|---|
| `guest` | Logged-out visitors only (e.g. "Sign In") |
| `authenticated` | Logged-in members only (e.g. "Dashboard") |
| `logout` | Logged-in members only. Clicking signs out via `/app/api/auth/signout` (links get that `href` automatically). |

## Plan gating: `data-tier-gate`

| Attribute | Values | Meaning |
|---|---|---|
| `data-tier-gate` | `guest`, `explorer`, `voyager` (default if empty), `elite` | Minimum plan needed. Higher plans pass too: `guest 0 → explorer 1 → voyager 2 → elite 3`. |
| `data-gate-action` | `blur` (default), `hide` | `blur` shows a gold lock overlay with sign-up / upgrade buttons; `hide` removes the element. |

## Destination previews

| Attribute | Put it on | Purpose |
|---|---|---|
| `data-destination-slug="kenya"` | The `<body>` or **one** wrapper on a dossier template page (bind to the CMS slug) | Tells the script which destination this page is, so Explorer previews are counted |
| `data-destination-card="kenya"` | Each card on a listing page | Lets the script lock cards an Explorer can't open once they've used 3 previews |
| `data-card-action` | Same card | `lock` (default: blur + "Upgrade" button) or `hide` |

## Showing member details

| Attribute | Filled with |
|---|---|
| `data-user-name` or `data-user-field="name"` / `"fullName"` | Full name |
| `data-user-email` or `data-user-field="email"` | Email |
| `data-user-tier` or `data-user-field="tier"` | Plan in capitals (`EXPLORER`, `VOYAGER`, `ELITE`) |
| `data-user-phone` or `data-user-field="phone"` | Phone |
| `data-user-avatar` or `data-user-field="avatar"` / `"image"` / `"avatarUrl"` | On an `<img>`, sets `src`; otherwise sets the background image |

Example:

```html
<h2>Welcome back, <span data-user-name>Traveler</span>!</h2>
```

## Browser storage used

| Key | Purpose |
|---|---|
| `vv_profile_cache` | Cached session answer for instant paint. Cleared on logout and on `/login`, `/signup`. |
| `vv_reset_active`, `vv_reset_unloaded` | Signs the visitor out if they leave the password-reset page without finishing. |
