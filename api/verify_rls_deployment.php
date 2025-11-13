<?php

// Quick verification script for RLS deployment
// Run: php artisan tinker < verify_rls_deployment.php

echo "🔍 Verifying RLS Deployment...\n\n";

// Check hostel_amenities table
$amenitiesColumns = DB::select("
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name = 'hostel_amenities' 
    AND column_name = 'tenant_id'
");

echo "1. Checking hostel_amenities table:\n";
if (count($amenitiesColumns) > 0) {
    echo "   ✅ tenant_id column exists\n";
} else {
    echo "   ❌ tenant_id column missing\n";
}

// Check hostel_modules table
$modulesColumns = DB::select("
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name = 'hostel_modules' 
    AND column_name = 'tenant_id'
");

echo "\n2. Checking hostel_modules table:\n";
if (count($modulesColumns) > 0) {
    echo "   ✅ tenant_id column exists\n";
} else {
    echo "   ❌ tenant_id column missing\n";
}

// Check for records without tenant_id
$amenitiesNull = DB::table('hostel_amenities')->whereNull('tenant_id')->count();
$modulesNull = DB::table('hostel_modules')->whereNull('tenant_id')->count();

echo "\n3. Checking for records without tenant_id:\n";
echo "   hostel_amenities: " . ($amenitiesNull == 0 ? "✅ All records have tenant_id" : "⚠️  Found {$amenitiesNull} records without tenant_id") . "\n";
echo "   hostel_modules: " . ($modulesNull == 0 ? "✅ All records have tenant_id" : "⚠️  Found {$modulesNull} records without tenant_id") . "\n";

// Check migration status
$migrations = DB::table('migrations')
    ->where('migration', 'like', '2025_11_05_%')
    ->orderBy('migration')
    ->get();

echo "\n4. Migration status:\n";
foreach ($migrations as $migration) {
    echo "   ✅ {$migration->migration}\n";
}

echo "\n✅ Verification completed!\n";











