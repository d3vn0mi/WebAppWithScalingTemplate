# Web App Template with Scaling

A production-ready template for building web applications that scale from PoC to production. Includes authentication, billing, SEO, and infrastructure — all configured and ready to go.

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI + SQLModel + PostgreSQL + asyncpg |
| Frontend | Vite + React + TypeScript |
| Reverse Proxy | Caddy (automatic HTTPS) |
| Cache | Redis |
| Infrastructure | Docker Compose |
| CI/CD | GitHub Actions → SSH to DigitalOcean |
| Auth | OAuth2 (GitHub, Google) + JWT |
| Payments | Stripe (subscriptions) |
| Migrations | Alembic |

## Quick Start

### 1. Clone and configure

```bash
git clone <your-repo-url>
cd WebAppWithScalingTemplate
cp .env.example .env
# Edit .env with your credentials (OAuth, Stripe, etc.)
```

### 2. Start development environment

```bash
make up        # Start all services
make migrate   # Run database migrations
make seed      # Create initial admin
```

Visit:
- **App**: http://localhost (via Caddy)
- **Frontend dev**: http://localhost:5173 (Vite with HMR)
- **API docs**: http://localhost:8000/api/docs (Swagger UI)

### 3. Configure OAuth

**GitHub**: Create an OAuth App at https://github.com/settings/developers
- Callback URL: `http://localhost/api/auth/callback/github`

**Google**: Create OAuth credentials at https://console.cloud.google.com/apis/credentials
- Callback URL: `http://localhost/api/auth/callback/google`

Add the client IDs and secrets to your `.env` file.

### 4. Configure Stripe (optional)

1. Get API keys from https://dashboard.stripe.com/apikeys
2. Create products/prices in Stripe Dashboard
3. Set up webhook endpoint: `https://yourdomain.com/api/billing/webhook`
4. Add keys and price IDs to `.env`

## Architecture

```
Internet → Caddy (HTTPS) → ┬→ /api/*     → FastAPI Backend → PostgreSQL
                            ├→ /sitemap   → FastAPI Backend     ↕ Redis
                            └→ /*         → React Static Files
```

### Authentication Flow

1. User clicks "Sign in with GitHub/Google"
2. OAuth provider authenticates and redirects back
3. Backend checks if email is in the pre-approved list
4. **Approved**: Full access to the dashboard
5. **Not approved**: Account created, but shown "Pending Approval" page
6. Admin approves users from the Admin panel

### Feature Gating (Freemium)

Backend — decorate endpoints with tier requirements:
```python
from app.api.deps import get_approved_user
from app.middleware.feature_gate import require_tier

@router.get("/premium-feature")
async def premium(user = Depends(get_approved_user)):
    require_tier("pro")(user)
    return {"data": "premium content"}
```

Frontend — check `user.tier` to show/hide UI elements.

### Rate Limiting

Redis-based, configured per tier:
- Free: 30 req/min
- Pro: 300 req/min
- Enterprise: 3,000 req/min

## Development Commands

```bash
make up          # Start all services
make down        # Stop all services
make logs        # View logs (follow mode)
make restart     # Restart services
make test        # Run backend tests
make lint        # Run linters (backend + frontend)
make migrate     # Run database migrations
make migration msg="add users table"  # Create new migration
make seed        # Seed initial data
make shell       # Python shell in backend container
make psql        # PostgreSQL shell
make redis-cli   # Redis shell
```

## Production Deployment

### DigitalOcean Droplet Setup

1. Create a droplet (Ubuntu 22.04+, 2GB+ RAM)
2. Install Docker and Docker Compose
3. Clone repo to `/opt/app`
4. Copy `.env` with production values
5. Update `Caddyfile` — replace `:80` with your domain
6. Start: `make prod-up`

Caddy automatically provisions HTTPS certificates via Let's Encrypt.

### GitHub Actions Secrets

Set these in your repo's Settings → Secrets:
- `DROPLET_HOST` — your droplet's IP
- `DROPLET_USER` — SSH user (e.g., `root`)
- `DROPLET_SSH_KEY` — private SSH key

### Scaling

See [PLAN.md](PLAN.md) for the full scaling strategy.

| Stage | Users | Cost | Action |
|-------|-------|------|--------|
| Single droplet | 0-1K | $12-24/mo | Template default |
| Vertical + managed DB | 1K-10K | $50-100/mo | Change 2 env vars |
| Horizontal (2-3 nodes) | 10K-100K | $150-400/mo | Add load balancer |
| K8s/Swarm | 100K+ | $500+/mo | Container orchestration |

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app entry point
│   │   ├── config.py        # Environment-based settings
│   │   ├── database.py      # Async PostgreSQL connection
│   │   ├── models/          # SQLModel database models
│   │   ├── api/             # API route handlers
│   │   ├── services/        # Business logic (auth, stripe, email)
│   │   └── middleware/      # Rate limiting, feature gating
│   └── tests/
├── frontend/
│   └── src/
│       ├── api/             # API client
│       ├── auth/            # Auth context, protected routes
│       ├── components/      # Reusable UI components
│       ├── pages/           # Page components
│       └── hooks/           # Custom React hooks
├── docker-compose.yml       # Development environment
├── docker-compose.prod.yml  # Production environment
├── Caddyfile                # Reverse proxy configuration
├── Makefile                 # Development shortcuts
└── .github/workflows/       # CI/CD pipelines
```

## Customizing the Template

1. **Change app name**: Update `APP_NAME` in `.env` and `MyApp` references in frontend
2. **Add new pages**: Create in `frontend/src/pages/`, add route in `App.tsx`
3. **Add API endpoints**: Create in `backend/app/api/`, include in `main.py`
4. **Add database models**: Create in `backend/app/models/`, run `make migration`
5. **Gate features by tier**: Use `require_tier("pro")` decorator on endpoints
6. **Add email notifications**: Implement provider in `backend/app/services/email_service.py`

## License

MIT
