# Railway to AWS Migration Guide

**Version:** 1.0  
**Audience:** DevOps/Infrastructure Team  
**Estimated Migration Time:** 4-8 hours  
**Downtime Required:** 1-2 hours

---

## 📋 Overview

This guide covers migrating MAP-HMS from **Railway (demo/UAT)** to **AWS (production)** with minimal downtime and zero data loss.

### Migration Strategy

**Blue-Green Deployment:**
1. Build AWS infrastructure (parallel to Railway)
2. Sync data from Railway to AWS
3. Test AWS environment thoroughly
4. Cut over DNS/mobile apps
5. Keep Railway as fallback (24-48 hours)

---

## 🎯 Target AWS Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     AWS Account                          │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌────────────────────────────────────────────────┐    │
│  │  VPC (Multi-AZ)                                 │    │
│  │                                                  │    │
│  │  ┌──────────────┐      ┌──────────────┐       │    │
│  │  │ Public Subnet │      │ Public Subnet │       │    │
│  │  │  (AZ-A)       │      │  (AZ-B)       │       │    │
│  │  │               │      │               │       │    │
│  │  │   ALB         │      │   NAT GW      │       │    │
│  │  └──────────────┘      └──────────────┘       │    │
│  │                                                  │    │
│  │  ┌──────────────┐      ┌──────────────┐       │    │
│  │  │Private Subnet │      │Private Subnet │       │    │
│  │  │  (AZ-A)       │      │  (AZ-B)       │       │    │
│  │  │               │      │               │       │    │
│  │  │  EC2/ECS      │      │  EC2/ECS      │       │    │
│  │  │  Laravel API  │      │  Laravel API  │       │    │
│  │  └──────────────┘      └──────────────┘       │    │
│  │                                                  │    │
│  │  ┌──────────────────────────────────────────┐  │    │
│  │  │        RDS PostgreSQL (Multi-AZ)          │  │    │
│  │  │        Primary + Standby Replica          │  │    │
│  │  └──────────────────────────────────────────┘  │    │
│  │                                                  │    │
│  │  ┌──────────────────────────────────────────┐  │    │
│  │  │     ElastiCache Redis (Multi-AZ)          │  │    │
│  │  │     Primary + Replica                     │  │    │
│  │  └──────────────────────────────────────────┘  │    │
│  │                                                  │    │
│  └────────────────────────────────────────────────┘    │
│                                                           │
│  ┌────────────────────────────────────────────────┐    │
│  │  S3 Bucket (map-hms-production)                 │    │
│  │  - Versioning enabled                           │    │
│  │  - Lifecycle policies                           │    │
│  └────────────────────────────────────────────────┘    │
│                                                           │
│  ┌────────────────────────────────────────────────┐    │
│  │  CloudFront CDN (S3 + Assets)                   │    │
│  └────────────────────────────────────────────────┘    │
│                                                           │
│  ┌────────────────────────────────────────────────┐    │
│  │  Route 53 (DNS Management)                      │    │
│  └────────────────────────────────────────────────┘    │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Migration Phases

### Phase 1: AWS Infrastructure Setup (2-3 hours)

#### 1.1 Create VPC and Networking

```bash
# Using AWS CLI or Terraform

# Create VPC
aws ec2 create-vpc \
  --cidr-block 10.0.0.0/16 \
  --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=map-hms-prod}]'

# Create subnets (2 public, 2 private across 2 AZs)
# Create Internet Gateway
# Create NAT Gateways
# Create Route Tables
```

**Terraform Alternative:**
```hcl
# See infrastructure/terraform/vpc.tf (create this)
module "vpc" {
  source = "terraform-aws-modules/vpc/aws"
  
  name = "map-hms-prod"
  cidr = "10.0.0.0/16"
  
  azs             = ["ap-south-1a", "ap-south-1b"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]
  
  enable_nat_gateway = true
  single_nat_gateway = false  # Multi-AZ
  enable_dns_hostnames = true
}
```

#### 1.2 Create RDS PostgreSQL

