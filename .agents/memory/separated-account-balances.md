---
name: Unified account balance
description: User-approved rule for making deposits, earnings, and withdrawals share one balance.
---

The user chose one fungible balance for every account. Deposits, bonuses, commissions, and collected investment gains all add to it; investments and withdrawals debit from it. Historic funds in the former withdrawal balance remain available as part of the unified total. Keep the old database column only as a compatibility store until its values have been consumed or safely migrated; never expose it as a separate user balance.

**Why:** The user explicitly chose to merge both account balances so every fund can be used for any eligible account operation.

**How to apply:** Show and return one total balance. Credit new funds to the canonical balance, and allow both canonical and legacy amounts to fund purchases and withdrawals. Preserve the existing maturity and manual collection rules for investment gains.