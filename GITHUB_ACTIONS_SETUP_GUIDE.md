# GitHub Actions CI/CD Setup Guide

## 📋 Overview

Your GitHub Actions workflows provide:

### ✅ Already Configured (CI - Continuous Integration)
1. **CI Pipeline** (`ci.yml`) - Fast tests, slow tests, E2E tests
2. **Mobile Tests** (`mobile-tests.yml`) - React Native testing & coverage
3. **Playwright Tests** (`playwright.yml`) - Browser-based E2E tests
4. **AWS Post-Deploy Smoke Tests** (`aws-postdeploy.yml`) - Manual validation

### 🆕 Newly Added (CD - Continuous Deployment)
5. **Automatic AWS Deployment** (`deploy-aws.yml`) - Deploy on push to main
6. **Rollback Mechanism** (`rollback.yml`) - One-click rollback

---

## 🔧 Required GitHub Secrets

You need to configure these secrets in your GitHub repository:

### Navigate to: `Settings` → `Secrets and variables` → `Actions` → `New repository secret`

### Required Secrets:

1. **AWS_SSH_PRIVATE_KEY** ⭐ (Critical)
   ```
   The contents of your map-hms-key.pem file
   ```
   - Open your local `map-hms-key.pem` file
   - Copy the entire contents (including `-----BEGIN RSA PRIVATE KEY-----` and `-----END RSA PRIVATE KEY-----`)
   - Paste into GitHub secret

2. **SLACK_WEBHOOK_URL** (Optional but recommended)
   ```
   https://hooks.slack.com/services/YOUR/WEBHOOK/URL
   ```
   - For deployment notifications to Slack
   - Get this from: Slack → Apps → Incoming Webhooks

3. **CODECOV_TOKEN** (Optional)
   ```
   Your Codecov token for coverage reports
   ```
   - Get from: https://codecov.io/

---

## 🚀 Quick Setup Steps

### Step 1: Add GitHub Secrets

```bash
# 1. Copy your SSH key
cat /Users/paragmasteh/Downloads/MAP/map-hms-key.pem | pbcopy

# 2. Go to GitHub:
# https://github.com/paragmasteh/mapmars/settings/secrets/actions/new

# 3. Add secret:
# Name: AWS_SSH_PRIVATE_KEY
# Value: Paste from clipboard
```

### Step 2: Test the SSH Connection

The deployment workflow will automatically test SSH connectivity. If it fails:

```bash
# Test SSH locally first:
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "echo 'Connection successful'"

# If this works, the GitHub Action should also work
```

### Step 3: Enable GitHub Actions

1. Go to your repository: https://github.com/paragmasteh/mapmars
2. Click `Actions` tab
3. If disabled, click `I understand my workflows, go ahead and enable them`

### Step 4: Test Manual Deployment

Before automatic deployments, test manually:

