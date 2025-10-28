# MAP-HMS Cloudflare Domain Configuration Guide

## 🎯 **Current Issue**
Your domains are pointing to Cloudflare IPs instead of your EC2 instance (13.60.92.37).

## 🔧 **Step-by-Step Fix**

### **Step 1: Update DNS Records in Cloudflare**

1. **Login to Cloudflare Dashboard**:
   - Go to [dash.cloudflare.com](https://dash.cloudflare.com)
   - Select domain: `mapservices.in`

2. **Go to DNS → Records**

3. **Update/Create these DNS records**:

   | Type | Name | Content | Proxy Status | TTL |
   |------|------|---------|--------------|-----|
   | A | admin.mapservices.in | 13.60.92.37 | 🟠 Proxied | Auto |
   | A | api.mapservices.in | 13.60.92.37 | 🟠 Proxied | Auto |
   | A | *.mapservices.in | 13.60.92.37 | 🟠 Proxied | Auto |

4. **Important**: Make sure **Proxy Status** is **🟠 Proxied** (Orange cloud)

### **Step 2: Configure SSL/TLS**

1. **Go to SSL/TLS → Overview**
2. **Set Encryption Mode**: `Full (strict)`
3. **Go to SSL/TLS → Edge Certificates**
4. **Enable**: "Always Use HTTPS"
5. **Enable**: "HTTP Strict Transport Security (HSTS)"

### **Step 3: Configure Page Rules (Optional)**

Create these page rules for better performance:

1. **API Cache Bypass**:
   - URL: `api.mapservices.in/*`
   - Settings: Cache Level → Bypass

2. **Admin Panel Caching**:
   - URL: `admin.mapservices.in/*`
   - Settings: Cache Level → Standard, Browser Cache TTL → 4 hours

### **Step 4: Configure Security**

1. **Go to Security → Settings**
2. **Security Level**: Medium
3. **Enable**: Bot Fight Mode
4. **Go to Security → WAF**
5. **Enable**: Managed Rules

### **Step 5: Test Configuration**

After updating DNS records, test these URLs:

```bash
# Test admin panel
curl -I https://admin.mapservices.in/admin/login

# Test API
curl -I https://api.mapservices.in/api/v1/healthz

# Test subdomain
curl -I https://tenant1.mapservices.in
```

## 🚨 **Common Issues & Solutions**

### **Issue 1: DNS Not Propagating**
- **Solution**: Wait 5-10 minutes for DNS propagation
- **Check**: Use `nslookup admin.mapservices.in` to verify

### **Issue 2: SSL Certificate Errors**
- **Solution**: Ensure "Full (strict)" SSL mode
- **Check**: Verify Cloudflare SSL certificate is active

### **Issue 3: 502 Bad Gateway**
- **Solution**: Check if EC2 instance is running
- **Check**: Verify security group allows HTTPS (port 443)

### **Issue 4: Application Not Loading**
- **Solution**: Check application configuration
- **Check**: Verify APP_URL is set correctly

## 📋 **DNS Propagation Check**

Use these commands to check DNS propagation:

```bash
# Check admin domain
nslookup admin.mapservices.in

# Check API domain  
nslookup api.mapservices.in

# Check subdomain
nslookup tenant1.mapservices.in
```

**Expected Result**: All should point to `13.60.92.37`

## 🔍 **Troubleshooting Commands**

```bash
# Test HTTPS connection
curl -I https://admin.mapservices.in

# Test API endpoint
curl -I https://api.mapservices.in/api/v1/healthz

# Check SSL certificate
openssl s_client -connect admin.mapservices.in:443 -servername admin.mapservices.in
```

## ⚡ **Quick Fix Checklist**

- [ ] Update DNS records to point to 13.60.92.37
- [ ] Enable Cloudflare proxy (orange cloud)
- [ ] Set SSL mode to "Full (strict)"
- [ ] Enable "Always Use HTTPS"
- [ ] Wait for DNS propagation (5-10 minutes)
- [ ] Test all domains

## 🎯 **Expected Results**

After configuration:

1. **Admin Panel**: `https://admin.mapservices.in/admin/login`
2. **API**: `https://api.mapservices.in/api/v1/healthz`
3. **Subdomains**: `https://tenant1.mapservices.in` (for tenant access)

## 📞 **Support**

If issues persist:
1. Check Cloudflare status page
2. Verify EC2 instance is running
3. Check security group settings
4. Review application logs

---

**Status**: DNS needs to be updated in Cloudflare  
**Priority**: High - Domain configuration  
**Next Action**: Update DNS records in Cloudflare dashboard



