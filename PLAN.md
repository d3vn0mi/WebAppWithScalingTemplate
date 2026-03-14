# Web App Template with Scaling - Implementation Plan

## Context

Create a reusable template project for rapidly building and scaling web applications. The template provides a production-ready stack with authentication (OAuth2 via GitHub/Google, role-based access, pre-approved users), freemium monetization (Stripe), SEO optimizations, and infrastructure-as-code via Docker Compose. Deployed to a DigitalOcean Droplet via GitHub Actions SSH.

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI + SQLModel + PostgreSQL (asyncpg) |
| Frontend | Vite + React + TypeScript |
| Reverse Proxy | Caddy (auto-HTTPS) |
| Cache/Rate Limit | Redis |
| Infrastructure | Docker Compose |
| CI/CD | GitHub Actions → SSH to DigitalOcean Droplet |
| Auth | OAuth2 (GitHub, Google) + JWT + RBAC |
| Payments | Stripe (subscriptions + webhooks) |
| Migrations | Alembic |

## Directory Structure

```
WebAppWithScalingTemplate/
├── README.md
├── .gitignore
├── .env.example
├── docker-compose.yml
├── docker-compose.prod.yml
├── Caddyfile
├── Makefile                        # Dev shortcuts (make up, make migrate, etc.)
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/
│   │   ├── env.py
│   │   └── versions/              # Migration files
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                # FastAPI app, startup/shutdown, middleware
│   │   ├── config.py              # Settings via pydantic-settings (env vars)
│   │   ├── database.py            # Async engine, session factory
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py            # User, ApprovedEmail models
│   │   │   └── subscription.py    # Subscription, Tier models
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── deps.py            # Dependency injection (get_db, get_current_user)
│   │   │   ├── auth.py            # OAuth2 login/callback, JWT issuance
│   │   │   ├── users.py           # User CRUD, admin user management
│   │   │   ├── admin.py           # Admin endpoints (approve users, manage tiers)
│   │   │   ├── billing.py         # Stripe checkout, portal, webhooks
│   │   │   └── seo.py             # Sitemap.xml, robots.txt
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py    # JWT creation/verification, OAuth logic
│   │   │   ├── stripe_service.py  # Stripe customer/subscription management
│   │   │   └── email_service.py   # Optional: notification emails
│   │   └── middleware/
│   │       ├── __init__.py
│   │       ├── rate_limit.py      # Redis-based rate limiting
│   │       └── feature_gate.py    # Tier-based feature gating decorator
│   └── tests/
│       ├── conftest.py
│       ├── test_auth.py
│       └── test_billing.py
│
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   ├── public/
│   │   ├── robots.txt
│   │   └── favicon.ico
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── api/
│       │   └── client.ts           # Axios/fetch wrapper with auth headers
│       ├── auth/
│       │   ├── AuthContext.tsx      # Auth state, login/logout, token management
│       │   ├── ProtectedRoute.tsx   # Route guard component
│       │   └── OAuthCallback.tsx    # Handle OAuth redirect
│       ├── components/
│       │   ├── Layout.tsx           # App shell (nav, sidebar, footer)
│       │   ├── SEOHead.tsx          # react-helmet-async wrapper
│       │   └── PricingCard.tsx      # Reusable pricing tier card
│       ├── pages/
│       │   ├── Landing.tsx          # Public landing page with SEO
│       │   ├── Login.tsx            # OAuth login buttons
│       │   ├── Dashboard.tsx        # Authenticated user dashboard
│       │   ├── Admin.tsx            # Admin panel (approve users, manage tiers)
│       │   ├── Pricing.tsx          # Pricing page with Stripe checkout
│       │   ├── PendingApproval.tsx  # Shown to unapproved users
│       │   └── NotFound.tsx         # 404 page
│       ├── hooks/
│       │   └── useAuth.ts          # Auth hook
│       └── types/
│           └── index.ts            # Shared TypeScript types
│
└── .github/
    └── workflows/
        ├── ci.yml                  # Lint, test, build on PR
        └── deploy.yml              # Build images, SSH deploy to droplet on push to main
```

## Database Schema

### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK |
| email | String | Unique, from OAuth provider |
| name | String | Display name |
| avatar_url | String | From OAuth provider |
| oauth_provider | String | "github" or "google" |
| oauth_id | String | Provider's user ID |
| role | Enum | "user" or "admin" |
| is_approved | Boolean | Default false; must be true to access app |
| tier | Enum | "free", "pro", "enterprise" |
| stripe_customer_id | String | Nullable |
| created_at | DateTime | |
| updated_at | DateTime | |

### `approved_emails`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK |
| email | String | Unique; admin pre-approves this email |
| added_by | UUID | FK to users (admin who added it) |
| created_at | DateTime | |

### `subscriptions`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK |
| user_id | UUID | FK to users |
| stripe_subscription_id | String | |
| tier | Enum | "free", "pro", "enterprise" |
| status | String | "active", "canceled", "past_due" |
| current_period_end | DateTime | |
| created_at | DateTime | |

## API Endpoints