```bash
# Create DB subnet group
aws rds create-db-subnet-group \
  --db-subnet-group-name map-hms-db-subnet \
  --db-subnet-group-description "MAP-HMS DB Subnets" \
  --subnet-ids subnet-xxxxx subnet-yyyyy

# Create RDS instance (Multi-AZ)
aws rds create-db-instance \
  --db-instance-identifier map-hms-prod \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.4 \
  --master-username dbadmin \
  --master-user-password 'YOUR_SECURE_PASSWORD' \
  --allocated-storage 100 \
  --storage-type gp3 \
  --multi-az \
  --db-subnet-group-name map-hms-db-subnet \
  --vpc-security-group-ids sg-xxxxx \
  --backup-retention-period 7 \
  --preferred-backup-window "03:00-04:00" \
  --preferred-maintenance-window "mon:04:00-mon:05:00" \
  --storage-encrypted \
  --enable-performance-insights
```

**Terraform:**
```hcl
resource "aws_db_instance" "map_hms" {
  identifier     = "map-hms-prod"
  engine         = "postgres"
  engine_version = "15.4"
  instance_class = "db.t3.medium"
  
  allocated_storage     = 100
  storage_type          = "gp3"
  storage_encrypted     = true
  
  multi_az              = true
  publicly_accessible   = false
  
  username = "dbadmin"
  password = var.db_password
  
  backup_retention_period = 7
  backup_window          = "03:00-04:00"
  maintenance_window     = "mon:04:00-mon:05:00"
  
  performance_insights_enabled = true
  
  tags = {
    Name        = "map-hms-prod"
    Environment = "production"
  }
}
```

#### 1.3 Create ElastiCache Redis

```bash
# Create subnet group
aws elasticache create-cache-subnet-group \
  --cache-subnet-group-name map-hms-redis-subnet \
  --cache-subnet-group-description "MAP-HMS Redis Subnets" \
  --subnet-ids subnet-xxxxx subnet-yyyyy

# Create Redis cluster (Multi-AZ)
aws elasticache create-replication-group \
  --replication-group-id map-hms-prod-redis \
  --replication-group-description "MAP-HMS Production Redis" \
  --engine redis \
  --engine-version 7.0 \
  --cache-node-type cache.t3.medium \
  --num-cache-clusters 2 \
  --automatic-failover-enabled \
  --cache-subnet-group-name map-hms-redis-subnet \
  --security-group-ids sg-xxxxx \
  --at-rest-encryption-enabled \
  --transit-encryption-enabled
```

#### 1.4 Create S3 Bucket

```bash
# Create production bucket
aws s3 mb s3://map-hms-production --region ap-south-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket map-hms-production \
  --versioning-configuration Status=Enabled

# Set lifecycle policies
aws s3api put-bucket-lifecycle-configuration \
  --bucket map-hms-production \
  --lifecycle-configuration file://s3-lifecycle.json

# Block public access
aws s3api put-public-access-block \
  --bucket map-hms-production \
  --public-access-block-configuration \
    "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

# Configure CORS
aws s3api put-bucket-cors \
  --bucket map-hms-production \
  --cors-configuration file://s3-cors.json
```

**s3-lifecycle.json:**
```json
{
  "Rules": [
    {
      "Id": "ArchiveOldUploads",
      "Status": "Enabled",
      "Transitions": [
        {
          "Days": 90,
          "StorageClass": "STANDARD_IA"
        },
        {
          "Days": 365,
          "StorageClass": "GLACIER"
        }
      ]
    }
  ]
}
```

#### 1.5 Create Application Load Balancer

```bash
# Create ALB
aws elbv2 create-load-balancer \
  --name map-hms-prod-alb \
  --subnets subnet-public-1 subnet-public-2 \
  --security-groups sg-alb \
  --scheme internet-facing \
  --type application \
  --ip-address-type ipv4

# Create target group
aws elbv2 create-target-group \
  --name map-hms-prod-tg \
  --protocol HTTP \
  --port 8080 \
  --vpc-id vpc-xxxxx \
  --health-check-path /api/health \
  --health-check-interval-seconds 30 \
  --healthy-threshold-count 2 \
  --unhealthy-threshold-count 3

# Create listener (HTTP → HTTPS redirect)
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTP \
  --port 80 \
  --default-actions Type=redirect,RedirectConfig={Protocol=HTTPS,Port=443,StatusCode=HTTP_301}

# Create HTTPS listener (requires SSL cert)
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTPS \
  --port 443 \
  --certificates CertificateArn=arn:aws:acm:... \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

---

### Phase 2: Deploy Application (1-2 hours)

#### Option A: EC2 Deployment (Simpler)

**Launch EC2 instances:**

```bash
# Create launch template
aws ec2 create-launch-template \
  --launch-template-name map-hms-prod \
  --version-description "MAP-HMS Production v1" \
  --launch-template-data file://launch-template.json

