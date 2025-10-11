<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class ListAdminNavigation extends Command
{
    protected $signature = 'admin:list-nav {email=admin@map.dev}';
    protected $description = 'List navigation items visible to a Super Admin user';

    public function handle()
    {
        $user = User::where('email', $this->argument('email'))->first();

        if (!$user) {
            $this->error("User not found!");
            return 1;
        }

        $this->info("User: {$user->name}");
        $this->info("Email: {$user->email}");
        $this->info("Tenant ID: " . ($user->tenant_id ?? 'NULL'));
        $this->info("Has Super Admin role: " . ($user->hasRole('Super Admin') ? 'Yes' : 'No'));
        $this->newLine();

        // Check feature flags
        $this->info("Feature Flags:");
        $this->line("  super_admin_staff_mgmt: " . (config('features.super_admin_staff_mgmt') ? 'true' : 'false'));
        $this->line("  super_admin_reports: " . (config('features.super_admin_reports') ? 'true' : 'false'));
        $this->newLine();

        // Simulate login
        auth()->login($user);

        $this->info("Expected Navigation Items:");
        $this->line("=".str_repeat("=", 50));
        
        $resources = [
            ['class' => 'App\Filament\Resources\Admin\TenantResource', 'label' => 'Tenants', 'group' => 'Tenant Management'],
            ['class' => 'App\Filament\Resources\Admin\CampusResource', 'label' => 'Campuses', 'group' => 'Tenant Management'],
            ['class' => 'App\Filament\Resources\Admin\HostelResource', 'label' => 'Hostels', 'group' => 'Tenant Management'],
            ['class' => 'App\Filament\Resources\Admin\CampusViewResource', 'label' => 'All Campuses', 'group' => 'Cross-Tenant View'],
            ['class' => 'App\Filament\Resources\Admin\HostelViewResource', 'label' => 'All Hostels', 'group' => 'Cross-Tenant View'],
            ['class' => 'App\Filament\Resources\Admin\StudentViewResource', 'label' => 'All Students', 'group' => 'Cross-Tenant View'],
            ['class' => 'App\Filament\Resources\Admin\StaffUserResource', 'label' => 'Staff Users', 'group' => 'Staff Management'],
        ];

        $pages = [
            ['class' => 'App\Filament\Pages\Admin\OnboardingWizard', 'label' => 'Onboarding Wizard', 'group' => 'Onboarding'],
            ['class' => 'App\Filament\Pages\Admin\ReportIndex', 'label' => 'Reports', 'group' => 'Super Admin'],
        ];

        foreach ($resources as $resource) {
            if (!class_exists($resource['class'])) {
                $this->warn("✗ {$resource['label']} - Class not found");
                continue;
            }

            try {
                // Check canAccess without calling Filament panel methods
                $reflection = new \ReflectionClass($resource['class']);
                if ($reflection->hasMethod('canAccess')) {
                    $method = $reflection->getMethod('canAccess');
                    $code = file_get_contents($reflection->getFileName());
                    
                    // Extract canAccess method code
                    preg_match('/public static function canAccess\(\):.*?\{(.*?)\}/s', $code, $matches);
                    $methodCode = $matches[1] ?? '';
                    
                    $this->line("✓ {$resource['label']} ({$resource['group']})");
                    $this->line("    Access check: " . trim($methodCode));
                } else {
                    $this->line("✓ {$resource['label']} ({$resource['group']}) - No access restrictions");
                }
            } catch (\Exception $e) {
                $this->error("✗ {$resource['label']} - Error: " . $e->getMessage());
            }
        }

        $this->newLine();
        $this->info("Pages:");
        foreach ($pages as $page) {
            if (!class_exists($page['class'])) {
                $this->warn("✗ {$page['label']} - Class not found");
                continue;
            }

            try {
                $reflection = new \ReflectionClass($page['class']);
                if ($reflection->hasMethod('canAccess')) {
                    $method = $reflection->getMethod('canAccess');
                    $code = file_get_contents($reflection->getFileName());
                    
                    // Extract canAccess method code
                    preg_match('/public static function canAccess\(\):.*?\{(.*?)\}/s', $code, $matches);
                    $methodCode = $matches[1] ?? '';
                    
                    $this->line("✓ {$page['label']} ({$page['group']})");
                    $this->line("    Access check: " . trim($methodCode));
                } else {
                    $this->line("✓ {$page['label']} ({$page['group']}) - No access restrictions");
                }
            } catch (\Exception $e) {
                $this->error("✗ {$page['label']} - Error: " . $e->getMessage());
            }
        }

        return 0;
    }
}

