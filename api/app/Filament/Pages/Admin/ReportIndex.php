<?php

namespace App\Filament\Pages\Admin;

use App\Jobs\GenerateReport;
use App\Services\Reports\Reports;
use App\Support\HostelScope;
use Filament\Actions\Action;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ReportIndex extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-document-chart-bar';

    protected static ?string $navigationLabel = 'Reports';

    protected static ?string $navigationGroup = 'Super Admin';

    protected static string $view = 'filament.pages.admin.report-index';

    public static function canAccess(): bool
    {
        // Enable reports feature - check both config and database settings
        $featureEnabled = config('features.super_admin_reports', true);
        try {
            $dbSetting = \App\Models\SystemSetting::get('feature_flags.super_admin_reports', $featureEnabled);
            $featureEnabled = filter_var($dbSetting, FILTER_VALIDATE_BOOLEAN);
        } catch (\Exception $e) {
            // Fallback to config if database not available
        }
        
        return auth()->user()->hasRole('Super Admin') && $featureEnabled;
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('generate')
                ->label('Generate Report')
                ->icon('heroicon-o-document-plus')
                ->color('primary')
                ->form([
                    Forms\Components\Select::make('report_name')
                        ->label('Report Type')
                        ->options(function () {
                            $reports = Reports::getAvailableReports();
                            return array_combine($reports, $reports);
                        })
                        ->required()
                        ->searchable(),
                        
                    Forms\Components\DatePicker::make('from_date')
                        ->label('From Date')
                        ->required()
                        ->default(now()->subDays(30)->format('Y-m-d')),
                        
                    Forms\Components\DatePicker::make('to_date')
                        ->label('To Date')
                        ->required()
                        ->default(now()->format('Y-m-d')),
                        
                    Forms\Components\Select::make('hostel_id')
                        ->label('Hostel Filter')
                        ->options(function () {
                            $user = auth()->user();
                            
                            // Super Admin sees all hostels
                            if (!$user->tenant_id) {
                                return \App\Models\Hostel::pluck('name', 'id');
                            }
                            
                            // Tenant users see only their hostels
                            $hostelIds = HostelScope::idsFor($user);
                            return \App\Models\Hostel::whereIn('id', $hostelIds)
                                ->pluck('name', 'id');
                        })
                        ->searchable()
                        ->placeholder('All Hostels'),
                ])
                ->action(function (array $data) {
                    $this->generateReportFromAction($data);
                }),
        ];
    }

    public function generateReportFromAction(array $data): void
    {
        try {
            // Validate date range (max 90 days)
            $fromDate = \Carbon\Carbon::parse($data['from_date']);
            $toDate = \Carbon\Carbon::parse($data['to_date']);
            
            if ($fromDate->diffInDays($toDate) > 90) {
                Notification::make()
                    ->title('Date range too large')
                    ->body('Maximum 90 days allowed')
                    ->danger()
                    ->send();
                return;
            }
            
            // Validate report name
            if (empty($data['report_name'])) {
                Notification::make()
                    ->title('Report name required')
                    ->body('Please select a report type')
                    ->danger()
                    ->send();
                return;
            }
            
            // Check if Reports service has the report
            if (!in_array($data['report_name'], Reports::getAvailableReports())) {
                Notification::make()
                    ->title('Invalid report type')
                    ->body('The selected report type is not available')
                    ->danger()
                    ->send();
                return;
            }
            
            // Create report record with proper error handling
            $reportData = [
                'name' => $data['report_name'],
                'params' => json_encode([
                    'from_date' => $data['from_date'],
                    'to_date' => $data['to_date'],
                    'hostel_id' => $data['hostel_id'] ?? null,
                ]),
                'status' => 'queued',
                'created_at' => now(),
                'updated_at' => now(),
            ];
            
            if (auth()->user()->tenant_id) {
                $reportData['tenant_id'] = auth()->user()->tenant_id;
            }
            
            $reportId = DB::table('reports')->insertGetId($reportData);
            
            if (!$reportId) {
                throw new \Exception('Failed to create report record');
            }
            
            // Dispatch job
            GenerateReport::dispatch($reportId);
            
            Notification::make()
                ->title('Report queued')
                ->body('Your report is being generated. Check back in a few minutes.')
                ->success()
                ->send();
                
        } catch (\Exception $e) {
            Log::error('Report generation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'data' => $data,
            ]);
            
            Notification::make()
                ->title('Report generation failed')
                ->body('An error occurred while generating the report. Please try again or contact support.')
                ->danger()
                ->send();
        }
    }

    public function getReports()
    {
        $query = DB::table('reports');
        
        // If user has tenant_id, scope to that tenant only
        // Super Admin (no tenant_id) sees all reports
        if (auth()->user()->tenant_id) {
            $query->where('tenant_id', auth()->user()->tenant_id);
        }
        
        return $query->orderBy('created_at', 'desc')
            ->limit(20)
            ->get();
    }

    public function downloadReport(int $reportId): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $report = DB::table('reports')->find($reportId);
        
        // Check access: either Super Admin (no tenant_id) or matching tenant_id
        $hasAccess = !$report ? false : (
            !auth()->user()->tenant_id || // Super Admin can access all
            $report->tenant_id === auth()->user()->tenant_id // Tenant user sees their reports only
        );
        
        if (!$hasAccess) {
            abort(404);
        }
        
        if ($report->status !== 'done' || !$report->storage_path) {
            abort(404);
        }
        
        return Storage::download($report->storage_path);
    }
}