# Create Auto Scaling Group
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name map-hms-prod-asg \
  --launch-template LaunchTemplateName=map-hms-prod \
  --min-size 2 \
  --max-size 4 \
  --desired-capacity 2 \
  --target-group-arns arn:aws:elasticloadbalancing:... \
  --vpc-zone-identifier "subnet-private-1,subnet-private-2" \
  --health-check-type ELB \
  --health-check-grace-period 300
```

**User Data Script (launch-template.json):**

```bash
#!/bin/bash
set -e

# Install Docker
curl -fsSL https://get.docker.com | sh
systemctl start docker
systemctl enable docker

# Pull and run MAP-HMS container
docker pull your-registry/map-hms:latest

docker run -d \
  --name map-hms-api \
  --restart always \
  -p 8080:8080 \
  -e APP_KEY="${APP_KEY}" \
  -e DB_HOST="${RDS_ENDPOINT}" \
  -e REDIS_HOST="${REDIS_ENDPOINT}" \
  -e AWS_BUCKET="map-hms-production" \
  your-registry/map-hms:latest
```

#### Option B: ECS Fargate Deployment (Recommended)

**Create ECS Cluster:**

```bash
# Create cluster
aws ecs create-cluster --cluster-name map-hms-prod

# Create task definition
aws ecs register-task-definition --cli-input-json file://task-definition.json

# Create service
aws ecs create-service \
  --cluster map-hms-prod \
  --service-name map-hms-api \
  --task-definition map-hms-prod:1 \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-private-1,subnet-private-2],securityGroups=[sg-ecs],assignPublicIp=DISABLED}" \
  --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=map-hms-api,containerPort=8080" \
  --health-check-grace-period-seconds 60
```

**task-definition.json:**
```json
{
  "family": "map-hms-prod",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "containerDefinitions": [
    {
      "name": "map-hms-api",
      "image": "your-ecr-repo/map-hms:latest",
      "portMappings": [
        {
          "containerPort": 8080,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "APP_ENV", "value": "production"},
        {"name": "APP_DEBUG", "value": "false"}
      ],
      "secrets": [
        {"name": "APP_KEY", "valueFrom": "arn:aws:secretsmanager:..."},
        {"name": "DB_PASSWORD", "valueFrom": "arn:aws:secretsmanager:..."}
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/map-hms-prod",
          "awslogs-region": "ap-south-1",
          "awslogs-stream-prefix": "api"
        }
      }
    }
  ]
}
```

---

### Phase 3: Data Migration (1-2 hours)

#### 3.1 Export Data from Railway

```bash
# Connect to Railway PostgreSQL
railway run psql $DATABASE_URL

# Export all databases
pg_dumpall --clean --if-exists > railway-full-backup.sql

# Or export via Railway CLI
railway run "pg_dump > backup-$(date +%Y%m%d).sql"

# Download backup
railway download backup-20251013.sql
```

#### 3.2 Migrate Files from Railway S3 to AWS S3

```bash
# Sync S3 buckets
aws s3 sync s3://old-bucket s3://map-hms-production --region ap-south-1

# Verify file count
aws s3 ls s3://map-hms-production --recursive | wc -l
```

#### 3.3 Import Data to AWS RDS

```bash
# Get RDS endpoint
RDS_ENDPOINT=$(aws rds describe-db-instances \
  --db-instance-identifier map-hms-prod \
  --query 'DBInstances[0].Endpoint.Address' \
  --output text)

# Import data
psql -h $RDS_ENDPOINT \
     -U dbadmin \
     -d postgres \
     -f railway-full-backup.sql

