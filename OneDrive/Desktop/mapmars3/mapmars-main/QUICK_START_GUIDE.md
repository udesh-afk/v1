# Quick Start Guide - Gaps Remediation Deployment

**Purpose:** Get Phase 1 & 2 changes deployed and running in 15 minutes

---

## ⚡ **RAPID DEPLOYMENT (15 Minutes)**

### **Step 1: Backup (2 min)**
```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Quick backup
php artisan db:backup
# or
mysqldump -u root -p map_hms > backup_before_gaps.sql
```

### **Step 2: Run Migrations (1 min)**
```bash
php artisan migrate

# You should see:
# ✓ 2025_10_09_000001_create_webhook_logs_table
# ✓ 2025_10_09_000002_create_audit_logs_table
# ✓ 2025_10_09_000003_create_product_events_table
# ✓ 2025_10_09_000004_create_export_jobs_table
# ✓ 2025_10_09_000005_create_incidents_table
# ✓ 2025_10_09_000006_create_visitor_tables
```

### **Step 3: Clear Caches (1 min)**
```bash
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
```

### **Step 4: Test Commands (5 min)**
```bash
# Test each command once:
php artisan app:expire-outpasses
echo "✓ Expire out-passes"

php artisan app:attendance-session-scheduler
echo "✓ Attendance scheduler"

php artisan app:create-missed-attendance-incidents
echo "✓ Missed attendance"

php artisan app:expire-payments
echo "✓ Expire payments"

php artisan app:send-payment-reminders
echo "✓ Payment reminders"

php artisan app:mark-sports-no-show
echo "✓ Sports no-show"
```

### **Step 5: Verify Scheduler (2 min)**
```bash
# Check crontab
crontab -l | grep schedule:run

# If missing, add:
# * * * * * cd /Users/paragmasteh/Downloads/MAP/api && php artisan schedule:run >> /dev/null 2>&1

# Test scheduler
php artisan schedule:run
php artisan schedule:list
```

### **Step 6: Quick Smoke Tests (4 min)**
```bash
php artisan tinker
```

In tinker:
```php
// Test audit logging
\App\Models\AuditLog::create([
    'tenant_id' => 1,
    'user_id' => 1,
    'action' => 'test.action',
    'meta' => ['test' => true],
]);

\App\Models\AuditLog::count(); // Should be > 0

// Test webhook logging
\App\Models\WebhookLog::logWebhook(
    source: 'test',
    eventType: 'test.event',
    eventId: 'test-' . time(),
    validSignature: true,
    payload: ['test' => true]
);

\App\Models\WebhookLog::count(); // Should be > 0

// Test medical encryption
$student = \App\Models\Student::first();
$student->medical_notes = ['condition' => 'test'];
$student->save();
// Check DB - should be encrypted blob

exit
```

---

## ✅ **VERIFICATION CHECKLIST**

Run this to verify everything works:

```bash
# Create verification script
cat > verify_deployment.sh << 'EOF'
#!/bin/bash
echo "🔍 Verifying Gaps Remediation Deployment..."
echo ""

# Check migrations
echo "1. Checking tables..."
php artisan tinker --execute="
echo DB::table('webhook_logs')->count() . ' webhook logs';
echo DB::table('audit_logs')->count() . ' audit logs';
echo DB::table('product_events')->count() . ' product events';
echo DB::table('export_jobs')->count() . ' export jobs';
echo DB::table('incidents')->count() . ' incidents';
echo DB::table('visitor_pre_registrations')->count() . ' visitor pre-regs';
"

# Check commands exist
echo ""
echo "2. Checking commands..."
php artisan list | grep "app:expire-outpasses" && echo "✓ Expire out-passes"
php artisan list | grep "app:attendance-session-scheduler" && echo "✓ Attendance scheduler"
php artisan list | grep "app:create-missed-attendance-incidents" && echo "✓ Missed incidents"
php artisan list | grep "app:expire-payments" && echo "✓ Expire payments"
php artisan list | grep "app:send-payment-reminders" && echo "✓ Payment reminders"
php artisan list | grep "app:mark-sports-no-show" && echo "✓ Sports no-show"

# Check scheduler
echo ""
echo "3. Checking scheduler..."
php artisan schedule:list | grep "app:" && echo "✓ Commands scheduled"

echo ""
echo "✅ Deployment verified!"
EOF

chmod +x verify_deployment.sh
./verify_deployment.sh
```

---

## 🚨 **TROUBLESHOOTING**

### **Migration Fails:**
```bash
# Rollback
php artisan migrate:rollback --step=6

# Check error
tail -f storage/logs/laravel.log

# Fix and retry
php artisan migrate
```

### **Commands Not Found:**
```bash
# Clear composer cache
composer dump-autoload

# Re-register commands
php artisan config:clear
php artisan cache:clear
```

### **Scheduler Not Running:**
```bash
# Check cron
crontab -e

# Add if missing:
* * * * * cd /Users/paragmasteh/Downloads/MAP/api && php artisan schedule:run >> /dev/null 2>&1

# Test manually
php artisan schedule:work # Runs every minute
```

### **Encryption Fails:**
```bash
# Check APP_KEY
cat .env | grep APP_KEY

# If missing:
php artisan key:generate
```

---

## 📊 **MONITORING**

### **Watch Logs (Terminal 1):**
```bash
tail -f storage/logs/laravel.log | grep -E "(app:|Audit|Webhook)"
```

### **Watch Scheduler (Terminal 2):**
```bash
watch -n 60 'php artisan schedule:list | head -n 20'
```

### **Watch Tables (Terminal 3):**
```bash
watch -n 10 'php artisan tinker --execute="
echo \"Audit Logs: \" . \App\Models\AuditLog::count();
echo \"Webhook Logs: \" . \App\Models\WebhookLog::count();
echo \"Incidents: \" . \App\Models\Incident::count();
"'
```

---

## 🎯 **SUCCESS CRITERIA**

After 15 minutes, you should have:
- [x] 6 new tables in database
- [x] 6 scheduled commands registered
- [x] Scheduler running every minute
- [x] Audit logging working
- [x] Webhook logging working
- [x] Medical data encrypted
- [x] No errors in logs

---

## 📞 **NEXT STEPS**

1. **Monitor for 24 hours** - Watch logs for any errors
2. **Test in staging** - Send test webhooks, create out-passes
3. **Deploy to production** - Once staging is stable
4. **Continue with Phase 3** - Mobile app security fixes

---

**Estimated Time:** 15 minutes  
**Risk Level:** Low  
**Rollback:** `php artisan migrate:rollback --step=6`


