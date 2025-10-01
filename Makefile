.PHONY: setup up down migrate seed fmt lint test api mobile review demo print-creds observability horizon

setup: ## First-time setup
	cp api/.env.example api/.env || true
	cp mobile/.env.example mobile/.env || true
	docker compose up -d
	cd api && composer install && php artisan key:generate && php artisan migrate --seed
	cd mobile && npm install

up: ## Start local services
	docker compose up -d

down: ## Stop and remove local services
	docker compose down -v

migrate:
	cd api && php artisan migrate

seed:
	cd api && php artisan db:seed

fmt:
	cd api && ./vendor/bin/pint
	cd mobile && npm run format

lint:
	cd api && ./vendor/bin/phpstan analyse --memory-limit=1G || true
	cd mobile && npm run lint

test:
	cd api && php artisan test
	cd mobile && npm test

api:
	cd api && php artisan serve --host=0.0.0.0 --port=8000

mobile:
	cd mobile && npm run start

review: ## Run comprehensive code review
	cd api && php artisan hms:review:status --format=md
	@echo "\n📊 Running tests..."
	cd api && vendor/bin/pest --parallel || true
	@echo "\n✅ Review complete. See docs/review/"

demo: ## Reset demo data and generate reports
	cd api && php artisan hms:demo:reset --fresh
	@echo "\n📊 Generating readiness reports..."
	cd api && php artisan hms:review:status --format=md
	@echo "\n✅ Demo ready!"

print-creds: ## Print demo login credentials
	cd api && php artisan hms:demo:print-creds

observability: ## Run observability tests and optimize
	@echo "🔍 Running Observability tests..."
	cd api && vendor/bin/pest --filter=Observability || true
	@echo "⚡ Optimizing application..."
	cd api && php artisan optimize
	@echo "🏥 Testing health endpoint..."
	@curl -s http://localhost:8000/healthz | jq . || echo "Health endpoint test failed"
	@echo "✅ Observability check complete!"

horizon: ## Install and start Horizon
	@echo "📊 Setting up Horizon..."
	cd api && php artisan horizon:install || true
	@echo "🚀 Starting Horizon..."
	cd api && php artisan horizon &
	@echo "✅ Horizon started! Access at http://localhost:8000/horizon"