# Verify tenant databases
psql -h $RDS_ENDPOINT -U dbadmin -c "\l"
```

#### 3.4 Verify Data Integrity

```bash
# Compare record counts
railway run "psql -c 'SELECT COUNT(*) FROM tenants;'"
# vs
psql -h $RDS_ENDPOINT -U dbadmin -c 'SELECT COUNT(*) FROM tenants;'

# Check tenant databases
psql -h $RDS_ENDPOINT -U dbadmin -c "
  SELECT tenant_id, database 
  FROM tenants 
  ORDER BY created_at;
"
```

---

### Phase 4: Testing & Validation (1 hour)

#### 4.1 Smoke Tests

```bash
# Health check
curl https://alb-endpoint.amazonaws.com/api/health

# Database connection
curl https://alb-endpoint.amazonaws.com/api/v1/auth/health

# S3 upload test
# (via Filament admin or API)
```

#### 4.2 Functional Tests

- [ ] Login to Filament admin
- [ ] Create test tenant
- [ ] Import students CSV
- [ ] Test mobile app login
- [ ] Test QR code generation
- [ ] Test file upload (S3)
- [ ] Test queue jobs (Horizon)
- [ ] Test scheduled tasks

#### 4.3 Performance Tests

```bash
# Load test with Apache Bench
ab -n 1000 -c 10 https://alb-endpoint.amazonaws.com/api/health

# Or use Artillery
artillery quick --count 100 --num 10 https://alb-endpoint.amazonaws.com/api/health
```

---

### Phase 5: Cutover (30 minutes)

#### 5.1 Pre-Cutover Checklist

- [ ] AWS infrastructure fully tested
- [ ] Data migration verified (100% integrity)
- [ ] All tests passing
- [ ] Monitoring configured
- [ ] Alerts configured
- [ ] Rollback plan documented
- [ ] Stakeholders notified

#### 5.2 Execute Cutover

**Step 1: Enable Maintenance Mode on Railway**

```bash
railway run php artisan down --message="Migrating to production infrastructure"
```

**Step 2: Final Data Sync**

```bash
# Export final changes from Railway
railway run "pg_dumpall > final-sync-$(date +%Y%m%d-%H%M%S).sql"

# Import to AWS
psql -h $RDS_ENDPOINT -U dbadmin -f final-sync-*.sql

# Sync S3 files
aws s3 sync s3://railway-bucket s3://map-hms-production
```

**Step 3: Update DNS**

```bash
# Create Route 53 hosted zone (if not exists)
aws route53 create-hosted-zone --name yourdomain.com

# Update A record to point to ALB
aws route53 change-resource-record-sets \
  --hosted-zone-id Z1234567890ABC \
  --change-batch file://dns-change.json
```

**dns-change.json:**
```json
{
  "Changes": [{
    "Action": "UPSERT",
    "ResourceRecordSet": {
      "Name": "api.yourdomain.com",
      "Type": "A",
      "AliasTarget": {
        "HostedZoneId": "Z1234567890",
        "DNSName": "map-hms-prod-alb-123456.ap-south-1.elb.amazonaws.com",
        "EvaluateTargetHealth": true
      }
    }
  }]
}
```

**Step 4: Update Mobile Apps**

Update `mobile/app.config.ts`:

```typescript
export default {
  extra: {
    apiUrl: 'https://api.yourdomain.com/api',  // New AWS endpoint
    // ... rest of config
  }
}
```

**Step 5: Publish Mobile Update**

```bash
cd mobile
npx expo publish  # For Expo users
# Or submit new builds to App/Play Store
```

**Step 6: Verify Cutover**

```bash
# Test DNS resolution
dig api.yourdomain.com

# Test API
curl https://api.yourdomain.com/api/health

# Monitor logs
aws logs tail /ecs/map-hms-prod --follow
```

**Step 7: Disable Railway (Keep as Fallback)**

```bash
# Keep Railway running for 24-48 hours
# Do NOT delete yet
```

---

### Phase 6: Post-Migration (24-48 hours)

#### 6.1 Monitoring

- [ ] Check CloudWatch metrics
- [ ] Review Sentry errors
- [ ] Monitor Horizon queue
- [ ] Check RDS performance insights
- [ ] Review ECS logs

#### 6.2 Cleanup (After 48 Hours)

```bash
# Delete Railway project (after confirming success)
railway down

