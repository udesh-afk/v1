# MAP-HMS AWS Deployment - Complete Solution

## 🚨 Current Issue Analysis

The SSH connection to your EC2 instance (`13.60.92.37`) is failing because:
- **Instance is not reachable** (ping fails)
- **SSH port 22 is not accessible**
- **HTTP port 80 is not accessible**

This typically means:
1. **EC2 instance is stopped/terminated**
2. **Security groups are blocking access**
3. **Instance is in a private subnet without public access**

## 🔧 Immediate Solutions

### Option 1: Check and Fix EC2 Instance (Recommended)

1. **Go to AWS Console**:
   - Navigate to: https://console.aws.amazon.com/ec2/
   - Make sure you're in **eu-north-1 (Stockholm)** region
   - Go to **Instances**

2. **Find your instance**:
   - Look for instance with IP `13.60.92.37`
   - Check the instance state (should be "running")

3. **If instance is stopped**:
   - Select the instance
   - Click **Actions** → **Instance State** → **Start**
   - Wait for it to start (2-3 minutes)

4. **Check Security Groups**:
   - Select your instance
   - Go to **Security** tab
   - Click on the security group link
   - Verify **Inbound rules** include:
     - **Type**: SSH, **Port**: 22, **Source**: 0.0.0.0/0
     - **Type**: HTTP, **Port**: 80, **Source**: 0.0.0.0/0
     - **Type**: HTTPS, **Port**: 443, **Source**: 0.0.0.0/0

5. **If security group is missing SSH rule**:
   - Click **Edit inbound rules**
   - Click **Add rule**
   - **Type**: SSH, **Port**: 22, **Source**: 0.0.0.0/0
   - Click **Save rules**

### Option 2: Use AWS Systems Manager (Alternative)

If SSH is still not working, use AWS Systems Manager:

1. **Enable Systems Manager**:
   - Go to **EC2** → **Instances**
   - Select your instance
   - Click **Actions** → **Security** → **Modify IAM role**
   - Attach role: `AmazonSSMManagedInstanceCore`

2. **Connect via Systems Manager**:
   - Go to **Systems Manager** → **Session Manager**
   - Click **Start session**
   - Select your instance
   - Click **Start session**

### Option 3: Use AWS Console Connect

1. **Go to EC2 Console**:
   - Select your instance
   - Click **Connect**
   - Choose **EC2 Instance Connect**
   - Click **Connect**

## 🚀 Deployment Process (Once Connected)

### Step 1: Upload Files

Once you can connect to the instance, upload the deployment files:

```bash
# From your local machine, run:
./upload-to-aws.sh
```

### Step 2: Connect and Deploy

```bash
# SSH into the instance
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Navigate to deployment directory
cd /home/ec2-user/map-hms-deployment

# Run deployment script
./deploy-aws.sh
```

### Step 3: Configure Environment

```bash
# Copy environment configuration
cp aws-env-config.txt api/.env

# Run health check
./aws-health-check.sh
```

## 🔍 Manual AWS CLI Commands

If you have AWS CLI installed, you can check the instance status:

```bash
# Check instance status
aws ec2 describe-instances \
  --region eu-north-1 \
  --filters 'Name=ip-address,Values=13.60.92.37' \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,PublicIpAddress]' \
  --output table

# Start instance if stopped
aws ec2 start-instances \
  --region eu-north-1 \
  --instance-ids i-xxxxxxxxx

# Check security groups
aws ec2 describe-instances \
  --region eu-north-1 \
  --filters 'Name=ip-address,Values=13.60.92.37' \
  --query 'Reservations[*].Instances[*].SecurityGroups[*].[GroupId,GroupName]' \
  --output table
```

## 🆘 Emergency Deployment (If Instance is Broken)

If the instance is completely broken, you can:

### Option A: Create New Instance

1. **Launch new EC2 instance**:
   - AMI: Amazon Linux 2023
   - Instance type: t3.medium or larger
   - Key pair: Use your existing `map-hms-key.pem`
   - Security group: Allow SSH (22), HTTP (80), HTTPS (443)

2. **Update DNS/IP**:
   - Update your application URL to new IP
   - Update security groups for RDS/Redis to allow new instance

### Option B: Use AWS Elastic Beanstalk

1. **Create Elastic Beanstalk application**:
   - Platform: PHP
   - Upload your code as ZIP file
   - Configure environment variables

### Option C: Use AWS App Runner

1. **Create App Runner service**:
   - Source: GitHub repository
   - Runtime: PHP
   - Configure environment variables

## 📋 Quick Checklist

- [ ] EC2 instance is running
- [ ] Security group allows SSH (port 22)
- [ ] Security group allows HTTP (port 80)
- [ ] Instance has public IP
- [ ] PEM file has correct permissions (400)
- [ ] Can ping the instance
- [ ] Can connect via SSH
- [ ] Deployment files uploaded
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Application accessible via browser

## 🎯 Next Steps

1. **Fix the EC2 instance** (check AWS Console)
2. **Test SSH connection** using the troubleshooting script
3. **Upload deployment files** using the upload script
4. **Run deployment** using the deployment script
5. **Verify application** is working

## 📞 Support Commands

```bash
# Test connection
./troubleshoot-ssh.sh

# Upload files
./upload-to-aws.sh

# Deploy application
./deploy-aws.sh

# Health check
./aws-health-check.sh
```

---

**Status**: EC2 instance needs to be checked and fixed in AWS Console  
**Priority**: High - Instance connectivity issue  
**Next Action**: Check AWS Console for instance status and security groups