### Auth
- `GET /api/auth/login/github` — Redirect to GitHub OAuth
- `GET /api/auth/login/google` — Redirect to Google OAuth
- `GET /api/auth/callback/github` — GitHub OAuth callback → JWT
- `GET /api/auth/callback/google` — Google OAuth callback → JWT
- `GET /api/auth/me` — Get current user profile
- `POST /api/auth/logout` — Invalidate token (Redis blacklist)

### Users (Admin)
- `GET /api/admin/users` — List all users (admin only)
- `PATCH /api/admin/users/{id}/approve` — Approve a user
- `PATCH /api/admin/users/{id}/role` — Change user role
- `POST /api/admin/approved-emails` — Pre-approve an email
- `GET /api/admin/approved-emails` — List approved emails
- `DELETE /api/admin/approved-emails/{id}` — Remove pre-approval

### Billing
- `POST /api/billing/create-checkout` — Create Stripe Checkout session
- `POST /api/billing/create-portal` — Create Stripe billing portal session
- `POST /api/billing/webhook` — Stripe webhook handler
- `GET /api/billing/subscription` — Get current subscription status

### SEO
- `GET /sitemap.xml` — Dynamic sitemap
- `GET /robots.txt` — Robots file (also in frontend public/)

## Docker Services

```yaml
services:
  caddy:        # Reverse proxy, auto-HTTPS, serves frontend static files
  backend:      # FastAPI (uvicorn)
  frontend:     # Multi-stage build: npm build → static files copied to caddy volume
  postgres:     # PostgreSQL 16 Alpine
  redis:        # Redis 7 Alpine
```

- **Dev mode** (`docker-compose.yml`): Caddy on port 80, frontend dev server with HMR on port 5173, hot-reload on backend
- **Prod mode** (`docker-compose.prod.yml`): Caddy on 80/443 with auto-HTTPS, frontend built as static files served by Caddy, backend with gunicorn+uvicorn workers

## Auth Flow

1. User clicks "Sign in with GitHub/Google" → redirected to OAuth provider
2. Provider redirects back to `/api/auth/callback/{provider}` with auth code
3. Backend exchanges code for access token, fetches user profile (email, name, avatar)
4. Backend checks `approved_emails` table:
   - **Email found**: Create/update user with `is_approved=true`, issue JWT
   - **Email not found**: Create user with `is_approved=false`, issue JWT with limited access
5. Frontend receives JWT, stores in memory (not localStorage for security)
6. Unapproved users see `PendingApproval` page; approved users see `Dashboard`
7. Admin can approve users from the Admin panel

## Feature Gating (Freemium)

Decorator-based middleware on backend:

```python
@require_tier("pro")
async def premium_endpoint(user: User = Depends(get_current_user)):
    ...
```

Frontend checks `user.tier` to show/hide UI elements and show upgrade prompts.

Tiers:
- **Free**: Basic access, limited API calls (rate-limited via Redis)
- **Pro**: Full access, higher rate limits, priority features
- **Enterprise**: Unlimited, custom features

## SEO Strategy

- `react-helmet-async` for per-page `<title>`, `<meta>` description, Open Graph tags
- `SEOHead` component wraps each page with appropriate meta
- FastAPI serves `/sitemap.xml` dynamically (public pages)
- Static `robots.txt` in frontend `public/`
- Caddy serves pre-rendered landing page for crawlers (optional: prerender.io)

## GitHub Actions

### CI (`ci.yml`) — on PR
1. Backend: `pip install` → `pytest` → `ruff` lint
2. Frontend: `npm ci` → `npm run lint` → `npm run build`

### Deploy (`deploy.yml`) — on push to `main`
1. Build Docker images
2. Push to Docker Hub (or GHCR)
3. SSH into DigitalOcean Droplet
4. `docker compose -f docker-compose.prod.yml pull && docker compose -f docker-compose.prod.yml up -d`

## Environment Variables (`.env.example`)

```env
# Database
DATABASE_URL=postgresql+asyncpg://user:password@postgres:5432/appdb

# Redis
REDIS_URL=redis://redis:6379/0

# Auth
JWT_SECRET=change-me-in-production
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_PRO=
STRIPE_PRICE_ID_ENTERPRISE=

# App
APP_URL=http://localhost
CORS_ORIGINS=http://localhost:5173
```

## Implementation Order

1. **Project scaffolding**: `.gitignore`, `.env.example`, `Makefile`, directory structure
2. **Docker Compose (dev)**: postgres, redis, caddy, backend, frontend services
3. **Backend foundation**: FastAPI app, config, database connection, models, Alembic migrations
4. **Auth system**: OAuth2 flows (GitHub + Google), JWT, pre-approved user logic, RBAC deps
5. **Frontend foundation**: Vite+React setup, routing, auth context, layout, login page
6. **Admin panel**: Approve users, manage approved emails, view users
7. **Billing**: Stripe integration (checkout, portal, webhooks), tier management, feature gating
8. **SEO**: SEOHead component, sitemap, robots.txt, meta tags on pages
9. **Docker Compose (prod)**: Production config with Caddy auto-HTTPS
10. **GitHub Actions**: CI pipeline + deploy pipeline
11. **README**: Setup instructions, architecture overview, customization guide