1. Go to `Actions` → `Deploy to AWS` → `Run workflow`
2. Select:
   - Branch: `main`
   - Environment: `production`
   - Skip tests: ✅ (for first run)
   - Run migrations: ✅
   - Run seeders: ❌ (don't run on production!)
3. Click `Run workflow`
4. Monitor the deployment

---

## 📊 Workflow Details

### 1. **Automatic Deployment** (`deploy-aws.yml`)

**Triggers:**
- ✅ Automatically on push to `main` branch
- ✅ Manually via GitHub Actions UI

**What it does:**
1. ✅ Runs pre-deployment validation tests
2. 📦 Builds and packages the application
3. 📤 Uploads code to AWS EC2
4. 🗃️ Runs database migrations
5. 🧹 Clears and rebuilds caches
6. 🔄 Restarts services
7. 🏥 Performs health checks
8. 💾 Creates backups before deployment
9. ⏪ Auto-rollback on failure

**Configuration:**
```yaml
# Runs automatically on push to main:
on:
  push:
    branches: [main]
    paths-ignore:
      - '**.md'
      - 'docs/**'

# Or run manually with options:
on:
  workflow_dispatch:
    inputs:
      environment: [staging, production]
      skip_tests: true/false
      run_migrations: true/false
      run_seeders: true/false
```

### 2. **Rollback** (`rollback.yml`)

**Triggers:**
- Manual only (workflow_dispatch)

**What it does:**
1. Lists available backups
2. Restores code from backup
3. Reinstalls dependencies
4. Clears caches
5. Restarts services
6. Validates with health check

**Usage:**
```bash
# Via GitHub UI:
Actions → Rollback Deployment → Run workflow
- Backup timestamp: [YYYYMMDD_HHMMSS] or leave empty for latest
- Environment: production
- Click: Run workflow
```

### 3. **CI Pipeline** (`ci.yml`)

**Triggers:**
- Push to `main` or `develop`
- Pull requests
- Nightly at 2 AM UTC

**Jobs:**
- **Fast Tests**: Run on every push
- **Slow Tests**: Run nightly only
- **E2E Tests**: Run nightly only

### 4. **Mobile Tests** (`mobile-tests.yml`)

**Triggers:**
- Changes to `mobile/` directory
- Pull requests

**Features:**
- Jest tests with coverage
- Linting (ESLint)
- Type checking (TypeScript)
- Security audit (npm audit)
- Coverage reporting to Codecov
- PR comments with coverage stats

### 5. **Playwright E2E** (`playwright.yml`)

**Triggers:**
- Pull requests
- Push to `main`

**Features:**
- Browser-based E2E tests
- Admin panel testing
- API smoke tests

---

## 🎯 Recommended Workflow

### For Development:

1. **Create feature branch**
   ```bash
   git checkout -b feat/my-feature
   ```

2. **Push changes**
   ```bash
   git push origin feat/my-feature
   ```

3. **Create Pull Request**
   - CI tests run automatically
   - Mobile tests run (if mobile code changed)
   - Playwright tests run
   - Review coverage reports in PR comments

4. **Merge to main**
   - After PR approval
   - **Automatic deployment to AWS begins!**
   - Monitor in Actions tab
   - Receive Slack notification (if configured)

### For Emergency Fixes:

1. **Hot fix**
   ```bash
   git checkout -b hotfix/critical-bug
   # Fix the bug
   git commit -m "fix: critical bug"
   git push origin hotfix/critical-bug
   ```

2. **Fast-track merge to main**
   - Create PR
   - Skip waiting for all tests if critical
   - Merge to main
   - Deployment starts automatically

3. **Monitor deployment**
   - Watch Actions tab
   - Check Slack notifications
   - Verify health checks pass

### For Rollback:

If deployment causes issues:

1. **Go to Actions** → **Rollback Deployment**
2. **Run workflow**:
   - Leave backup timestamp empty (uses latest)
   - Select environment
   - Run workflow
3. **Wait for completion** (~5 minutes)
4. **Verify** application is working
5. **Investigate** what went wrong
6. **Fix** and redeploy

---

## 📈 Monitoring Deployments

### Via GitHub:

1. **Actions Tab**: https://github.com/paragmasteh/mapmars/actions
   - View all workflow runs
   - Check deployment status
   - Download artifacts
   - View logs

2. **Commit Comments**:
   - Each deployment adds a comment to the commit
   - Shows success/failure status
   - Links to workflow run

3. **Pull Request Comments**:
   - Coverage reports
   - Test results
   - Build status

### Via Slack (if configured):

- Deployment started notifications
- Deployment success/failure
- Rollback notifications

### Via Email:

GitHub sends emails for:
- Failed workflows
- Successful deployments (if watching)

---

## 🛡️ Safety Features

### 1. **Automatic Backups**
- Every deployment creates a backup
- Stores last 5 backups
- Easy one-click rollback

### 2. **Health Checks**
- Tests application after deployment
- Checks main site and API
- Auto-rollback on failure

### 3. **Pre-deployment Validation**
- Runs tests before deploying
- Checks for syntax errors
- Can be skipped for emergencies

### 4. **Staged Deployment**
- Deploy to staging first (optional)
- Test before production
- Use workflow_dispatch with environment: staging

### 5. **Manual Approval** (optional)
To add manual approval before production:

```yaml
# In deploy-aws.yml, add to production environment:
environment:
  name: production
  url: https://admin.mapservices.in
  # This requires manual approval in GitHub
```

---

## 🔍 Troubleshooting

### Deployment Fails with "Permission denied (publickey)"

**Solution:**
```bash
# Verify your SSH key is correct
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "echo 'test'"

# If this works, update the GitHub secret with the exact same key
# Settings → Secrets → AWS_SSH_PRIVATE_KEY
```

### Deployment Succeeds but Site is Down

**Check:**
1. SSH into AWS: `ssh -i map-hms-key.pem ec2-user@13.60.92.37`
2. Check Docker: `sudo docker ps`
3. Check logs: `sudo docker logs map-hms-app --tail 100`
4. Check Laravel logs: `tail -f /var/www/map-hms/storage/logs/laravel.log`

**Quick Fix:**
```bash
# Restart Docker container
sudo docker restart map-hms-app

# Or rollback via GitHub Actions
```

### Deployment is Slow

**Normal deployment time:** 5-10 minutes

**To speed up:**
- Skip tests: Set `skip_tests: true` (not recommended)
- Use artifacts caching (already configured)
- Optimize Composer install (already using `--optimize-autoloader`)

### Database Migration Fails

**Solution:**
1. Check migration files for errors
2. Test migration locally first
3. SSH into AWS and run manually:
   ```bash
   cd /var/www/map-hms
   sudo docker exec map-hms-app php artisan migrate:status
   sudo docker exec map-hms-app php artisan migrate --force
   ```

---

## 📝 Best Practices

### 1. **Always Test Locally First**
```bash
cd api
composer install
php artisan migrate
php artisan test
```

### 2. **Use Feature Branches**
```bash
git checkout -b feat/new-feature
# Make changes
git push origin feat/new-feature
# Create PR → Tests run → Merge → Auto-deploy
```

### 3. **Never Run Seeders on Production**
- Use `run_seeders: false` (default)
- Only seed staging environment

### 4. **Monitor After Deployment**
- Check Actions tab for 5 minutes after merge
- Verify health endpoints
- Check application logs

### 5. **Keep Backups**
- Backups stored at `/var/www/backups/`
- Last 5 kept automatically
- Manual RDS snapshots recommended

---

## 🎓 Next Steps

1. ✅ **Add GitHub Secret** (AWS_SSH_PRIVATE_KEY)
2. ✅ **Test Manual Deployment**
3. ✅ **Merge to main** (triggers auto-deployment)
4. ✅ **Monitor deployment**
5. ✅ **Setup Slack notifications** (optional)
6. ✅ **Document any AWS-specific config**
7. ✅ **Train team on rollback procedure**

---

## 📞 Support

### Quick Commands:

```bash
# SSH to AWS
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Check deployment status
sudo docker ps
sudo docker logs map-hms-app --tail 50

# Manual deployment
cd /var/www/map-hms
git pull origin main
sudo docker exec map-hms-app composer install
sudo docker exec map-hms-app php artisan migrate --force
sudo docker exec map-hms-app php artisan config:cache
sudo docker restart map-hms-app
```

### Resources:

- **GitHub Actions Docs**: https://docs.github.com/actions
- **Laravel Deployment**: https://laravel.com/docs/deployment
- **Your Workflows**: https://github.com/paragmasteh/mapmars/actions

---

**Created**: October 28, 2025  
**Version**: 1.0  
**Repository**: https://github.com/paragmasteh/mapmars

