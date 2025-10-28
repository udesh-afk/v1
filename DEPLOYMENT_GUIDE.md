# MAP-HMS Deployment Guide

## Quick Deployment

### Using the Automated Script

```bash
cd /Users/paragmasteh/Downloads/MAP
./scripts/deploy-to-aws.sh
```

The script will:
1. ✅ Check prerequisites (SSH key, git status)
2. ✅ Pull latest code from GitHub
3. ✅ Deploy critical files
4. ✅ Clear OPcache (CRITICAL!)
5. ✅ Clear all Laravel caches
6. ✅ Optionally run migrations
7. ✅ Restart the application
8. ✅ Run health checks
9. ✅ Verify the deployment

---

## Manual Deployment

If you prefer to deploy manually:

### Step 1: Deploy Code
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
cd /var/www/html/MAP
git pull origin main
```

### Step 2: Clear OPcache (CRITICAL!)
```bash
sudo docker exec map-hms-app php -r 'opcache_reset();'
```

### Step 3: Clear Laravel Caches
```bash
sudo docker exec map-hms-app php artisan optimize:clear
```

### Step 4: Restart Application
```bash
sudo docker restart map-hms-app
```

### Step 5: Verify
```bash
# Wait 30 seconds
sleep 30

# Test
curl -I https://admin.mapservices.in/admin
```

---

## Hotfix Deployment

For urgent fixes that can't wait for CI/CD:

```bash
cd /Users/paragmasteh/Downloads/MAP

# Copy specific file
scp -i map-hms-key.pem api/app/Models/User.php ec2-user@13.60.92.37:/tmp/
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker cp /tmp/User.php map-hms-app:/var/www/html/app/Models/User.php"

# Clear OPcache and restart
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker exec map-hms-app php -r 'opcache_reset();' && \
   sudo docker exec map-hms-app php artisan optimize:clear && \
   sudo docker restart map-hms-app"
```

---

## Post-Deployment Checklist

- [ ] Admin panel accessible: https://admin.mapservices.in/admin
- [ ] No 403 errors after login
- [ ] Dashboard loads correctly
- [ ] Navigation menu works
- [ ] No errors in logs
- [ ] Performance is acceptable (< 5s page load)

---

## Troubleshooting

### Issue: 403 Error After Deployment

**Solution:**
```bash
# 1. Clear OPcache
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker exec map-hms-app php -r 'opcache_reset();'"

# 2. Clear all caches
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker exec map-hms-app php artisan optimize:clear"

# 3. Restart container
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker restart map-hms-app"
```

### Issue: Changes Not Taking Effect

**Cause:** OPcache is caching old code

**Solution:**
```bash
# Clear OPcache via web (create this file temporarily)
sudo docker exec map-hms-app sh -c 'echo "<?php opcache_reset(); echo \"Cleared\";" > /var/www/html/public/clear-cache.php'

# Visit: https://admin.mapservices.in/clear-cache.php

# Remove the file
sudo docker exec map-hms-app rm /var/www/html/public/clear-cache.php
```

### Issue: Database Connection Errors

**Check:**
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
sudo docker exec map-hms-app php artisan tinker --execute="
  echo 'DB Connection: ' . config('database.default') . PHP_EOL;
  echo 'Can connect: ' . (DB::connection()->getPdo() ? 'YES' : 'NO') . PHP_EOL;
"
```

---

## Monitoring

### Check Logs
```bash
# Real-time logs
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker logs -f map-hms-app"

# Last 100 lines
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker exec map-hms-app tail -100 /var/www/html/storage/logs/laravel.log"
```

### Check Application Status
```bash
# Container status
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker ps | grep map-hms-app"

# HTTP status
curl -I https://admin.mapservices.in/admin
```

### Check Performance
```bash
# Page load time
curl -o /dev/null -s -w "Time: %{time_total}s\n" https://admin.mapservices.in/admin
```

---

## Rollback

If deployment causes issues:

```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
cd /var/www/html/MAP

# Rollback to previous commit
git log --oneline -5  # Find previous commit
git checkout <previous-commit-hash>

# Clear caches
sudo docker exec map-hms-app php -r 'opcache_reset();'
sudo docker exec map-hms-app php artisan optimize:clear

# Restart
sudo docker restart map-hms-app
```

---

## Best Practices

1. **Always clear OPcache** after deploying PHP code changes
2. **Test in staging first** before deploying to production
3. **Backup database** before running migrations
4. **Monitor logs** for 10 minutes after deployment
5. **Keep rollback plan ready** in case of issues
6. **Document changes** in commit messages
7. **Tag releases** for easy rollback

---

## Automated Deployment (Future)

Consider setting up GitHub Actions:

```yaml
# .github/workflows/deploy.yml
name: Deploy to AWS

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy
        run: ./scripts/deploy-to-aws.sh
```

---

## Emergency Contacts

- **Sentry**: https://sentry.io (error monitoring)
- **AWS Console**: https://console.aws.amazon.com
- **GitHub**: https://github.com/paragmasteh/mapmars

---

## Quick Commands Cheat Sheet

```bash
# Deploy
./scripts/deploy-to-aws.sh

# Clear OPcache
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php -r 'opcache_reset();'"

# Clear Laravel caches
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan optimize:clear"

# Restart
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker restart map-hms-app"

# Check logs
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker logs -f map-hms-app"

# Health check
curl -I https://admin.mapservices.in/admin
```


