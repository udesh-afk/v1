<?php

namespace App\Filament\CampusManager\Widgets\CampusManager;

use App\Models\Domain\OutPass\OutPass;
use App\Models\Hostel;
use App\Models\Student;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Date;

class StatsOverview extends BaseWidget
{
    protected function getStats(): array
    {
        $tenantId = Auth::user()?->tenant_id;

        $hostelCount = Hostel::query()
            ->where('tenant_id', $tenantId)
            ->count();

        $studentCount = Student::query()
            ->where('tenant_id', $tenantId)
            ->count();

        $pendingOvernight = OutPass::query()
            ->where('tenant_id', $tenantId)
            ->where('overnight', true)
            ->where('status', 'pending')
            ->whereDate('requested_at', Date::today())
            ->count();

        return [
            Stat::make('Active Hostels', number_format($hostelCount))
                ->description('Managed under your campuses')
                ->color('primary'),
            Stat::make('Resident Students', number_format($studentCount))
                ->description('Across your hostels')
                ->color('success'),
            Stat::make('Overnight Requests', number_format($pendingOvernight))
                ->description('Pending today')
                ->color($pendingOvernight > 0 ? 'warning' : 'success'),
        ];
    }
}
