<?php

/**
 * Batch Update Models - Remove tenant_id
 * 
 * This script removes tenant_id from all model fillable arrays.
 */

$modelsDir = __DIR__ . '/app/Models';
$files = glob($modelsDir . '/*.php');

$updated = 0;
$skipped = 0;

foreach ($files as $file) {
    $content = file_get_contents($file);
    $originalContent = $content;
    
    // Skip if already updated or doesn't have tenant_id
    if (!str_contains($content, "'tenant_id'")) {
        $skipped++;
        continue;
    }
    
    // Skip Tenant and TenantLegacy models
    $basename = basename($file);
    if (in_array($basename, ['Tenant.php', 'TenantLegacy.php'])) {
        $skipped++;
        continue;
    }
    
    // Remove 'tenant_id' from fillable array (with comma)
    $content = preg_replace("/\s*'tenant_id',?\s*/", "\n        // 'tenant_id', // REMOVED - automatic isolation\n", $content);
    
    // Update tenant() relationship if exists
    if (str_contains($content, 'public function tenant(): BelongsTo')) {
        $content = preg_replace(
            '/public function tenant\(\): BelongsTo\s*\{[^}]+\}/',
            "/**\n     * Get the tenant this model belongs to.\n     * With database-per-tenant, tenant context is automatic.\n     */\n    public function tenant(): ?\App\Models\Tenant\n    {\n        return tenancy()->tenant;\n    }",
            $content
        );
    }
    
    if ($content !== $originalContent) {
        file_put_contents($file, $content);
        echo "✓ Updated: " . basename($file) . "\n";
        $updated++;
    } else {
        $skipped++;
    }
}

echo "\n";
echo "Summary:\n";
echo "  Updated: $updated models\n";
echo "  Skipped: $skipped models\n";
echo "\nDone!\n";

