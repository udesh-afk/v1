# 🚀 Deployment Guide: Room Visualization Fix

## Problem
The `room-visualization.blade.php` view was using non-existent `<x-filament::select>` components, causing:
```
InvalidArgumentException - Unable to locate a class or view for component [filament::select]
```

## Solution Applied
✅ Replaced `<x-filament::select>` with native HTML `<select>` elements that work with Livewire.

## Deployment Steps

### Option 1: Quick Fix (If file is already on server)

**SSH into the production server and run:**

```bash
# Navigate to project directory
cd /var/www/map-hms  # or your project path

# Clear view cache
php artisan view:clear

# Clear all caches (recommended)
php artisan optimize:clear
```

### Option 2: Using the Cache Clear Script

**On the production server:**

```bash
# Copy the script to server (if not already there)
# Then run:
bash /path/to/clear_view_cache.sh
```

### Option 3: Full Deployment (If file needs to be updated)

**1. Ensure the fix is committed:**
```bash
git add resources/views/filament/campus-manager/pages/room-visualization.blade.php
git commit -m "Fix: Replace filament::select with native HTML select in room-visualization"
git push origin main
```

**2. On the production server:**
```bash
cd /var/www/map-hms
git pull origin main
php artisan view:clear
php artisan optimize:clear
```

### Option 4: Manual File Update

**If you need to manually update the file on the server:**

1. **SSH into the server**
2. **Edit the file:**
   ```bash
   nano /var/www/map-hms/resources/views/filament/campus-manager/pages/room-visualization.blade.php
   ```
3. **Replace the select components** (lines 5-17 and 11-16) with the native HTML version
4. **Save and clear cache:**
   ```bash
   php artisan view:clear
   ```

## Verification

After deployment, test the page:
- **URL:** https://ktc.doceframework.com/campus-manager/room-visualization
- **Expected:** Page loads without errors, shows hostel and floor filters

## File Location

**Local:** `mapmars/api/resources/views/filament/campus-manager/pages/room-visualization.blade.php`  
**Server:** `/var/www/map-hms/resources/views/filament/campus-manager/pages/room-visualization.blade.php`

## What Changed

**Before (❌ Broken):**
```blade
<x-filament::select
    wire:model.live="selectedHostel"
    :options="$this->getHostels()"
    placeholder="All Hostels"
    label="Filter by Hostel"
/>
```

**After (✅ Fixed):**
```blade
<select
    wire:model.live="selectedHostel"
    class="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500"
>
    <option value="">All Hostels</option>
    @foreach($this->getHostels() as $id => $name)
        <option value="{{ $id }}">{{ $name }}</option>
    @endforeach
</select>
```

## Quick Command Reference

```bash
# Clear view cache only
php artisan view:clear

# Clear all caches
php artisan optimize:clear

# Restart PHP-FPM (if needed)
sudo systemctl restart php8.3-fpm

# Restart Nginx (if needed)
sudo systemctl restart nginx
```

