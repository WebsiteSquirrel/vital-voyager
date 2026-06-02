# 🛡️ Vital Voyager — Content Gating Integration Guide

This guide explains how to use the **Premium Dossier Gating SDK (`gating.js`)** to restrict, gate, or dynamically display content on Webflow pages based on a traveler's authentication status and subscription tier.

The gating script is located at: `file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/public/gating.js`. It runs client-side and communicates dynamically with the Next.js API endpoints to resolve the user's active session and subscription level.

---

## 🚀 Quick Start: Installing the SDK in Webflow

To enable gating on any Webflow page (or across the entire Webflow site), inject the gating script.

1. In **Webflow**, open your **Page Settings** (or **Site Settings** for global site-wide protection).
2. Scroll down to the **Custom Code** section.
3. Paste the following script block in the **Before `</body>` tag** field:

```html
<!-- Vital Voyager Premium Gating SDK -->
<script src="https://your-app-domain.com/app/gating.js" defer></script>
```

> [!NOTE]
> Since the SDK fetches credentials from `/app/api/auth/session`, your Webflow site and Next.js portal must share the same base domain (e.g., via proxy routing or reverse-proxy setups) to prevent Cross-Origin (CORS) blocks.

---

## 🔒 1. Authentication Gating (`data-auth`)

Use this attribute to show or hide elements (such as navbar buttons, CTA sections, or links) depending on whether the visitor is logged in or logged out.

### How it works:
To prevent **layout shift (CLS)** or sudden visual jumps as the page loads, the SDK hides elements containing the `data-auth` attribute by default. Once the user's session status is verified, they are animated in with a smooth fade and slide-up transition.

> [!IMPORTANT]
> **Eliminating Flash of Unstyled Content (Flickering):**
> Because external JavaScript loads asynchronously, browsers may paint your `data-auth` elements for a fraction of a second before the script runs.
> 
> To achieve **perfectly smooth transitions and zero layout shifts**, add this CSS block to the **Head Code** of your Webflow **Site Settings** (or the Page settings where gating is used):
> ```html
> <style>
>   /* Instantly hide data-auth elements on paint before script execution */
>   [data-auth] {
>     display: none !important;
>     opacity: 0;
>   }
> 
>   /* Prevent premium content exposure by blurring gated elements immediately on load */
>   [data-tier-gate] > *:not(.dossier-lock-overlay) {
>     filter: blur(14px) !important;
>     pointer-events: none !important;
>     user-select: none !important;
>     opacity: 0.5 !important;
>     transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) !important;
>   }
>   
>   /* Prevent layout shift for hidden gating options */
>   [data-tier-gate][data-gate-action="hide"] {
>     display: none !important;
>   }
> </style>
> ```
> Once the SDK determines the traveler's status, it resolves the visibility (via the `.dossier-authorized` class) and triggers a premium CSS fade-in animation.

### Supported Attributes & Values:

| Attribute | Value | Action / Visibility |
| :--- | :--- | :--- |
| `data-auth` | `guest` | Shown **only** to logged-out users (e.g., Sign In / Register buttons) |
| `data-auth` | `authenticated` | Shown **only** to logged-in users (e.g., Dashboard / Sign Out buttons) |

### HTML / Webflow Custom Attribute Example:

```html
<!-- Visible only to visitors who are NOT logged in -->
<a href="/app/login" data-auth="guest" class="btn-primary">Sign In / Register</a>

<!-- Visible only to logged-in travelers -->
<a href="/app/dashboard" data-auth="authenticated" class="btn-primary">Go to Dashboard</a>
```

---

## 🔑 2. Tier-Based Content Gating (`data-tier-gate`)

Use this attribute to restrict premium sections, detailed medical briefings, country guides, or tools to travelers with specific active subscription tiers.

### How Tier Weights Work:
The SDK ranks plans in order of weight:
`guest` (0) → `explorer` (1) → `voyager` (2) → `elite` (3)

When you specify a tier gate, any user with that tier **or higher** will have unrestricted access.

### Attributes & Configuration:

#### 1. `data-tier-gate`
Specify the minimum subscription tier required to view the content:
* `guest`
* `explorer`
* `voyager` (Default if attribute is set but value is empty)
* `elite`

#### 2. `data-gate-action` (Optional)
Defines how unauthorized visitors are handled:
* `blur` (Default): Blurs the container's contents using a glassmorphic filter and displays a gold lock overlay with custom call-to-actions based on the user's state.
* `hide`: Instantly sets `display: none !important` to hide the element completely.

---

### 🎨 Visual & Functional Overlays (When using `blur` action)

If a user lacks the required tier, the SDK dynamically generates an elegant, golden-themed overlay. The copy is tailored to the visitor's state:

```mermaid
graph TD
    A[Visitor Access Request] --> B{Logged In?}
    B -- No (Guest) --> C[Show: 'Start Free Account' & 'Sign In' CTAs]
    B -- Yes --> D{Check User Tier}
    D -- Explorer (Needs Voyager/Elite) --> E[Show: 'Upgrade to Voyager' CTA]
    D -- Voyager (Needs Elite) --> F[Show: 'Upgrade to Elite' CTA]
    D -- Authorized / Higher Tier --> G[Access Granted: No Blur, No Overlay]
```

