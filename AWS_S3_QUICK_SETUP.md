# AWS S3 Quick Setup for Railway Deployment

Railway requires external file storage. This guide helps you set up AWS S3 in 5 minutes.

---

## Option 1: Via AWS Console (Easiest)

### Step 1: Create S3 Bucket

1. Go to [AWS S3 Console](https://s3.console.aws.amazon.com/)
2. Click **"Create bucket"**
3. Bucket name: `map-hms-demo` (or your preferred name)
4. Region: `ap-south-1` (Mumbai)
5. **Block Public Access:** Keep all checkboxes checked (private bucket)
6. Click **"Create bucket"**

### Step 2: Enable CORS (for presigned URLs)

1. Open your bucket
2. Go to **"Permissions"** tab
3. Scroll to **"Cross-origin resource sharing (CORS)"**
4. Click **"Edit"**
5. Paste this:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag", "x-amz-server-side-encryption"],
    "MaxAgeSeconds": 3000
  }
]
```

6. Click **"Save changes"**

### Step 3: Create IAM User

1. Go to [IAM Console](https://console.aws.amazon.com/iam/)
2. Click **"Users"** → **"Create user"**
3. User name: `map-hms-railway`
4. Click **"Next"**

### Step 4: Attach Permissions

1. Select **"Attach policies directly"**
2. Search for: `AmazonS3FullAccess`
3. Check the box
4. Click **"Next"**
5. Click **"Create user"**

### Step 5: Generate Access Keys

1. Click on the user you just created
2. Go to **"Security credentials"** tab
3. Scroll to **"Access keys"**
4. Click **"Create access key"**
5. Select **"Application running outside AWS"**
6. Click **"Next"**
7. Click **"Create access key"**
8. **⚠️ IMPORTANT:** Copy both:
   - Access key ID (starts with `AKIA...`)
   - Secret access key (shown only once!)

### Step 6: Add to Railway

1. Open Railway Dashboard:
   ```
   https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172
   ```

2. Click **"api"** service → **"Variables"**

3. Add these variables:

```bash
AWS_ACCESS_KEY_ID=AKIAXXXXXXXXXXXXXXXX
AWS_SECRET_ACCESS_KEY=your_secret_key_from_step_5
AWS_BUCKET=map-hms-demo
AWS_DEFAULT_REGION=ap-south-1
AWS_URL=https://s3.ap-south-1.amazonaws.com/map-hms-demo
```

✅ Done!

---

## Option 2: Via AWS CLI (Advanced)

```bash
# 1. Create bucket
aws s3 mb s3://map-hms-demo --region ap-south-1

# 2. Add CORS policy
cat > cors.json << 'EOF'
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
EOF

aws s3api put-bucket-cors \
  --bucket map-hms-demo \
  --cors-configuration file://cors.json

# 3. Create IAM user
aws iam create-user --user-name map-hms-railway

# 4. Attach S3 policy
aws iam attach-user-policy \
  --user-name map-hms-railway \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess

# 5. Create access keys
aws iam create-access-key --user-name map-hms-railway

# Copy the AccessKeyId and SecretAccessKey from output
# Add them to Railway variables as shown in Step 6 above
```

---

## Option 3: Use Existing S3 Bucket

If you already have an S3 bucket:

1. Make sure it has CORS configured (see Step 2 above)
2. Create a new IAM user with S3 access (Steps 3-5 above)
3. Add credentials to Railway (Step 6 above)

---

## Security Best Practices

### ✅ Do:
- Keep bucket private (Block Public Access enabled)
- Use IAM user with limited permissions (only S3)
- Rotate access keys regularly
- Use different buckets for dev/staging/production

### ❌ Don't:
- Never make bucket public
- Don't use root AWS credentials
- Don't commit AWS keys to git
- Don't share keys in plain text

---

## Testing S3 Connection

After adding variables to Railway and deploying:

```bash
# SSH into Railway container
cd /Users/paragmasteh/Downloads/MAP/api
railway shell

# Test S3 connection
php artisan tinker
>>> Storage::disk('s3')->put('test.txt', 'Hello from Railway!');
>>> Storage::disk('s3')->exists('test.txt');
# Should return: true
>>> Storage::disk('s3')->get('test.txt');
# Should return: "Hello from Railway!"
>>> Storage::disk('s3')->delete('test.txt');
```

---

## Cost Estimation

**AWS S3 Pricing (ap-south-1):**
- Storage: ₹0.0230 per GB/month (~$0.027)
- PUT requests: ₹0.00054 per 1,000 requests
- GET requests: ₹0.00037 per 1,000 requests

**For demo/UAT with ~1GB storage and 10,000 requests/month:**
- Storage: ~₹2-3/month
- Requests: ~₹1/month
- **Total: ~₹5/month (~$0.06)**

Essentially **FREE** for testing! 🎉

---

## Alternative: Cloudflare R2 (S3-compatible, cheaper)

If you want to save costs:

1. Sign up at [Cloudflare R2](https://www.cloudflare.com/products/r2/)
2. Create bucket
3. Generate API keys
4. Use same S3 configuration in Railway
5. Change `AWS_URL` to R2 endpoint

**Benefits:**
- Free egress (S3 charges for downloads)
- S3-compatible API
- Cheaper storage

---

## Troubleshooting

### "S3 connection failed" Error

**Check credentials:**
```bash
cd api
railway variables | grep AWS
```

**Verify IAM permissions:**
- Go to IAM → Users → map-hms-railway
- Check "Permissions" tab
- Ensure `AmazonS3FullAccess` is attached

**Test bucket access:**
```bash
aws s3 ls s3://map-hms-demo --profile your-profile
```

### "Access Denied" Error

**Causes:**
- Wrong access keys
- Bucket doesn't exist
- IAM user lacks permissions
- Wrong region

**Fix:**
1. Verify bucket name and region match
2. Regenerate access keys if needed
3. Check IAM policy is attached

---

## Quick Reference

**Bucket Name:** `map-hms-demo` (or yours)  
**Region:** `ap-south-1` (Mumbai)  
**IAM User:** `map-hms-railway`  
**Required Permissions:** `AmazonS3FullAccess`  

**Railway Variables:**
```bash
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_BUCKET=map-hms-demo
AWS_DEFAULT_REGION=ap-south-1
```

---

## Next Steps

After S3 is set up:

1. ✅ Run configuration checker:
   ```bash
   ./check-railway-config.sh
   ```

2. ✅ Should now show AWS variables as set

3. ✅ Deploy to Railway:
   ```bash
   cd api && railway up --detach
   ```

4. ✅ Test deployment:
   ```bash
   ./test-railway-deployment.sh
   ```

---

**Setup Time:** 5 minutes  
**Monthly Cost:** ~₹5 (~$0.06) for demo/UAT  
**Complexity:** ⭐️ Easy

---


