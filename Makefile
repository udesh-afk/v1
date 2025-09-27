.PHONY: setup up down migrate seed fmt lint test api mobile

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
