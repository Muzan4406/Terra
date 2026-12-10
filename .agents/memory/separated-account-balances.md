---
name: Unified account balance
description: User-approved rule for making deposits, earnings, and withdrawals share one balance.
---

The user chose one fungible balance for every account. Deposits, bonuses, commissions, and manually collected daily investment gains all add to it; investments and withdrawals debit from it. Historic funds in the former withdrawal balance remain available as part of the unified total. Keep the old database column only as a compatibility store until its values have been consumed or safely migrated; never expose it as a separate user balance.

**Why:** The user chose a unified available balance and clarified that product gains must never be credited automatically; every gain is collected manually.

**How to apply:** Show and return one total balance. Let the user collect a product return only when its 24-hour cycle is due, using saved purchase terms and the remaining total cap. Record each claim once in earnings history. Previously accumulated unpaid returns are also user-collected, including on completed products. Product maturity must not issue a second lump-sum credit, and no background job may credit product gains.