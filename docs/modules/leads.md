# Lead Capture

Saves email addresses that visitors enter on the Webflow site (for example to download a PDF guide).

- Emails are stored in Supabase.
- Admins see them in the **Leads** tab of the [Admin Panel](./admin), with search and delete.
- Each lead records which form it came from (`source`).

::: warning Good to know
- The PDF files have public links, so the form doesn't stop someone opening them directly.
- The same email can be saved more than once.
:::

::: details For developers
- Endpoint: `POST /app/api/leads` with `{ "email": "…", "source": "…" }`. Public, no login.
- Returns `400` for an invalid email, `500` if saving fails.
- Saved to `lead_emails` with the service-role key. No rate limit.
- Nothing in this repo calls the endpoint; the Webflow site does (custom code or form embeds).
- PDFs: `/app/VV-Pre-Travel-Health-Checklist.pdf`, `/app/VV-Mission-Trip-Preparation-Guide_v2_1.pdf`.
:::
