# Server Status - Detailed Analysis

## Server Status ✅
- **EC2 Instance**: ✅ Running (uptime: 11 days)
- **Docker Service**: ✅ Active and running
- **Container (map-hms-app)**: ✅ Up for 9 minutes
- **Nginx**: ✅ Running (master + 2 worker processes)
- **PHP-FPM**: ✅ Running
- **Ports 80/443**: ✅ Listening on all interfaces

## Issue: HTTP 521 (Cloudflare Error)

**Error Code**: 521 - Web server is down
**Meaning**: Cloudflare cannot establish a TCP connection to the origin server

## Root Cause Analysis

### ✅ What's Working:
1. Server is up and running
2. Docker container is healthy
3. Nginx and PHP-FPM are running
4. Ports are listening locally
5. Nginx config has admin redirect rule
6. Container can serve requests internally

### ❌ What's Not Working:
1. Cloudflare cannot reach the server (HTTP 521)
2. Direct IP access fails (connection timeout)
3. External requests are being blocked

## Possible Causes:

### 1. AWS Security Group (Most Likely)
**Issue**: Security Group may not allow inbound traffic on ports 80/443
**Check**: AWS Console → EC2 → Security Groups
**Fix**: Ensure Security Group allows:
- Port 80 from Cloudflare IPs (0.0.0.0/0 for HTTP)
- Port 443 from Cloudflare IPs (0.0.0.0/0 for HTTPS)

### 2. Cloudflare SSL/TLS Mode
**Issue**: Cloudflare SSL mode may be misconfigured
**Current**: Likely "Full (strict)" but server SSL issue
**Fix**: Change to "Full" or "Flexible" temporarily

### 3. Network ACL
**Issue**: Network ACL may be blocking traffic
**Fix**: Check VPC Network ACLs

### 4. Load Balancer (if present)
**Issue**: ALB/NLB may be down or misconfigured
**Fix**: Check ALB target group health

## Solution Steps:

1. **Check AWS Security Group**:
   ```bash
   # In AWS Console:
   # EC2 → Instances → Select instance → Security tab
   # Verify inbound rules allow:
   # - HTTP (80) from 0.0.0.0/0
   # - HTTPS (443) from 0.0.0.0/0
   ```

2. **Check Cloudflare SSL/TLS**:
   ```bash
   # In Cloudflare Dashboard:
   # SSL/TLS → Overview
   # Change from "Full (strict)" to "Full" if server has self-signed cert
   # Or use "Flexible" if only HTTP on server
   ```

3. **Test Direct Access**:
   ```bash
   # Test if port 80 is accessible from outside
   curl http://13.60.92.37/healthz
   ```

## Nginx Config ✅
The admin redirect rule is correctly configured in the container:
- Location block for `/` exists
- Admin domain detection works
- Redirect to `/admin/login` is configured

**Once connectivity is restored, the nginx redirect should work!**

