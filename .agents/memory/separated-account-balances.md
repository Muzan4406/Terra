---
name: Unified account balance
description: User-approved rule for making deposits, earnings, and withdrawals share one balance.
---

The user chose one fungible balance for every account. Deposits, bonuses, commissions, and daily investment gains all add to it; investments and withdrawals debit from it. Historic funds in the former withdrawal balance remain available as part of the unified total. Keep the old database column only as a compatibility store until its values have been consumed or safely migrated; never expose it as a separate user balance.

**Why:** The user chose a unified available balance and then explicitly selected daily product credits after each 24-hour cycle.

**How to apply:** Show and return one total balance. Credit each due product return to that balance exactly once and record it in earnings history. Release any previously accumulated but unpaid product returns once, capped by the purchase's saved total return. Product maturity must not issue a second lump-sum credit.