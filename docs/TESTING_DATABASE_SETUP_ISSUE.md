# Testing Database Setup Issue - Student App 21 Points

## Issue: Database Role Connection Problem

**Date**: 2025-11-03  
**Status**: ⚠️ **Database Connection Issue Identified**

---

## 🔍 Problem Identified

### Issue
- **Error**: `FATAL: role "map" does not exist` when connecting from PHP/Laravel
- **Status**: User exists inside Docker container, but connection from Laravel fails
- **Root Cause**: Connection configuration mismatch between Docker container and Laravel/PHPUnit

### Observations
- ✅ Docker container is running and healthy
- ✅ User "map" exists and can connect inside container
- ✅ Database "map_hms_test" exists
- ❌ PHP/Laravel cannot connect using role "map"
- ❌ Tests fail with connection error

---

## 🔧 Solution Approaches

### Option 1: Use PHPUnit Environment Variables
PHPUnit uses its own environment configuration in `phpunit.xml`:
- **DB_CONNECTION**: pgsql
- **DB_DATABASE**: map_hms_test

**Note**: The phpunit.xml configuration takes precedence over exported environment variables.

### Option 2: Verify Container Port Mapping
The Docker container maps port 5432, but Laravel might be trying a different port.

### Option 3: Use Test Script
The project includes a test script (`scripts/dev/test-with-docker.sh`) that handles environment setup correctly.

---

## 📋 Recommended Solution

### Use the Provided Test Script

```bash
cd api/scripts/dev
./test-with-docker.sh
```

This script:
1. Starts PostgreSQL container
2. Waits for health check
3. Sets correct environment variables
4. Runs migrations
5. Executes tests

### Or Configure phpunit.xml

Update `phpunit.xml` if needed:
```xml
<env name="DB_CONNECTION" value="pgsql"/>
<env name="DB_HOST" value="127.0.0.1"/>
<env name="DB_PORT" value="5432"/>
<env name="DB_DATABASE" value="map_hms_test"/>
<env name="DB_USERNAME" value="map"/>
<env name="DB_PASSWORD" value="map"/>
```

---

## ✅ Current Status

### Preparation ✅ COMPLETE
- ✅ All code implemented
- ✅ Test files created
- ✅ Factory files created
- ✅ All syntax validated
- ✅ Documentation complete

### Database Setup ⚠️
- ✅ Docker container running
- ✅ Container healthy
- ⚠️ Connection configuration issue
- ⚠️ Tests ready (blocked by connection)

### Execution ⚠️
- ⚠️ Database initialization pending (connection issue)
- ⚠️ Test execution pending (needs DB)

---

## 🎯 Next Steps

1. **Use Test Script**: Run `./scripts/dev/test-with-docker.sh`
2. **Or Fix Connection**: Verify phpunit.xml configuration matches Docker setup
3. **Execute Tests**: Once connection works, run `php artisan test --filter=Student`

---

## 📝 Notes

### Docker Configuration
- **Container**: map-hms-pg
- **Image**: postgres:16
- **Port**: 5432
- **User**: map
- **Password**: map
- **Database**: map_hms_test

### Connection Details
- **Host**: 127.0.0.1
- **Port**: 5432
- **Database**: map_hms_test
- **Username**: map
- **Password**: map

---

**Document Created**: 2025-11-03  
**Status**: ⚠️ **CONNECTION ISSUE IDENTIFIED**  
**Resolution**: Use test script or verify phpunit.xml configuration

---

**Document End**

