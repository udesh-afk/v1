<?php

namespace App\Filament\Widgets\SuperAdmin;

use App\Support\Dashboard\KpisRepository;
use Filament\Widgets\ChartWidget;
use Illuminate\Support\Facades\Cache;

class AttendanceClosureChart extends ChartWidget
{
    protected static ?string $heading = 'Attendance Closure Trend (7 days)';

    protected static ?int $sort = 3;

    protected function getData(): array
    {
        $user = auth()->user();
        $tenantId = $user->tenant_id;
        
        $repo = app(KpisRepository::class);
        
        $cacheKey = 'dash:super:attendance:' . $tenantId;
        
        return Cache::remember($cacheKey, 300, function () use ($repo, $tenantId) {
            // Get daily attendance closure percentages for the last 7 days
            $data = $repo->attendanceClosure7dTrend($tenantId);
            
            return [
                'datasets' => [
                    [
                        'label' => 'Closure %',
                        'data' => $data['percentages'],
                        'backgroundColor' => 'rgba(59, 130, 246, 0.1)',
                        'borderColor' => 'rgb(59, 130, 246)',
                        'fill' => true,
                    ],
                ],
                'labels' => $data['dates'],
            ];
        });
    }

    protected function getType(): string
    {
        return 'line';
    }
}
