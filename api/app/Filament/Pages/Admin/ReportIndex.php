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
use Illuminate\Support\Facades\Storage;

class ReportIndex extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-document-chart-bar';

    protected static ?string $navigationLabel = 'Reports';

    protected static ?string $navigationGroup = 'Super Admin';

    protected static string $view = 'filament.pages.admin.report-index';

    public static function canAccess(): bool
    {
        return auth()->user()->hasRole('Super Admin') || 
               config('features.super_admin_reports', true);
    }

    public ?array $data = [];

    public $generateAction = false;

    public function mount(): void
    {
        $this->form->fill();
    }

    public function form(Form $form): Form
    {
        return $form
            ->schema([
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
                        $hostelIds = HostelScope::idsFor(auth()->user());
                        return \App\Models\Hostel::whereIn('id', $hostelIds)
                            ->pluck('name', 'id');
                    })
                    ->searchable()
                    ->placeholder('All Hostels'),
            ])
            ->statePath('data');
    }

    protected function getActions(): array
    {
        return [
            Action::make('generate')
                ->label('Generate Report')
                ->icon('heroicon-o-document-plus')
                ->color('primary')
                ->action('generateReport'),
        ];
    }

    public function generateReport(): void
    {
        $data = $this->form->getState();
        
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
        
        // Create report record
        $reportId = DB::table('reports')->insertGetId([
            'tenant_id' => auth()->user()->tenant_id,
            'name' => $data['report_name'],
            'params' => json_encode([
                'from_date' => $data['from_date'],
                'to_date' => $data['to_date'],
                'hostel_id' => $data['hostel_id'] ?? null,
            ]),
            'status' => 'queued',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        
        // Dispatch job
        GenerateReport::dispatch($reportId);
        
        Notification::make()
            ->title('Report queued')
            ->body('Your report is being generated. Check back in a few minutes.')
            ->success()
            ->send();
            
        $this->form->fill();
    }

    public function getReports()
    {
        return DB::table('reports')
            ->where('tenant_id', auth()->user()->tenant_id)
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get();
    }

    public function downloadReport(int $reportId): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $report = DB::table('reports')->find($reportId);
        
        if (!$report || $report->tenant_id !== auth()->user()->tenant_id) {
            abort(404);
        }
        
        if ($report->status !== 'done' || !$report->storage_path) {
            abort(404);
        }
        
        return Storage::download($report->storage_path);
    }
}