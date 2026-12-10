# Terra - Investment Platform

## Project Overview
Terra is an investment platform for 4 French-speaking African countries: Burkina Faso, Togo, Bénin, and Côte d'Ivoire. Users can access VIP products, track account activity, and use a 3-level referral system.

## Tech Stack
- **Frontend**: React with TypeScript, Vite, TailwindCSS, shadcn/ui components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Session-based with bcrypt password hashing
- **State Management**: TanStack Query for server state

## Key Features
- Custom phone-based authentication (no Replit Auth)
- 6 VIP investment products with tiered daily returns
- 3-level referral system (default commissions: 25%/3%/2%, configurable by a super admin)
- Task rewards for purchases and referrals
- Deposit/Withdrawal management with admin approval
- Full admin dashboard for platform management

## Business Rules
- **Signup Bonus**: 700 FCFA by default; configurable by a super admin
- **Minimum Deposit**: 3,000 FCFA
- **Minimum Withdrawal**: 1,500 FCFA by default; configurable by a super admin
- **Withdrawal Fee**: 10% by default; configurable by a super admin
- **Withdrawal Limit**: 3 per day
- **Withdrawal Hours**: 10h-17h
- **Withdrawal Requirements**: User must have made a deposit AND purchased a VIP product
- **Unified balance**: Deposits, bonuses, commissions, and investment gains share one available balance; purchases and withdrawals use that same balance.
- **Product earnings**: Never credit product gains automatically. The user manually collects each daily gain after its 24-hour due time; outstanding legacy gains are also collected manually.
- **Effective date**: Updated bonus, commission, minimum-withdrawal, and fee settings apply to future operations; existing balances, commissions, and withdrawal requests are not recalculated.
- **Fixed products**: Repeat purchases are unlimited.
- **Wellness products**: A user may buy another Wellness product only after the active one has completed.
- **Activity products**: Each active Activity catalog change starts a new launch; a user may buy one Activity product per launch, even while an investment from an earlier launch is still active. Each product has a one-time GMT opening date/time; it remains visible but cannot be purchased before that time.
- **Purchase terms**: Product terms are copied to each purchase. Editing or retiring a catalog product does not change or remove existing paid investments or their payout schedule.

## VIP Products
| Level | Price | Daily Return | Total (100 days) |
|-------|-------|--------------|------------------|
| VIP 1 | 3,000 | 350 | 35,000 |
| VIP 2 | 5,000 | 600 | 60,000 |
| VIP 3 | 10,000 | 1,200 | 120,000 |
| VIP 4 | 20,000 | 2,500 | 250,000 |
| VIP 5 | 50,000 | 6,000 | 600,000 |
| VIP 6 | 100,000 | 15,000 | 1,500,000 |

## Default Admin Account
- **Country**: Togo (TG)
- **Phone**: 99935673
- **Password**: AAbb11##

## Project Structure
```
├── client/src/
│   ├── App.tsx           # Main app with routing
│   ├── lib/auth.tsx      # Auth context provider
│   ├── components/       # Reusable UI components
│   └── pages/
│       ├── auth/         # Login, Register
│       ├── home.tsx      # Dashboard
│       ├── invest.tsx    # VIP products
│       ├── team.tsx      # Referral stats
│       ├── account.tsx   # User profile
│       ├── deposit.tsx   # Make deposits
│       ├── withdraw.tsx  # Request withdrawals
│       ├── wallets.tsx   # Manage payment wallets
│       ├── history.tsx   # Transaction history
│       └── admin/        # Admin dashboard pages
├── server/
│   ├── routes.ts         # API endpoints
│   ├── storage.ts        # Database operations
│   └── db.ts             # Database connection
└── shared/
    └── schema.ts         # Drizzle schemas, types, constants
```

## API Endpoints
### Auth
- POST /api/auth/register - User registration
- POST /api/auth/login - User login
- POST /api/auth/logout - User logout
- GET /api/auth/me - Get current user

### User
- GET /api/products - Get VIP products with ownership status
- POST /api/products/purchase - Buy a VIP product
- POST /api/user/products/:id/collect - Manually collect a due product gain
- GET /api/wallets - Get user wallets
- POST /api/wallets - Create wallet
- DELETE /api/wallets/:id - Delete wallet
- POST /api/deposits - Request deposit
- POST /api/withdrawals - Request withdrawal
- GET /api/transactions/history - Get transaction history
- GET /api/tasks/status - Get task completion status
- POST /api/tasks/claim - Claim task reward
- GET /api/team/stats - Get referral statistics

### Admin
- GET /api/admin/dashboard - Dashboard statistics
- GET /api/admin/deposits - List deposits
- POST /api/admin/deposits/:id/approve - Approve deposit
- POST /api/admin/deposits/:id/reject - Reject deposit
- GET /api/admin/withdrawals - List withdrawals
- POST /api/admin/withdrawals/:id/approve - Approve withdrawal
- POST /api/admin/withdrawals/:id/reject - Reject withdrawal
- GET /api/admin/users - List all users
- PATCH /api/admin/users/:id - Update user
- POST /api/admin/users/:id/products - Assign/remove products
- GET/POST/PATCH/DELETE /api/admin/payment-channels - Manage payment channels
- GET/PATCH /api/admin/settings - Platform settings

## Payment Methods by Country
- **Togo**: Moov Money, Mixx by Yas
- **Côte d'Ivoire**: Wave, MTN, Orange Money, Moov Money
- **Bénin**: Celtis, Moov Money, MTN, Momo
- **Burkina Faso**: Orange Money, Moov Money

## Daily Payouts
Product gains are never credited by a background job. A user manually collects each gain after its 24-hour cycle is due. The server checks ownership, due time, saved purchase terms, and remaining total before updating the unified balance and earnings history. Outstanding legacy gains are also manual; each due cycle can be collected only once.

## Development Commands
- `npm run dev` - Start development server
- `npm run db:push` - Unfiltered schema push; do not run while the runtime-managed `public.session` table exists. Use the filtered command below instead.

## Running on Replit
- The session store creates `public.session` at startup, but this table is not in `shared/schema.ts`. To create or update app tables without risking that session table, run:
  `npx drizzle-kit push --dialect postgresql --schema ./shared/schema.ts --url "$DATABASE_URL" --tablesFilter='users,products,user_products,wallets,payment_channels,deposits,withdrawals,earnings,withdrawal_proofs,claimed_tasks,platform_settings,platform_settings_audit,platform_images,bonus_codes,bonus_code_usages,admin_appointments,payment_channel_audit,support_messages,support_attachments'`
- Start the app with `npm run dev` (the configured `Start application` workflow). It serves the Express API and Vite frontend on port 5000.
