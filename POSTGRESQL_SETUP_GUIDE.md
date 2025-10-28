# PostgreSQL Setup Guide - Local Development

**Date**: October 28, 2025  
**Purpose**: Use PostgreSQL everywhere (local, CI/CD, production)  
**Benefit**: Development environment matches production exactly

---

## 🎯 Why PostgreSQL Everywhere?

✅ **Consistency**: Same database in dev, test, and production  
✅ **No surprises**: Catch PostgreSQL-specific issues early  
✅ **Same features**: Use PostgreSQL-specific features in development  
✅ **Better testing**: Tests run against production-like environment  

---

## 🚀 Quick Start (Docker - Recommended)

### Step 1: Start PostgreSQL with Docker Compose

```bash
cd /Users/paragmasteh/Downloads/MAP

# Start PostgreSQL, Redis, and other services
docker-compose up -d db redis

# Verify PostgreSQL is running
docker-compose ps
```

You should see:
```
NAME                IMAGE                  STATUS
map-db-1            postgres:16-alpine     Up (healthy)
map-redis-1         redis:7                Up
```

### Step 2: Setup Laravel Environment

```bash
cd api

# Copy environment file (if you don't have .env yet)
cp .env.example .env

# Your .env should have:
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=map_hms
DB_USERNAME=map_user
DB_PASSWORD=map_password

# Generate application key
php artisan key:generate

# Run migrations
php artisan migrate

# (Optional) Seed database
php artisan db:seed
```

###Step 3: Start Development Server

```bash
cd api
php artisan serve

# In another terminal, run queue worker
php artisan queue:work
```

---

## 💻 Alternative: Install PostgreSQL Natively on macOS

### Option A: Using Homebrew (Recommended)

```bash
# Install PostgreSQL
brew install postgresql@16

# Start PostgreSQL service
brew services start postgresql@16

# Create database and user
psql postgres

-- In PostgreSQL shell:
CREATE DATABASE map_hms;
CREATE USER map_user WITH PASSWORD 'map_password';
GRANT ALL PRIVILEGES ON DATABASE map_hms TO map_user;
\q
```

### Option B: Using Postgres.app

1. Download from: https://postgresapp.com/
2. Install and start Postgres.app
3. Click "Initialize" for PostgreSQL 16
4. Open terminal and create database:

```bash
psql

-- In PostgreSQL shell:
CREATE DATABASE map_hms;
CREATE USER map_user WITH PASSWORD 'map_password';
GRANT ALL PRIVILEGES ON DATABASE map_hms TO map_user;
\q
```

---

## 🔧 Database Configuration

### Laravel .env Configuration

```env
# Database (PostgreSQL)
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=map_hms
DB_USERNAME=map_user
DB_PASSWORD=map_password
```

### Docker Compose Configuration (Already Updated)

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: map_hms
      POSTGRES_USER: map_user
      POSTGRES_PASSWORD: map_password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

---

## 🧪 GitHub Actions (Already Updated)

All CI/CD workflows now use PostgreSQL 16:

### Services Configuration:
```yaml
services:
  postgres:
    image: postgres:16-alpine
    env:
      POSTGRES_DB: map_hms_test
      POSTGRES_USER: map_user
      POSTGRES_PASSWORD: map_password
    ports:
      - 5432:5432
    options: >-
      --health-cmd "pg_isready -U map_user"
      --health-interval 10s
      --health-timeout 5s
      --health-retries 5
```

### PHP Extensions:
```yaml
- name: Setup PHP
  uses: shivammathur/setup-php@v2
  with:
    php-version: '8.3'
    extensions: pgsql, pdo_pgsql, redis  # PostgreSQL extensions
```

---

## 📊 Database Management

### Common Commands:

```bash
# Connect to database
psql -h 127.0.0.1 -U map_user -d map_hms

# List databases
\l

# Connect to specific database
\c map_hms

# List tables
\dt

# Describe table
\d table_name

# Exit
\q
```

### Laravel Artisan Commands:

```bash
# Run migrations
php artisan migrate

# Rollback last migration
php artisan migrate:rollback

# Fresh migration (drops all tables)
php artisan migrate:fresh

# Seed database
php artisan db:seed

# Fresh migration + seed
php artisan migrate:fresh --seed
```

---

## 🔍 Troubleshooting

### Issue: "Connection refused" to PostgreSQL

**Solution 1** (Docker):
```bash
# Check if Docker container is running
docker-compose ps

# Start if not running
docker-compose up -d db

# Check logs
docker-compose logs db
```

**Solution 2** (Native):
```bash
# Check if PostgreSQL is running
brew services list

# Start PostgreSQL
brew services start postgresql@16

# Or manually
pg_ctl -D /usr/local/var/postgresql@16 start
```

### Issue: "FATAL: database does not exist"

```bash
# Create database
psql postgres -c "CREATE DATABASE map_hms;"

# Or using Docker
docker-compose exec db psql -U map_user -c "CREATE DATABASE map_hms;"
```

### Issue: "FATAL: role does not exist"

```bash
# Create user
psql postgres -c "CREATE USER map_user WITH PASSWORD 'map_password';"
psql postgres -c "GRANT ALL PRIVILEGES ON DATABASE map_hms TO map_user;"
```

### Issue: Port 5432 already in use

```bash
# Find what's using the port
lsof -i :5432

# If it's another PostgreSQL instance
brew services stop postgresql@16

# Or kill the process
kill -9 <PID>
```

---

## 📈 Comparison: SQLite vs PostgreSQL

| Feature | SQLite | PostgreSQL |
|---------|--------|------------|
| **Production Match** | ❌ Different | ✅ Exact match |
| **Concurrency** | ❌ Limited | ✅ Excellent |
| **Data Types** | ❌ Limited | ✅ Rich types |
| **JSON Support** | ⚠️ Basic | ✅ Advanced |
| **Full-text Search** | ❌ Limited | ✅ Built-in |
| **Transactions** | ⚠️ Simple | ✅ Advanced |
| **Performance** | ✅ Fast (small) | ✅ Fast (large) |
| **Setup** | ✅ None needed | ⚠️ Requires install |

---

## 🎯 Current Setup Summary

### ✅ Local Development
- **Database**: PostgreSQL 16 (Docker)
- **Host**: 127.0.0.1:5432
- **Database**: map_hms
- **User**: map_user
- **Password**: map_password

### ✅ GitHub Actions (CI/CD)
- **Database**: PostgreSQL 16 (GitHub Services)
- **Host**: 127.0.0.1:5432
- **Database**: map_hms_test
- **User**: map_user
- **Password**: map_password

### ✅ AWS Production
- **Database**: PostgreSQL (Aurora)
- **Host**: map-hms-db.cluster-c9iwqm6g8hmt.eu-north-1.rds.amazonaws.com
- **Database**: map-hms-db
- **User**: map-hms-user
- **Password**: (production password)

---

## 🚀 Next Steps

1. **Start Docker services**:
   ```bash
   docker-compose up -d
   ```

2. **Run migrations**:
   ```bash
   cd api && php artisan migrate
   ```

3. **Start development**:
   ```bash
   php artisan serve
   ```

4. **Push changes** (GitHub Actions will use PostgreSQL automatically)

---

## 📚 Resources

- **PostgreSQL Docs**: https://www.postgresql.org/docs/16/
- **Laravel Database**: https://laravel.com/docs/database
- **Docker Compose**: https://docs.docker.com/compose/
- **Homebrew PostgreSQL**: https://formulae.brew.sh/formula/postgresql@16

---

## ✅ Verification Checklist

After setup, verify everything works:

- [ ] Docker Compose starts PostgreSQL successfully
- [ ] Can connect to PostgreSQL: `psql -h 127.0.0.1 -U map_user map_hms`
- [ ] Laravel migrations run: `php artisan migrate`
- [ ] Development server starts: `php artisan serve`
- [ ] GitHub Actions workflows pass (after pushing)
- [ ] Application works locally with PostgreSQL

---

**Status**: ✅ Complete - PostgreSQL now used everywhere!  
**Consistency**: 100% - Same database in all environments

