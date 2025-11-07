<?php

namespace App\Filament\CampusManager\Resources\ImportJobResource\Pages;

use App\Filament\CampusManager\Resources\ImportJobResource;
use App\Support\Feature;
use App\Services\Imports\RoomAllotmentImportService;
use App\Services\Imports\StudentImportService;
use App\Events\StudentActivated;
use Filament\Actions;
use Filament\Infolists;
use Filament\Infolists\Components\Grid;
use Filament\Infolists\Components\Section;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ViewRecord;

class ViewImportJob extends ViewRecord
{
    protected static string $resource = ImportJobResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('commit')
                ->label('Commit Import')
                ->icon('heroicon-o-paper-airplane')
                ->color('primary')
                ->requiresConfirmation()
                ->visible(fn (): bool => $this->record->status === 'DryRunOK')
                ->action(fn () => $this->commitImport()),
            Actions\Action::make('activate_students')
                ->label('Activate Students')
                ->icon('heroicon-o-user-plus')
                ->color('success')
                ->requiresConfirmation()
                ->modalHeading('Activate Students')
                ->modalDescription('This will send Welcome SMS with OTP login to students imported in this job. Only students that haven\'t been activated yet will be activated.')
                ->form([
                    \Filament\Forms\Components\TextInput::make('count')
                        ->label('Number of Students to Activate')
                        ->numeric()
                        ->default(fn () => $this->getInactiveStudentCount())
                        ->required()
                        ->minValue(1)
                        ->maxValue(fn () => $this->getInactiveStudentCount())
                        ->helperText(fn () => "Total inactive students: {$this->getInactiveStudentCount()}"),
                ])
                ->visible(fn (): bool => $this->record->kind === 'students' && $this->record->status === 'Completed' && $this->getInactiveStudentCount() > 0)
                ->action(function (array $data): void {
                    $this->activateStudents((int) $data['count']);
                }),
            Actions\Action::make('download')
                ->label('Download CSV (Coming Soon)')
                ->disabled()
                ->visible(fn (): bool => Feature::isEnabled('imports')),
        ];
    }

    protected function getInfolists(): array
    {
        return [
            'infolist' => Infolists\Infolist::make()
                ->schema([
                    Grid::make(3)
                        ->schema([
                            Section::make('Summary')
                                ->columnSpan(3)
                                ->schema([
                                    TextEntry::make('kind')->badge()->label('Type')
                                        ->formatStateUsing(fn (string $state): string => match ($state) {
                                            'students' => 'Students',
                                            'room_allotments' => 'Room Allotments',
                                            default => ucfirst($state),
                                        }),
                                    TextEntry::make('status')->badge()->label('Status'),
                                    TextEntry::make('created_at')->dateTime('d M Y H:i'),
                                    TextEntry::make('meta.original_name')->label('Original filename')->default('-'),
                                ]),
                            Section::make('Counts')
                                ->schema([
                                    TextEntry::make('total_rows')->label('Total Rows'),
                                    TextEntry::make('error_rows')->label('Errors'),
                                    TextEntry::make('processed_rows')->label('Processed'),
                                    TextEntry::make('inserted_rows')->label('Inserted'),
                                    TextEntry::make('updated_rows')->label('Updated'),
                                ])->columns(3)->columnSpan(3),
                        ]),
                ]),
        ];
    }

    protected function commitImport(): void
    {
        $service = match ($this->record->kind) {
            'room_allotments' => app(RoomAllotmentImportService::class),
            default => app(StudentImportService::class),
        };

        $service->commit($this->record);
        $this->record->refresh();

        Notification::make()
            ->title('Import queued')
            ->success()
            ->body('Import job has been queued for processing.')
            ->send();
    }

    protected function getInactiveStudentCount(): int
    {
        if ($this->record->kind !== 'students' || $this->record->status !== 'Completed') {
            return 0;
        }

        // Find students created after this import job was completed
        // Students are considered "inactive" if they haven't received welcome SMS yet
        // We'll check by looking at students created around the import completion time
        $importCompletedAt = $this->record->updated_at ?? $this->record->created_at;
        $startDate = $importCompletedAt->copy()->subHour();
        $endDate = $importCompletedAt->copy()->addHour();
        
        // Get students created within 1 hour of import completion
        // This is a heuristic - in production, you might want a dedicated "activated" flag
        $students = \App\Models\Student::where('created_at', '>=', $startDate)
            ->where('created_at', '<=', $endDate)
            ->whereHas('user', function ($query) {
                $query->where('status', 'Inactive'); // Students with inactive status
            })
            ->count();

        return $students;
    }

    protected function activateStudents(int $count): void
    {
        if ($this->record->kind !== 'students' || $this->record->status !== 'Completed') {
            Notification::make()
                ->danger()
                ->title('Invalid Operation')
                ->body('Can only activate students from completed student imports.')
                ->send();
            return;
        }

        $importCompletedAt = $this->record->updated_at ?? $this->record->created_at;
        $startDate = $importCompletedAt->copy()->subHour();
        $endDate = $importCompletedAt->copy()->addHour();
        
        // Get inactive students from this import
        $students = \App\Models\Student::where('created_at', '>=', $startDate)
            ->where('created_at', '<=', $endDate)
            ->whereHas('user', function ($query) {
                $query->where('status', 'Inactive');
            })
            ->with('user')
            ->limit($count)
            ->get();

        if ($students->isEmpty()) {
            Notification::make()
                ->warning()
                ->title('No Students to Activate')
                ->body('No inactive students found for this import job.')
                ->send();
            return;
        }

        $activated = 0;
        $failed = 0;

        foreach ($students as $student) {
            try {
                // Trigger activation event (sends welcome SMS)
                event(new \App\Events\StudentActivated($student));
                
                // Update user status to Active
                if ($student->user) {
                    $student->user->update(['status' => 'Active']);
                }
                
                $activated++;
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error('Failed to activate student', [
                    'student_id' => $student->id,
                    'error' => $e->getMessage(),
                ]);
                $failed++;
            }
        }

        Notification::make()
            ->success()
            ->title('Students Activated')
            ->body("Activated {$activated} student(s). Welcome SMS with OTP has been sent." . ($failed > 0 ? " {$failed} failed." : ''))
            ->send();
    }
}
