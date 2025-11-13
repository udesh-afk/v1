# Complete Fix Guide - AWS Production Setup

## ✅ Status: All Configurations Updated

### 1. Mobile App Configuration ✅
- **Updated**: `mobile/src/config/app.config.ts`
  - Changed `API_BASE_DOMAIN` from `doceframework.com` to `admin.mapservices.in` (AWS)
  - Updated `CENTRAL_API_URL` to `https://admin.mapservices.in/api/v1`
  - Profile endpoint: `/auth/me` (correct)

- **Updated**: `mobile/src/services/tenant.service.ts`
  - Updated tenant API URL construction for AWS

### 2. AWS Cache Configuration Fix ⚠️ (Needs SSH Key)

**Issue**: Cache driver `file` doesn't support tagging, causing "server configuration error"

**Solution**: Change `CACHE_STORE` from `file` to `database` on AWS server

## 🔧 Step-by-Step Fix Instructions

### Step 1: Fix Cache Configuration on AWS

**Option A: Using PowerShell Script (Windows)**

1. **Place SSH Key**:
   - Get your AWS SSH key file (`map-hms-key.pem`)
   - Place it in the project root directory

2. **Run the Fix Script**:
   ```powershell
   .\fix_cache_aws.ps1
   ```

**Option B: Manual SSH Commands**

1. **Connect to AWS Server**:
   ```bash
   ssh -i map-hms-key.pem ec2-user@13.60.92.37
   ```

2. **Navigate to Project**:
   ```bash
   cd /var/www/map-hms
   ```

3. **Backup and Update .env**:
   ```bash
   cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
   
   # Update CACHE_STORE
   sed -i 's/^CACHE_STORE=.*/CACHE_STORE=database/' .env || echo 'CACHE_STORE=database' >> .env
   
   # Verify
   grep CACHE_STORE .env
   ```

4. **Create Cache Table and Run Migrations**:
   ```bash
   sudo docker exec map-hms-app php artisan cache:table
   sudo docker exec map-hms-app php artisan migrate --force
   ```

5. **Clear All Caches**:
   ```bash
   sudo docker exec map-hms-app php artisan cache:clear
   sudo docker exec map-hms-app php artisan config:clear
   sudo docker exec map-hms-app php artisan route:clear
   sudo docker exec map-hms-app php artisan view:clear
   ```

6. **Restart Docker Container**:
   ```bash
   sudo docker restart map-hms-app
   ```

### Step 2: Verify Mobile App Configuration

**Check Configuration Files**:

1. **`mobile/src/config/app.config.ts`**:
   ```typescript
   production: {
     API_BASE_DOMAIN: 'admin.mapservices.in', // ✅ Should be AWS
     API_PROTOCOL: 'https' as const,
   }
   ```

2. **`mobile/src/services/tenant.service.ts`**:
   - Should use `APP_CONFIG.API_BASE_DOMAIN` for AWS

### Step 3: Rebuild Mobile App

After fixing cache configuration:

1. **Rebuild the app**:
   ```bash
   cd mobile
   npm install  # If needed
   npx react-native run-android  # or run-ios
   ```

2. **Test Login**:
   - Use student credentials: `+919876543210` (OTP: `123456`)
   - Should connect to AWS: `https://admin.mapservices.in/api/v1`
   - Should not show "server configuration error"

### Step 4: Verify Everything Works

**Test Checklist**:

- [ ] Mobile app connects to AWS API (`admin.mapservices.in`)
- [ ] Student login works (OTP verification)
- [ ] Profile screen loads student data
- [ ] No "server configuration error"
- [ ] All API calls use AWS endpoints

## 📋 Current Configuration Summary

### AWS Production Server
- **IP**: `13.60.92.37`
- **Domain**: `admin.mapservices.in`
- **SSH User**: `ec2-user`
- **Docker Container**: `map-hms-app`
- **Deployment Path**: `/var/www/map-hms`

### Mobile App Configuration
- **API Base Domain**: `admin.mapservices.in`
- **API URL**: `https://admin.mapservices.in/api/v1`
- **Profile Endpoint**: `/auth/me`
- **OTP Endpoints**: `/mobile/auth/send-otp`, `/mobile/auth/verify-otp`

## 🐛 Troubleshooting

### Error: "Server configuration error"
- **Cause**: Cache driver doesn't support tagging
- **Fix**: Run cache configuration fix (Step 1)

### Error: "SSH connection failed"
- **Check**: SSH key permissions (`chmod 400 map-hms-key.pem`)
- **Check**: SSH key location (project root or `~/.ssh/`)
- **Test**: `ssh -i map-hms-key.pem ec2-user@13.60.92.37`

### Error: "404 Not Found" for profile
- **Check**: Profile endpoint is `/auth/me` (not `/mobile/auth/me`)
- **Check**: `X-Tenant-Code` header is being sent
- **Check**: User is authenticated (token present)

### Error: "Cannot connect to API"
- **Check**: Mobile app config uses `admin.mapservices.in`
- **Check**: Network connectivity
- **Check**: AWS server is running

## ✅ Success Criteria

After completing all steps:
1. ✅ Cache configuration fixed on AWS (CACHE_STORE=database)
2. ✅ Mobile app configured for AWS
3. ✅ Student login works without errors
4. ✅ Profile data loads correctly
5. ✅ All API calls use AWS endpoints

## 📞 Next Steps

1. **If SSH key is available**: Run `.\fix_cache_aws.ps1`
2. **If SSH key is not available**: 
   - Get the SSH key file
   - Place it in project root
   - Run the fix script
3. **After cache fix**: Rebuild mobile app and test login

## 📝 Files Modified

1. `mobile/src/config/app.config.ts` - Updated to use AWS
2. `mobile/src/services/tenant.service.ts` - Updated for AWS
3. `fix_cache_aws.sh` - Created for Linux/Mac
4. `fix_cache_aws.ps1` - Created for Windows
5. `FIX_CACHE_AWS_INSTRUCTIONS.md` - Detailed instructions

