# 🛡️ Vital Voyager — Content Gating Integration Guide

This guide explains how to use the **Premium Dossier Gating SDK (`gating.js`)** to restrict, gate, or dynamically display content on Webflow pages based on a traveler's authentication status and subscription tier.

The gating script is located at: [public/gating.js](file:///Users/toqeer/Downloads/vital-voyager/public/gating.js). It runs client-side on your Webflow marketing pages and communicates dynamically with the Next.js API endpoints to check the user's active session and subscription level.

---

## 🚀 Quick Start: Installing the SDK in Webflow

To enable gating on any Webflow page (or across the entire Webflow site), inject the gating script:

1. In **Webflow**, open your **Page Settings** (or **Site Settings** for global site-wide protection).
2. Scroll down to the **Custom Code** section.
3. Paste the following script block in the **Before `</body>` tag** field:

```html
<!-- Vital Voyager Premium Gating SDK -->
<script src="/app/gating.js" defer></script>
```

> [!NOTE]
> Since the SDK fetches credentials from the relative route `/app/api/auth/session`, your Webflow site and Next.js portal must share the same base domain (e.g., via proxy routing or reverse-proxy setups) to prevent Cross-Origin Resource Sharing (CORS) blocks.

---

## ⚡ CLS Mitigation: Preventing Flash of Unstyled Content (Flicker)

Because external JavaScript loads asynchronously, browsers may paint your gated elements for a fraction of a second before the script executes and locks them.

To achieve **perfectly smooth transitions, prevent layout shifts (CLS), and eliminate unstyled content leaks**, add this CSS block to the **Head Code** of your Webflow **Site Settings** (or the Page settings where gating is used):

```html
<style>
  /* Instantly hide data-auth elements on paint before script execution */
  [data-auth] {
    display: none !important;
    opacity: 0;
  }

  /* Prevent premium content exposure by blurring gated elements immediately on load */
  [data-tier-gate] > *:not(.dossier-lock-overlay) {
    filter: blur(14px) !important;
    pointer-events: none !important;
    user-select: none !important;
    opacity: 0.5 !important;
    transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) !important;
  }
  
  /* Prevent layout shift for hidden gating options */
  [data-tier-gate][data-gate-action="hide"] {
    display: none !important;
  }
</style>
```
Once the SDK determines the traveler's status, it removes these styles (or applies the `.dossier-authorized` class) and triggers a premium CSS fade-in animation.

---

## 🔒 1. Authentication Gating (`data-auth`)

Use this attribute to show or hide elements (such as navbar buttons, CTA sections, or links) depending on whether the visitor is logged in or logged out.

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

Use this attribute to restrict premium sections, detailed medical briefings, country guides, or priority tools to travelers with specific active subscription tiers.

### Tier Weights Hierarchy:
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

| Required Tier | User Status | Overlay Title | CTA Button | Links to |
| :--- | :--- | :--- | :--- | :--- |
| Any | **Logged out (Guest)** | 🔒 MEDICAL BRIEF SECURED | *Start Free Account* & *Sign In* | `/app/signup` & `/app/login` |
| `voyager` / `elite` | **Logged-in Explorer** | 🔒 VOYAGER PORTAL LOCKED | *Upgrade to Voyager* | `/app/dashboard` |
| `elite` | **Logged-in Voyager** | 👑 ELITE HEALTH VAULT | *Upgrade to Elite* | `/app/dashboard` |

---

## 🌍 3. Destination Previews for Explorer Tier (Free)

Travelers on the **Explorer (Free)** tier are allowed up to **3 unique destination previews per calendar month**. 

### How the Preview Mechanism Works:
1. When an Explorer user visits a page with the `data-destination-slug` attribute, the SDK captures the value.
2. The SDK queries the database (`/app/api/destinations/preview` endpoint).
3. If they have already previewed this destination during the current calendar month, the dossier is unlocked.
4. If it's a new destination:
   * If they have previewed **fewer than 3 unique destinations**, the SDK logs the new view to `public.destination_previews` and grants access.
   * If they have **already used their 3 previews**, the page remains locked and displays a customized `🔒 FREE PREVIEWS EXHAUSTED` overlay.
5. On the first day of each calendar month, the limit resets.

### How to Bind dynamic Slugs in Webflow CMS:
To track previews dynamically across all your country pages:
1. Open your Webflow **Country Template Page**.
2. Select the `<body>` element or the main wrapper element.
3. In the **Element Settings Panel (D)**, scroll to **Custom Attributes**.
4. Add:
   * **Name:** `data-destination-slug`
   * **Value:** Click the **`+` (Add Field)** button in the Webflow attribute field and select **Slug** (the dynamic URL slug of the CMS item, e.g. `france`, `japan`).

---

## 🗂️ 4. Destination Card Gating (Catalog / Listing Pages)

When travelers on the **Explorer (Free)** tier have used all 3 of their monthly destination previews, you can hide or lock cards for destinations they haven't yet unlocked.

1. Select the card wrapper container element inside your Webflow Collection List.
2. Under **Custom Attributes**, add:
   * **Name:** `data-destination-card`
   * **Value:** Click the **`+` (Add Field)** button and select the CMS item **Slug** (e.g., `greece`, `ireland`, `germany`).
3. Add a second custom attribute to specify the locked behavior:
   * **Name:** `data-card-action`
   * **Value:** 
     * `lock` (default): Blurs card contents and displays a small gold lock overlay with an "Upgrade" CTA.
     * `hide`: Instantly hides the card from the grid entirely.


---

## 👤 5. Dynamic Profile Attributes (User Name, Info, Avatar, etc.)

You can display the logged-in traveler's name, email, subscription tier, phone number, or avatar image dynamically anywhere on your Webflow marketing pages or custom portal.

### Supported Attributes & Fields:

Add these attributes to any element in Webflow, and the gating script will automatically populate the data:

| Field | Supported Attributes | Target Behavior |
| :--- | :--- | :--- |
| **User Name** | `data-user-name`, `data-user-field="name"`, `data-user-field="fullName"` | Sets the text content of the element to the user's full name. |
| **Email Address** | `data-user-email`, `data-user-field="email"` | Sets the text content of the element to the user's email address. |
| **Subscription Tier** | `data-user-tier`, `data-user-field="tier"` | Sets the text content to their active tier (e.g. `EXPLORER`, `VOYAGER`, `ELITE`). |
| **Phone Number** | `data-user-phone`, `data-user-field="phone"` | Sets the text content to their phone coordinates. |
| **Profile Image (Avatar)** | `data-user-avatar`, `data-user-field="avatar"`, `data-user-field="image"` | If placed on an `<img>`, updates its `src`. Otherwise, sets the element's CSS `background-image` to the user's avatar URL and hides placeholder icons inside. |

---

### Custom Webflow Attribute Examples:

#### 1. Displaying the Profile Image in the Navbar:
Create a circular `div` link in Webflow to represent the profile icon, and add the attribute:
* **Name:** `data-user-avatar`
* **Value:** `true`

```html
<!-- The SDK automatically loads the avatar image and hides default placeholder SVGs/text -->
<div data-user-avatar class="navbar-profile-circle">
  <svg class="placeholder-icon">...</svg>
</div>
```

#### 2. Welcome Message (Personalized text):
Add the attribute `data-user-name` to a text span:
```html
<h2>Welcome back, <span data-user-name>Traveler</span>!</h2>
```

---

## 🔧 Developer Customization Options

If you need to change the style or copy of the gating overlays, open the gating SDK:
[public/gating.js](file:///Users/toqeer/Downloads/vital-voyager/public/gating.js)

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
Locate the `initializeGating` loop (around **Line 364**). You can edit the titles, taglines, and descriptions:
```javascript
if (!userState.authenticated) {
  titleText = '🔒 MEDICAL BRIEF SECURED';
  subtitleText = 'AUTHENTICATION MANDATORY';
  descriptionText = 'Register an account to initialize your country dossier passport...';
  primaryBtnText = 'Start Free Account';
  primaryBtnHref = '/app/signup';
}
```
