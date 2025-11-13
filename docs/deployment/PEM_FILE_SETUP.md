# PEM File Setup for AWS Deployment

**Purpose:** Configure SSH access to AWS EC2 instance for deployment

---

## 📋 Overview

The deployment scripts require a `.pem` file (SSH private key) to connect to the AWS EC2 instance at `13.60.92.37`.

---

## 🔑 Option 1: Using PEM File Directly (Recommended for Local Deployment)

### Step 1: Place PEM File

Place your `.pem` file in one of these locations:

**Option A: In project root (recommended)**
```bash
# Place your key file here:
/Users/paragmasteh/Downloads/MAP/map-hms-key.pem
```

**Option B: In api directory**
```bash
# Place your key file here:
/Users/paragmasteh/Downloads/MAP/api/map-hms-key.pem
```

**Option C: In ~/.ssh directory**
```bash
# Place your key file here:
~/.ssh/map-hms-key.pem
```

### Step 2: Set Permissions

```bash
# Make sure the key file has correct permissions (required for SSH)
chmod 400 map-hms-key.pem
# or
chmod 400 ~/.ssh/map-hms-key.pem
```

### Step 3: Set Environment Variable (Optional)

If your key file is in a different location, set the `SSH_KEY` environment variable:

```bash
export SSH_KEY=/path/to/your-key.pem
```

### Step 4: Test SSH Connection

```bash
# Test connection
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Or if using environment variable
ssh -i $SSH_KEY ec2-user@13.60.92.37
```

### Step 5: Run Deployment

```bash
cd api
./deploy-aws-rls-fixes.sh
```

The script will automatically use:
- `../map-hms-key.pem` (if running from `api/` directory)
- Or the `SSH_KEY` environment variable if set

---

## 🔧 Option 2: Configure SSH Config (Recommended for Frequent Use)

### Step 1: Create/Edit SSH Config

```bash
# Edit SSH config
nano ~/.ssh/config
# or
vim ~/.ssh/config
```

### Step 2: Add AWS EC2 Configuration

Add this configuration:

```ssh-config
Host aws-ec2
    HostName 13.60.92.37
    User ec2-user
    IdentityFile ~/.ssh/map-hms-key.pem
    StrictHostKeyChecking no
    UserKnownHostsFile /dev/null
```

### Step 3: Set Permissions

```bash
chmod 400 ~/.ssh/map-hms-key.pem
chmod 600 ~/.ssh/config
```

### Step 4: Test Connection

```bash
# Now you can connect simply with:
ssh aws-ec2
```

### Step 5: Update Deployment Script

If using SSH config, you can modify the deployment script to use the alias:

```bash
# In deploy-aws-rls-fixes.sh, change:
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST}

# To:
ssh aws-ec2
```

---

## 🚀 Option 3: GitHub Actions (For CI/CD)

### Step 1: Add Secret to GitHub

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Name: `AWS_SSH_PRIVATE_KEY`
5. Value: Paste the **entire contents** of your `.pem` file (including `-----BEGIN RSA PRIVATE KEY-----` and `-----END RSA PRIVATE KEY-----`)

### Step 2: GitHub Actions Will Use It Automatically

The `.github/workflows/deploy-aws.yml` workflow will automatically use this secret:

```yaml
- name: Setup SSH with official action
  uses: webfactory/ssh-agent@v0.9.0
  with:
    ssh-private-key: ${{ secrets.AWS_SSH_PRIVATE_KEY }}
```

---

## 🔐 Option 4: AWS Systems Manager (SSM) - No PEM Required

If you prefer not to use SSH keys, you can use AWS Systems Manager:

### Step 1: Ensure SSM Agent is Running

The EC2 instance must have SSM Agent installed and running.

### Step 2: Configure IAM Permissions

Your AWS credentials must have:
- `ssm:SendCommand`
- `ssm:GetCommandInvocation`
- `ec2:DescribeInstances`

### Step 3: Use SSM Deployment Script

```bash
cd api
./deploy-aws-rls-fixes-ssm.sh
```

This script uses AWS Systems Manager instead of SSH, so no `.pem` file is needed.

---

## ✅ Verification

### Test SSH Connection

```bash
# Test with PEM file
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "echo '✅ SSH connection successful'"

# Test with SSH config
ssh aws-ec2 "echo '✅ SSH connection successful'"
```

### Test Deployment Script

```bash
cd api
# Set SSH_KEY if needed
export SSH_KEY=../map-hms-key.pem

# Run deployment (dry run - just test connection)
./deploy-aws-rls-fixes.sh
```

---

## 🔒 Security Best Practices

1. **Never commit `.pem` files to Git**
   - Add to `.gitignore`:
   ```gitignore
   *.pem
   map-hms-key.pem
   ~/.ssh/*.pem
   ```

2. **Use correct permissions**
   ```bash
   chmod 400 map-hms-key.pem  # Read-only for owner
   ```

3. **Store keys securely**
   - Use password managers or secure vaults
   - Rotate keys periodically
   - Use AWS Systems Manager Session Manager when possible

4. **For GitHub Actions**
   - Use repository secrets (encrypted)
   - Never hardcode keys in workflow files

---

## 🐛 Troubleshooting

### Error: "Permission denied (publickey)"

**Solution:**
```bash
# Check key permissions
ls -l map-hms-key.pem
# Should show: -r-------- (400)

# Fix permissions
chmod 400 map-hms-key.pem

# Verify key format
head -1 map-hms-key.pem
# Should show: -----BEGIN RSA PRIVATE KEY----- or -----BEGIN OPENSSH PRIVATE KEY-----
```

### Error: "Could not resolve hostname"

**Solution:**
```bash
# Test DNS resolution
ping 13.60.92.37

# Check if EC2 instance is running
aws ec2 describe-instances --instance-ids i-xxxxx --query 'Reservations[0].Instances[0].State.Name'
```

### Error: "Connection timed out"

**Solution:**
- Check EC2 security group allows SSH (port 22) from your IP
- Verify EC2 instance is running
- Check network connectivity

---

## 📝 Quick Reference

### Default Locations Checked by Script

The `deploy-aws-rls-fixes.sh` script checks:
1. `SSH_KEY` environment variable
2. `../map-hms-key.pem` (relative to script location)
3. `~/.ssh/map-hms-key.pem`

### Current Configuration

- **EC2 Host:** `13.60.92.37`
- **EC2 User:** `ec2-user`
- **Deploy Path:** `/var/www/map-hms`
- **Docker Container:** `map-hms-app`

---

## 🎯 Next Steps

1. ✅ Place your `.pem` file in the correct location
2. ✅ Set correct permissions (`chmod 400`)
3. ✅ Test SSH connection
4. ✅ Run deployment script

```bash
cd api
./deploy-aws-rls-fixes.sh
```

---

**Last Updated:** {{ date('Y-m-d') }}

