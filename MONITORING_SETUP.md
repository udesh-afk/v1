# MAP-HMS Monitoring & Health Checks Setup

## Health Check Endpoints

The application now has comprehensive health check endpoints:

### 1. Basic Health Check
```bash
curl https://admin.mapservices.in/health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-10-28T12:00:00Z",
  "app": "MAP HMS",
  "env": "production"
}
```

### 2. Detailed Health Check
```bash
curl https://admin.mapservices.in/health/detailed
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-10-28T12:00:00Z",
  "checks": {
    "database": "ok",
    "cache": "ok",
    "storage_writable": "ok",
    "opcache": "enabled"
  }
}
```

### 3. Admin Panel Health Check
```bash
curl https://admin.mapservices.in/health/admin
```

**Response:**
```json
{
  "status": "healthy",
  "admin_panel_status": "ok",
  "http_code": 302,
  "timestamp": "2025-10-28T12:00:00Z"
}
```

### 4. FilamentUser Interface Check
```bash
curl https://admin.mapservices.in/health/filament-user
```

**Response:**
```json
{
  "status": "healthy",
  "implements_filament_user": true,
  "has_can_access_panel_method": true,
  "note": "User model correctly implements FilamentUser",
  "timestamp": "2025-10-28T12:00:00Z"
}
```

---

## Monitoring Tools Setup

### Option 1: UptimeRobot (Free)

1. Sign up at https://uptimerobot.com
2. Add monitors:

**Monitor 1: Main Health Check**
- Type: HTTP(s)
- URL: `https://admin.mapservices.in/health`
- Interval: 5 minutes
- Alert: Email/SMS when down

**Monitor 2: Admin Panel Check**
- Type: HTTP(s)
- URL: `https://admin.mapservices.in/health/admin`
- Interval: 10 minutes
- Alert: Email when down

**Monitor 3: FilamentUser Check**
- Type: HTTP(s)
- URL: `https://admin.mapservices.in/health/filament-user`
- Interval: 30 minutes
- Alert: CRITICAL - Email + SMS when down

### Option 2: Pingdom

1. Sign up at https://www.pingdom.com
2. Create uptime checks similar to UptimeRobot

### Option 3: Better Uptime

1. Sign up at https://betteruptime.com
2. Add status page at `https://status.mapservices.in`
3. Configure incident management

---

## Sentry (Already Configured)

Sentry is already set up for error tracking. Verify:

1. Check `.env` for `SENTRY_LARAVEL_DSN`
2. Test Sentry:
```bash
php artisan sentry:test
```
3. Dashboard: https://sentry.io

---

## CloudWatch (AWS)

Since you're on AWS, set up CloudWatch:

### 1. CloudWatch Alarms

```bash
# CPU Utilization
aws cloudwatch put-metric-alarm \
  --alarm-name map-hms-high-cpu \
  --alarm-description "Alert when CPU > 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --alarm-actions <SNS-TOPIC-ARN>

# Memory (if enabled)
aws cloudwatch put-metric-alarm \
  --alarm-name map-hms-high-memory \
  --alarm-description "Alert when Memory > 85%" \
  --metric-name MemoryUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --threshold 85 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --alarm-actions <SNS-TOPIC-ARN>
```

### 2. Log Insights

Monitor Laravel logs in CloudWatch:

```sql
-- Find 500 errors
fields @timestamp, @message
| filter @message like /500/
| sort @timestamp desc
| limit 20

-- Find 403 errors (should be none after fix)
fields @timestamp, @message
| filter @message like /403/
| sort @timestamp desc
| limit 20

-- Find slow queries
fields @timestamp, @message
| filter @message like /Query time/
| sort @timestamp desc
| limit 20
```

---

## Automated Monitoring Script

Create a cron job to run health checks:

```bash
# /etc/cron.d/map-hms-monitor
*/5 * * * * root /usr/bin/curl -s https://admin.mapservices.in/health > /dev/null 2>&1
*/30 * * * * root /usr/bin/curl -s https://admin.mapservices.in/health/filament-user | grep -q '"status":"healthy"' || echo "CRITICAL: FilamentUser check failed" | mail -s "MAP-HMS Alert" admin@mapservices.in
```

---

## Slack/Discord Webhooks

Integrate with Slack or Discord for real-time alerts:

### Slack Setup