#### Custom Overlay Copy Matrix:

| Required Tier | User status | Overlay Title | CTA Button | Links to |
| :--- | :--- | :--- | :--- | :--- |
| Any | **Logged out (Guest)** | 🔒 MEDICAL BRIEF SECURED | *Start Free Account* & *Sign In* | `/app/signup` & `/app/login` |
| `voyager` / `elite` | **Logged-in Explorer** | 🔒 VOYAGER PORTAL LOCKED | *Upgrade to Voyager* | `/app/dashboard` |
| `elite` | **Logged-in Voyager** | 👑 ELITE HEALTH VAULT | *Upgrade to Elite* | `/app/dashboard` |

---

## 🌍 3. Destination Previews for Explorer Tier (Free)

Travelers on the **Explorer (Free)** tier are allowed up to **3 unique destination previews per calendar month**. 

### How it works:
* To count a view, the SDK looks for the `data-destination-slug` custom attribute.
* When an Explorer user visits a page with this attribute:
  * The SDK checks with the database to see if the user has already previewed this country this month.
  * If yes, the content is unlocked automatically.
  * If no, and they have viewed **fewer than 3 unique destinations**, the SDK registers the preview in the database and unlocks the page.
  * If no, and they have **already used their 3 previews**, the page remains locked and displays a customized `🔒 FREE PREVIEWS EXHAUSTED` glassmorphic overlay.
* At the beginning of each calendar month, the count resets, allowing them to choose 3 new destinations.

### How to Bind dynamic Slugs in Webflow CMS:
To track previews dynamically across all your country pages:
1. Open your Webflow **Country Template Page**.
2. Select the `<body>` element or the main wrapper element.
3. In the **Element Settings Panel (D)**, scroll to **Custom Attributes**.
4. Add:
   * **Name:** `data-destination-slug`
   * **Value:** Click the **`+` (Add Field)** button in the Webflow attribute field and select **Slug** (the dynamic URL slug of the CMS item, e.g. `france`, `japan`).

---

## 🛠️ Step-by-Step Webflow Implementation Examples

### Example A: Gating a Premium CMS Section (with Blur Overlay)
To blur a detailed country dossier container so that only **Voyager** members and higher can read it:

1. Select your content container (e.g., a Div Block wrapping the country dossier) in Webflow.
2. In the **Element Settings Panel (D)**, scroll to **Custom Attributes**.
3. Click the `+` sign to add the following:
   * **Name:** `data-tier-gate`
   * **Value:** `voyager`
4. *(Optional)* Add a second custom attribute:
   * **Name:** `data-gate-action`
   * **Value:** `blur`

---

### Example B: Hiding a Priority Consulting Feature (Completely Hidden)
To hide a "Contact Medical Director" button completely if the user is not an **Elite** member:

1. Select the button element in Webflow.
2. Under **Custom Attributes**, add:
   * **Name:** `data-tier-gate`
   * **Value:** `elite`
3. Add a second custom attribute:
   * **Name:** `data-gate-action`
   * **Value:** `hide`

---

### Example C: Destination Card Gating (on Catalog / Directory pages)
When travelers on the **Explorer (Free)** tier have used all 3 of their monthly destination previews, you can hide or overlay a lock on all other cards they haven't yet unlocked.

1. Select the card wrapper container element inside your Webflow Collection List.
2. Under **Custom Attributes**, add:
   * **Name:** `data-destination-card`
   * **Value:** Click the **`+` (Add Field)** button and select the CMS item **Slug** (e.g., `greece`, `ireland`, `germany`).
3. *(Optional)* Add a second custom attribute to specify the locked behavior:
   * **Name:** `data-card-action`
   * **Value:** `lock` (default, blurs card contents and displays a small gold lock overlay with an "Upgrade" CTA) or `hide` (instantly hides the card from the grid entirely).

---

## 🔧 Developer Customization Options

If you need to change the style or copy of the gating overlays, open the gating SDK:
[public/gating.js](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/public/gating.js)

### Change CSS Styles:
Locate the `injectStyles` function (starting around **Line 9**). Here you can customize colors, font sizes, transitions, or blur intensity:
```javascript
.dossier-gated-blurred {
  filter: blur(14px) !important; /* Change blur intensity here */
}
.dossier-lock-overlay {
  background: linear-gradient(135deg, rgba(10, 20, 38, 0.9) 0%, rgba(15, 30, 53, 0.95) 100%) !important; /* Lock panel background color */
}
```

### Customize Text & Redirect URLs:
Locate the `initializeGating` loop (around **Line 240**). You can edit the titles, taglines, and descriptions to match your brand language:
```javascript
if (!userState.authenticated) {
  titleText = '🔒 MEDICAL BRIEF SECURED';
  subtitleText = 'AUTHENTICATION MANDATORY';
  descriptionText = 'Register an account to initialize your country dossier passport...';
  primaryBtnText = 'Start Free Account';
  primaryBtnHref = '/app/signup';
}
```
