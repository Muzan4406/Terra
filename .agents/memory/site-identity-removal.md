---
name: NBC identity and navigation
description: Current project brand and navigation requirements after replacing Beko with NBC.
---

Use the user-supplied NBC logo and NBC name instead of the former Beko identity throughout the interface. Do not reuse Beko-specific page presentations or appliance imagery. Preserve existing product, account, payment, and support behavior when changing presentation.

When redesigning a page, replace its previous visual presentation completely; do not leave visible fragments of the old page. Apply this rule to future modifications as well.

**Why:** The user explicitly requested a new NBC logo and name, a distinct redesign across all pages, and removal of the user-facing Wellness and Activities product pages while keeping configuration and business behavior.

**How to apply:** Use the supplied NBC logo, replace Beko branding and appliance imagery, and hide Wellness and Activities from user-facing product browsing without deleting server-side configuration, stored data, or admin controls. Keep user-uploaded evidence in support and proof workflows.

When the user provides visual references for authentication, apply them to both the login and registration pages; changing another shared surface such as navigation is not a substitute.

**Why:** The user corrected a prior interpretation that updated navigation but left the login and registration pages untouched.

**How to apply:** Check `/login` and `/register` when implementing authentication changes, using the current NBC identity on both pages.

Page headers across the site show only the page title. Remove introductory slogans and descriptions beneath the title; keep explanatory content needed inside forms and page sections.

**Why:** The user repeatedly asked to remove unnecessary header messages and keep only each page name.

**How to apply:** Before finishing a page update, inspect its top section and remove subtitle, eyebrow, or marketing copy that duplicates the page title.

For app navigation, remove the five-button bottom navigation from all app pages. Keep the hamburger sidebar available throughout signed-in user and admin pages.

**Why:** The user corrected the earlier dashboard-only interpretation and requested the sidebar throughout the app.

**How to apply:** Do not restore the bottom navigation on any page; preserve the sidebar trigger across signed-in user and admin routes.

The withdrawal-proof page is a public feed for signed-in users: show only administrator-approved proofs, with the user's name, both submitted images, and the gain assigned by the administrator. Keep proof submission on a separate page opened by a “Publier ma preuve” action; admins review, approve or reject proofs, and set the gain.

**Why:** The user explicitly described this public proof and administration workflow.

**How to apply:** Never expose pending or rejected proofs in the public feed. Keep review and gain assignment in the admin panel and maintain the two-image submission flow.