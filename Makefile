.PHONY: up down build logs restart migrate seed test lint

# Development
up:
	docker compose up -d

down:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f

restart:
	docker compose restart

# Database
migrate:
	docker compose exec backend alembic upgrade head

migration:
	docker compose exec backend alembic revision --autogenerate -m "$(msg)"

seed:
	docker compose exec backend python -m app.seed

# Testing
test:
	docker compose exec backend pytest -v

test-cov:
	docker compose exec backend pytest --cov=app --cov-report=html

# Linting
lint:
	docker compose exec backend ruff check app/
	cd frontend && npm run lint

format:
	docker compose exec backend ruff format app/

# Production
prod-up:
	docker compose -f docker-compose.prod.yml up -d

prod-down:
	docker compose -f docker-compose.prod.yml down

prod-logs:
	docker compose -f docker-compose.prod.yml logs -f

# Utilities
shell:
	docker compose exec backend python

psql:
	docker compose exec postgres psql -U appuser -d appdb

redis-cli:
	docker compose exec redis redis-cli
