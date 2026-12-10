---
name: Product payout row locks
description: PostgreSQL row-locking rule for investment payout transactions.
---

Product payout transactions join `user_products` to `products` with a `LEFT JOIN` so saved purchase terms still resolve when a catalogue row is absent. When locking the investment, specify only `user_products` in the `FOR UPDATE` clause; an unqualified lock can fail because PostgreSQL cannot lock the nullable side of an outer join.

**Why:** A manual payout request returned a generic server error in production, and the joined payout queries used an unqualified row lock.

**How to apply:** Keep ownership and due-time conditions in the locked `user_products` query, and use `FOR UPDATE OF user_products` for both daily-cycle and pending-return payout transactions.