## Scaling Strategy

The template is designed to start on a single DigitalOcean Droplet and scale progressively as traffic grows. Each stage builds on the previous one with minimal rework.

### Stage 1: Single Droplet (0 → 1K users)
- **What you get out of the box**: Docker Compose running all services (Caddy, FastAPI, React, PostgreSQL, Redis) on one $12-24/mo droplet
- **Backend**: Single Uvicorn process with async I/O handles ~2-5K concurrent connections (FastAPI's async + asyncpg means DB queries don't block)
- **Frontend**: Static files served by Caddy (essentially free — just disk reads)
- **Database**: PostgreSQL on the same droplet, connection pooling via SQLAlchemy async pool
- **Caching**: Redis caches frequent queries (user sessions, feature flags, rate limit counters), reducing DB load by 60-80%
- **Sufficient for**: Most PoCs, early startups, internal tools

### Stage 2: Vertical Scaling (1K → 10K users)
- **Action**: Resize the droplet (more CPU/RAM) — zero code changes
- **Backend**: Add Gunicorn with multiple Uvicorn workers (`gunicorn -w 4 -k uvicorn.workers.UvicornWorker`) — already configured in `docker-compose.prod.yml`
- **Database**: Move PostgreSQL to DigitalOcean Managed Database ($15/mo) — change only `DATABASE_URL` env var
- **Redis**: Move to DigitalOcean Managed Redis — change only `REDIS_URL` env var
- **Why this works**: Async FastAPI + connection pooling + Redis caching means a 4-core droplet handles 10K+ concurrent users comfortably

### Stage 3: Horizontal Scaling (10K → 100K+ users)
- **Load balancer**: Add DigitalOcean Load Balancer in front of 2-3 droplets, each running the same Docker Compose stack (minus DB/Redis, which are now managed services)
- **Caddy adjustment**: Caddy per-droplet still handles TLS termination, or move TLS to the DO Load Balancer and Caddy proxies internally
- **Session/state**: Already stateless — JWT auth + Redis means any backend instance can serve any request
- **Database**: Enable read replicas on managed PostgreSQL for read-heavy workloads
- **CI/CD update**: Deploy script SSHs into each droplet (or use a deploy target list in GitHub Actions)
- **No code changes needed** — the app is already stateless by design

### Stage 4: Container Orchestration (100K+ users)
- **Migration path**: Docker Compose → Docker Swarm (simplest) or Kubernetes (DigitalOcean DOKS)
- **Why it's easy**: Each service is already a Docker container with health checks, env-based config, and no local state
- **What changes**: Replace `docker-compose.prod.yml` with Swarm stack file or K8s manifests. Add auto-scaling rules based on CPU/memory
- **Database**: PostgreSQL with connection pooler (PgBouncer) for 1000s of connections
- **CDN**: Put Cloudflare or DO Spaces CDN in front of static assets

### Scaling Design Decisions Baked Into The Template

These choices make scaling seamless:

1. **Stateless backend**: JWT auth (no server-side sessions), all state in PostgreSQL/Redis → any instance can serve any request
2. **Async everywhere**: FastAPI + asyncpg + async SQLAlchemy → single process handles thousands of concurrent I/O operations without blocking
3. **Redis from day one**: Caching, rate limiting, token blacklist all go through Redis → when you add more backend instances, they share the same cache
4. **Connection pooling**: SQLAlchemy async engine manages a pool of DB connections → prevents connection exhaustion under load
5. **Caddy as reverse proxy**: Handles TLS, static files, and load balancing config changes are one line in the Caddyfile
6. **Docker Compose → Swarm/K8s**: Same Dockerfiles, same images, same env vars — only the orchestration layer changes
7. **Environment-based config**: All config via env vars (12-factor app) → same image runs in dev, staging, and production
8. **Health check endpoints**: `/api/health` endpoint for load balancers and orchestrators to monitor
9. **Rate limiting via Redis**: Distributed rate limiting works across multiple instances automatically
10. **Database migrations via Alembic**: Schema changes are versioned and can run as a one-time job during deploy

### Cost Projection

| Stage | Users | Monthly Cost | Setup Effort |
|-------|-------|-------------|--------------|
| 1 - Single droplet | 0-1K | $12-24 | Zero (template default) |
| 2 - Vertical + managed DB | 1K-10K | $50-100 | Change 2 env vars |
| 3 - Horizontal (2-3 nodes) | 10K-100K | $150-400 | Add load balancer, update deploy script |
| 4 - K8s/Swarm | 100K+ | $500+ | Write K8s manifests or Swarm stack |

## Verification

1. `docker compose up` — all services start, no errors
2. Visit `http://localhost` — landing page loads
3. Click "Sign in with GitHub" — OAuth flow completes, JWT issued
4. Unapproved user sees pending page; admin approves; user sees dashboard
5. Pricing page loads Stripe checkout
6. `curl http://localhost/sitemap.xml` returns valid XML
7. `docker compose -f docker-compose.prod.yml up` works with HTTPS (test with local domain)
8. GitHub Actions CI passes on PR, deploy works on push to main
