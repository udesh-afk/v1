# MAP-HMS AWS Deployment Guide

## 🚀 Quick Start

Your colleague has deployed MAP-HMS on AWS with the following infrastructure:
- **EC2 Instance**: `13.60.92.37` (eu-north-1)
- **RDS Aurora PostgreSQL**: `map-hms-db.cluster-c9iwqm6g8hmt.eu-north-1.rds.amazonaws.com`
- **ElastiCache Redis**: `clustercfg.map-hms-redis.53gilo.eun1.cache.amazonaws.com`
- **S3 Bucket**: `map-hms-files`

## 📋 Step-by-Step Deployment

### Step 1: Connect to Your EC2 Instance

```bash
# Use your PEM key file to connect
ssh -i "map-hms-key.pem" ec2-user@13.60.92.37
```

### Step 2: Upload Deployment Files

Upload these files to your EC2 instance:
- `deploy-aws.sh` - Main deployment script
- `aws-health-check.sh` - Health check and troubleshooting script
- `aws-env-config.txt` - Environment configuration

### Step 3: Run the Deployment Script

```bash
# Navigate to your project directory (usually /var/www/html or /home/ec2-user/map-hms)
cd /var/www/html  # or wherever your project is located

# Make scripts executable
chmod +x deploy-aws.sh
chmod +x aws-health-check.sh

# Run the deployment script
./deploy-aws.sh
```

### Step 4: Configure Environment Variables

Copy the contents of `aws-env-config.txt` to your `.env` file:

```bash
# Copy the AWS configuration
cp aws-env-config.txt .env

# Or manually edit the .env file
nano .env
```

### Step 5: Run Health Check

```bash
# Run comprehensive health check
./aws-health-check.sh
```

## 🔧 Manual Configuration (If Needed)

### Database Setup
```bash
# Test database connection
php artisan tinker --execute="DB::connection()->getPdo();"

# Run migrations
php artisan migrate --force

# Seed database
php artisan db:seed --force
```

### Redis Setup
```bash
# Test Redis connection
php artisan tinker --execute="Redis::ping();"
```

### S3 Setup
```bash
# Test S3 connection
php artisan tinker --execute="Storage::disk('s3')->put('test.txt', 'test');"
```

### File Permissions
```bash
# Fix file permissions
sudo chown -R apache:apache storage/
sudo chown -R apache:apache bootstrap/cache/
sudo chmod -R 775 storage/
sudo chmod -R 775 bootstrap/cache/
```

### Web Server Configuration
```bash
# Restart web server
sudo systemctl restart httpd
sudo systemctl restart php-fpm

# Enable services to start on boot
sudo systemctl enable httpd
sudo systemctl enable php-fpm
```

## 🌐 Access Your Application

After successful deployment:
- **Main Application**: http://13.60.92.37
- **Admin Panel**: http://13.60.92.37/admin
- **API Health**: http://13.60.92.37/api/health

## 🚨 Troubleshooting

### Common Issues and Solutions

1. **Database Connection Failed**
   - Check RDS security groups allow connections from EC2
   - Verify database credentials in `.env`
   - Ensure database is in the same VPC as EC2

2. **Redis Connection Failed**
   - Check ElastiCache security groups
   - Verify Redis cluster endpoint
   - Ensure Redis is accessible from EC2

3. **S3 Upload Failed**
   - Verify IAM permissions for access key
   - Check S3 bucket CORS configuration
   - Ensure bucket exists in eu-north-1 region

4. **Permission Denied Errors**
   - Run: `sudo chown -R apache:apache storage/ bootstrap/cache/`
   - Run: `sudo chmod -R 775 storage/ bootstrap/cache/`

5. **Web Server Not Responding**
   - Check if Apache/Nginx is running: `sudo systemctl status httpd`
   - Check if PHP-FPM is running: `sudo systemctl status php-fpm`
   - Check logs: `sudo tail -f /var/log/httpd/error_log`

### Log Files to Check

```bash
# Laravel application logs
tail -f storage/logs/laravel.log

# Web server logs
sudo tail -f /var/log/httpd/error_log
sudo tail -f /var/log/httpd/access_log

# System logs
sudo journalctl -u httpd -f
sudo journalctl -u php-fpm -f
```

## 🔒 Security Recommendations

1. **Enable HTTPS**
   ```bash
   # Install Let's Encrypt certificate
   sudo yum install -y certbot python3-certbot-apache
   sudo certbot --apache -d yourdomain.com
   ```

2. **Configure Firewall**
   ```bash
   # Allow only necessary ports
   sudo firewall-cmd --permanent --add-service=http
   sudo firewall-cmd --permanent --add-service=https
   sudo firewall-cmd --permanent --add-service=ssh
   sudo firewall-cmd --reload
   ```

3. **Update System**
   ```bash
   sudo yum update -y
   ```

4. **Change Default Passwords**
   - Change admin passwords
   - Rotate AWS access keys regularly

## 📊 Monitoring

### Health Check Commands
```bash
# Quick health check
curl http://13.60.92.37/healthz

# Detailed health check
./aws-health-check.sh

# Check system resources
htop
df -h
free -h
```

### Performance Monitoring
```bash
# Monitor web server performance
sudo tail -f /var/log/httpd/access_log | grep -v "healthz"

# Monitor application performance
tail -f storage/logs/laravel.log | grep -E "(slow|timeout|error)"
```

## 🆘 Emergency Recovery

If the application is completely broken:

1. **Restore from backup** (if available)
2. **Redeploy from scratch**:
   ```bash
   # Remove current installation
   sudo rm -rf /var/www/html/*
   
   # Re-upload project files
   # Run deployment script again
   ./deploy-aws.sh
   ```

3. **Contact support** with error logs

## 📞 Support

If you encounter issues:
1. Run the health check script: `./aws-health-check.sh`
2. Check the logs: `tail -f storage/logs/laravel.log`
3. Document the error messages
4. Contact your system administrator

---

**Created by**: AI Assistant  
**Date**: $(date)  
**Version**: 1.0