1. Create a webhook: https://api.slack.com/messaging/webhooks
2. Add to Laravel:

```php
// config/services.php
'slack' => [
    'webhook_url' => env('SLACK_WEBHOOK_URL'),
],

// Send alert
\Illuminate\Support\Facades\Http::post(config('services.slack.webhook_url'), [
    'text' => '🚨 MAP-HMS Health Check Failed'
]);
```

### Discord Setup

1. Create a webhook in Discord server settings
2. Similar implementation as Slack

---

## Grafana Dashboard (Advanced)

For advanced monitoring:

1. Set up Prometheus exporter
2. Configure Grafana
3. Create dashboards for:
   - Request rate
   - Response time
   - Error rate
   - Database query performance
   - Cache hit rate

---

## Performance Monitoring

### 1. Laravel Telescope (Development)

```bash
composer require laravel/telescope --dev
php artisan telescope:install
php artisan migrate
```

Access: https://admin.mapservices.in/telescope

### 2. Laravel Horizon (Queue Monitoring)

Already installed. Access: https://admin.mapservices.in/horizon

---

## Quick Monitoring Commands

```bash
# Check all health endpoints
./scripts/health-check-all.sh

# Monitor logs in real-time
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker logs -f map-hms-app"

# Check for 403 errors
ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
  "sudo docker exec map-hms-app tail -1000 /var/www/html/storage/logs/laravel.log | grep 403"

# Check FilamentUser interface
curl -s https://admin.mapservices.in/health/filament-user | jq .
```

---

## Alert Priorities

### 🔴 CRITICAL (Immediate Action)
- FilamentUser check fails → Causes 403 errors
- Database connection fails
- Application returns 500 errors

### 🟡 WARNING (Monitor Closely)
- High CPU usage (> 80%)
- High memory usage (> 85%)
- Slow response time (> 3s)

### 🟢 INFO (Track Trends)
- Request rate changes
- Cache hit rate
- Queue size

---

## Health Check Automation

Create this script: `scripts/health-check-all.sh`

```bash
#!/bin/bash

echo "🏥 Running all health checks..."

# Basic health
curl -s https://admin.mapservices.in/health | jq .

# Detailed health
curl -s https://admin.mapservices.in/health/detailed | jq .

# Admin panel
curl -s https://admin.mapservices.in/health/admin | jq .

# FilamentUser (CRITICAL)
FILAMENT_CHECK=$(curl -s https://admin.mapservices.in/health/filament-user)
echo "$FILAMENT_CHECK" | jq .

# Alert if FilamentUser check fails
if echo "$FILAMENT_CHECK" | grep -q '"status":"critical"'; then
    echo "🚨 CRITICAL: FilamentUser check failed!"
    exit 1
fi

echo "✅ All health checks passed"
```

---

## Incident Response Plan

### When FilamentUser Check Fails:

1. **Immediate Action:**
   ```bash
   # Check User model
   ssh -i map-hms-key.pem ec2-user@13.60.92.37 \
     "sudo docker exec map-hms-app grep 'implements FilamentUser' /var/www/html/app/Models/User.php"
   ```

2. **If Missing:** Redeploy User model
3. **Clear OPcache:** `php -r 'opcache_reset();'`
4. **Restart:** `docker restart map-hms-app`
5. **Verify:** Test admin panel login

### When Database Check Fails:

1. Check database connectivity
2. Verify credentials
3. Check disk space
4. Review slow query log

### When Admin Panel Check Fails:

1. Check application logs
2. Verify authorization logic
3. Test specific user login
4. Review recent deployments

---

## Monitoring Checklist

- [ ] UptimeRobot configured for main endpoints
- [ ] Sentry error tracking verified
- [ ] CloudWatch alarms set up
- [ ] Health check cron job configured
- [ ] Slack/Discord webhooks connected
- [ ] Emergency contact list updated
- [ ] Incident response plan documented
- [ ] Regular health check reviews scheduled

---

## Emergency Contacts

- **DevOps Lead**: [Your Email]
- **Database Admin**: [DBA Email]
- **AWS Support**: https://console.aws.amazon.com/support/
- **Sentry**: https://sentry.io

---

## Review Schedule

- **Daily**: Check error rates in Sentry
- **Weekly**: Review performance metrics
- **Monthly**: Audit health check configurations
- **Quarterly**: Update incident response plan


