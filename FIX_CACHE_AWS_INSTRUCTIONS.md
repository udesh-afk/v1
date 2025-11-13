# Fix Cache Configuration on AWS Production Server

## Overview
This guide will help you fix the "server configuration error" by updating the cache driver from `file` to `database` on the AWS production server.

## Prerequisites
- SSH access to AWS EC2 instance (`13.60.92.37`)
- SSH private key file (`.pem` file)
- User: `ec2-user`

## Quick Fix (Automated)

### Option 1: Using Bash Script (Linux/Mac/Git Bash)

```bash
# Make script executable
chmod +x fix_cache_aws.sh

# Run the script
./fix_cache_aws.sh
```

### Option 2: Using PowerShell Script (Windows)

```powershell
# Run the script
.\fix_cache_aws.ps1
```

### Option 3: Manual SSH Commands

If the scripts don't work, you can run these commands manually:

```bash
# 1. Connect to AWS server
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# 2. Navigate to project directory
cd /var/www/map-hms

# 3. Backup .env file
cp .env .env.backup.$(date +%Y%m%d_%H%M%S)

# 4. Update CACHE_STORE setting
sed -i 's/^CACHE_STORE=.*/CACHE_STORE=database/' .env || echo 'CACHE_STORE=database' >> .env

# 5. Verify the change
grep CACHE_STORE .env

# 6. Create cache table migration
sudo docker exec map-hms-app php artisan cache:table

# 7. Run migrations
sudo docker exec map-hms-app php artisan migrate --force

# 8. Clear all caches
sudo docker exec map-hms-app php artisan cache:clear
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan view:clear

# 9. Restart Docker container
sudo docker restart map-hms-app
```

## SSH Key Setup

If you don't have the SSH key configured:

1. **Place your `.pem` file** in one of these locations:
   - `../map-hms-key.pem` (relative to script location)
   - `map-hms-key.pem` (current directory)
   - `~/.ssh/map-hms-key.pem` (home directory)

2. **Set correct permissions** (Linux/Mac):
   ```bash
   chmod 400 map-hms-key.pem
   ```

3. **Test SSH connection**:
   ```bash
   ssh -i map-hms-key.pem ec2-user@13.60.92.37 "echo 'Connection successful'"
   ```

## What This Fix Does

1. ✅ Backs up the `.env` file
2. ✅ Changes `CACHE_STORE` from `file` to `database` in `.env`
3. ✅ Creates the cache table migration
4. ✅ Runs database migrations to create the cache table
5. ✅ Clears all Laravel caches
6. ✅ Restarts the Docker container to load new configuration

## Verification

After running the fix:

1. **Test login in mobile app** - The "server configuration error" should be resolved
2. **Check application logs** (if needed):
   ```bash
   ssh -i map-hms-key.pem ec2-user@13.60.92.37
   sudo docker logs map-hms-app --tail 50
   ```

3. **Verify cache configuration**:
   ```bash
   ssh -i map-hms-key.pem ec2-user@13.60.92.37
   cd /var/www/map-hms
   grep CACHE_STORE .env
   # Should show: CACHE_STORE=database
   ```

## Troubleshooting

### Error: "Permission denied (publickey)"
- Check SSH key permissions: `chmod 400 map-hms-key.pem`
- Verify key file location
- Test connection manually

### Error: "Project directory not found"
- The project should be at `/var/www/map-hms`
- Verify with: `ssh -i map-hms-key.pem ec2-user@13.60.92.37 "ls -la /var/www/map-hms"`

### Error: "Docker container not found"
- Check container name: `sudo docker ps`
- Update `DOCKER_CONTAINER` variable in script if different

### Cache still not working
- Restart Docker container: `sudo docker restart map-hms-app`
- Check Laravel logs: `sudo docker logs map-hms-app --tail 100`
- Verify cache table exists: `sudo docker exec map-hms-app php artisan tinker` then `DB::table('cache')->count()`

## Server Information

- **Server IP**: `13.60.92.37`
- **Domain**: `admin.mapservices.in`
- **SSH User**: `ec2-user`
- **Deployment Path**: `/var/www/map-hms`
- **Docker Container**: `map-hms-app`

## Support

If you encounter issues:
1. Check the error messages in the script output
2. Review Laravel logs: `sudo docker logs map-hms-app --tail 100`
3. Verify SSH connection works: `ssh -i map-hms-key.pem ec2-user@13.60.92.37`

