<?php

/**
 * Fix Tenant Migrations - Remove tenant_id columns
 */

$tenantMigrationsDir = __DIR__ . '/database/migrations/tenant';
$files = glob($tenantMigrationsDir . '/*.php');

$updated = 0;

foreach ($files as $file) {
    $content = file_get_contents($file);
    $originalContent = $content;
    
    // Remove tenant_id foreign key lines
    $content = preg_replace("/\s*\\\$table->foreignId\('tenant_id'\)[^;]+;?\s*/", "\n            // tenant_id removed - automatic isolation by database\n", $content);
    
    // Remove tenant_id from indexes
    $content = preg_replace("/\\\$table->unique\(\['tenant_id',\s*'([^']+)'\]\);/", "$\\table->unique('$1'); // tenant_id removed from index", $content);
    $content = preg_replace("/\\\$table->index\(\['tenant_id',\s*'([^']+)'\]\);/", "$\\table->index('$1'); // tenant_id removed from index", $content);
    
    // Add comment at top of up() method
    if (!str_contains($content, '// NOTE: This migration runs on TENANT databases')) {
        $content = preg_replace(
            '/(public function up\(\): void\s*\{)/',
            "$1\n        // NOTE: This migration runs on TENANT databases\n        // NO tenant_id column needed - each tenant has own database!",
            $content
        );
    }
    
    if ($content !== $originalContent) {
        file_put_contents($file, $content);
        echo "✓ Fixed: " . basename($file) . "\n";
        $updated++;
    }
}

echo "\n";
echo "Summary:\n";
echo "  Fixed: $updated tenant migrations\n";
echo "\nDone!\n";

