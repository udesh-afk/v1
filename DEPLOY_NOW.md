# 🚀 Deploy to AWS Production - Quick Guide

## ✅ Status
- **Code Committed**: ✅ Yes
- **Code Pushed to GitHub**: ✅ Yes (commit: a4ab8c9)
- **Ready for Deployment**: ✅ Yes

## 🎯 Deployment Options

### Option 1: GitHub Actions (Easiest - Recommended)

1. **Go to GitHub**:
   - Navigate to: https://github.com/paragmasteh/mapmars/actions
   - Click on "Deploy to AWS" workflow
   - Click "Run workflow" button
   - Select branch: `main`
   - Skip backup: `false` (keep backup)
   - Click "Run workflow"

2. **Monitor Progress**:
   - Watch the workflow run in real-time
   - Check each step for success/failure
   - Deployment takes ~5-10 minutes

3. **Verify Deployment**:
   - Check: https://admin.mapservices.in
   - Check: https://api.mapservices.in/health

### Option 2: Manual SSH Deployment

If you have SSH access to AWS EC2:

```bash
# 1. SSH into AWS (replace with your key path)
ssh -i ~/.ssh/your-key.pem ec2-user@13.60.92.37

# 2. Navigate and pull code
cd /var/www/map-hms
git fetch origin main
git reset --hard origin/main

# 3. Enter Docker container
sudo docker exec -it map-hms-app bash

# 4. Install dependencies (if needed)
composer install --no-interaction --prefer-dist --optimize-autoloader --no-dev

# 5. Run migrations (if any)
php artisan migrate --force

# 6. Clear caches
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# 7. Restart queue
php artisan queue:restart

# 8. Exit container
exit

# 9. Restart Docker (if needed)
sudo docker restart map-hms-app
```

### Option 3: Use Deployment Script

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Make sure you have SSH key
export SSH_KEY=~/.ssh/your-aws-key.pem

# Run deployment script
./deploy-aws-rls-fixes.sh
```

## 📱 Mobile App Deployment

**Note**: Mobile app changes are in the codebase but need to be built and deployed separately:

### Build New App Version

```bash
cd mobile

# For Android
npx react-native run-android --variant=release
# or
cd android && ./gradlew assembleRelease

# For iOS  
npx react-native run-ios --configuration Release
# or
cd ios && xcodebuild -workspace MAP.xcworkspace -scheme MAP -configuration Release
```

### Upload to App Stores

1. **Google Play Console** (Android):
   - Upload new APK/AAB
   - Fill release notes
   - Submit for review

2. **App Store Connect** (iOS):
   - Upload new IPA
   - Fill release notes
   - Submit for review

## ✅ Post-Deployment Checklist

- [ ] Backend deployed successfully
- [ ] Health checks passing
- [ ] Admin panel accessible
- [ ] API endpoints responding
- [ ] Mobile app built (if needed)
- [ ] Mobile app uploaded to stores (if needed)
- [ ] Test on staging/QA environment
- [ ] Verify all new features work
- [ ] Check error logs for issues

## 🔍 Verification Commands

```bash
# Check API health
curl https://api.mapservices.in/health

# Check admin panel
curl -I https://admin.mapservices.in

# Check Docker container status (on AWS)
ssh ec2-user@13.60.92.37 "sudo docker ps | grep map-hms"

# Check application logs (on AWS)
ssh ec2-user@13.60.92.37 "sudo docker logs map-hms-app --tail 50"
```

## 🆘 Troubleshooting

### If GitHub Actions fails:
- Check if `AWS_SSH_PRIVATE_KEY` secret is configured
- Verify SSH key has correct permissions
- Check AWS EC2 security group allows SSH

### If manual deployment fails:
- Verify SSH access works
- Check Docker container is running
- Verify git repository is accessible
- Check disk space on EC2

### If app doesn't work after deployment:
- Check application logs
- Verify environment variables
- Check database connectivity
- Verify migrations ran successfully

## 📞 Next Steps

1. **Deploy backend** (choose option above)
2. **Build mobile app** (if needed)
3. **Test thoroughly** on staging
4. **Monitor logs** for errors
5. **Update users** about new features