# Remove Railway services
railway service delete --all

# Export final logs for audit
railway logs --tail 10000 > railway-final-logs.txt
```

---

## 🔧 Infrastructure as Code (Terraform)

**Complete Terraform setup:**

```bash
# Create infrastructure directory
mkdir -p infrastructure/terraform

# Initialize Terraform
cd infrastructure/terraform
terraform init

# Plan infrastructure
terraform plan -out=tfplan

# Apply (creates all AWS resources)
terraform apply tfplan
```

**Project structure:**
```
infrastructure/
└── terraform/
    ├── main.tf              # Provider config
    ├── vpc.tf               # VPC + networking
    ├── rds.tf               # PostgreSQL
    ├── elasticache.tf       # Redis
    ├── ecs.tf               # ECS cluster + service
    ├── alb.tf               # Load balancer
    ├── s3.tf                # S3 buckets
    ├── cloudfront.tf        # CDN
    ├── route53.tf           # DNS
    ├── iam.tf               # IAM roles
    ├── secrets.tf           # Secrets Manager
    ├── cloudwatch.tf        # Monitoring
    └── variables.tf         # Input variables
```

---

## 💰 Cost Comparison

| Component | Railway (UAT) | AWS (Production) |
|-----------|---------------|------------------|
| Compute | $10/month | $60/month (2x t3.medium) |
| Database | $8/month | $80/month (db.t3.medium Multi-AZ) |
| Redis | $5/month | $40/month (cache.t3.medium Multi-AZ) |
| Storage | $2/month | $10/month (S3 + CloudFront) |
| Load Balancer | Included | $20/month (ALB) |
| Data Transfer | Included | $10/month |
| **Total** | **~$25/month** | **~$220/month** |

**AWS Cost Optimization Tips:**
- Use Reserved Instances (save 30-50%)
- Enable Auto Scaling (scale down off-hours)
- Use S3 Intelligent Tiering
- Set up Cost Alerts

---

## 🐛 Rollback Plan

If migration fails:

**Step 1: Revert DNS**

```bash
# Point DNS back to Railway
aws route53 change-resource-record-sets --hosted-zone-id Z123 --change-batch file://dns-rollback.json
```

**Step 2: Re-enable Railway**

```bash
railway up
```

**Step 3: Notify Users**

```bash
# Send push notification about temporary issue
# Update mobile apps if needed
```

**Step 4: Debug AWS Issues**

- Check CloudWatch logs
- Review RDS connection
- Verify security groups
- Test ALB health checks

---

## ✅ Migration Checklist

### Pre-Migration
- [ ] AWS account configured
- [ ] Infrastructure provisioned (Terraform)
- [ ] SSL certificate issued (ACM)
- [ ] Environment variables configured
- [ ] IAM roles created
- [ ] Security groups configured
- [ ] Monitoring configured

### Migration
- [ ] Data exported from Railway
- [ ] Data imported to AWS RDS
- [ ] Files synced to AWS S3
- [ ] Data integrity verified
- [ ] Application deployed to ECS/EC2
- [ ] Health checks passing
- [ ] Smoke tests completed

### Cutover
- [ ] Maintenance mode enabled on Railway
- [ ] Final data sync completed
- [ ] DNS updated
- [ ] Mobile apps updated
- [ ] Cutover verified
- [ ] Monitoring active

### Post-Migration
- [ ] Railway kept as fallback (48h)
- [ ] All tests passing
- [ ] No critical errors
- [ ] Performance acceptable
- [ ] Railway decommissioned

---

## 📞 Support Contacts

- **AWS Support:** Premium Support Plan recommended
- **Database Migration:** AWS Database Migration Service
- **Architecture Review:** AWS Well-Architected Review

---

**Migration Guide Version:** 1.0  
**Last Updated:** October 2025  
**Maintained By:** MAP Infrastructure Team

**Previous:** [← Railway Deployment](./RAILWAY_DEPLOYMENT.md)

