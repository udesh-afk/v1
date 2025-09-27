<?php

namespace App\Filament\CampusManager\Resources\ImportJobResource\Pages;

use App\Filament\CampusManager\Resources\ImportJobResource;
use App\Services\Imports\RoomAllotmentImportService;
use App\Services\Imports\StudentImportService;
use Filament\Forms;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class StartImport extends Page implements Forms\Contracts\HasForms
{
    use Forms\Concerns\InteractsWithForms;

    protected static ?string $navigationIcon = 'heroicon-o-arrow-down-tray';

    protected static ?string $navigationLabel = 'Upload CSV';

    protected static ?string $navigationGroup = 'Imports';

    protected static ?int $navigationSort = 10;

    protected static string $resource = ImportJobResource::class;

    protected static string $view = 'filament.campus-manager.pages.imports.start-import';

    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill([
            'kind' => 'students',
        ]);
    }

    protected function getForms(): array
    {
        return [
            'form' => $this->makeForm()
                ->schema([
                    Forms\Components\Select::make('kind')
                        ->label('Import type')
                        ->options([
                            'students' => 'Students',
                            'room_allotments' => 'Room Allotments',
                        ])
                        ->required(),
                    Forms\Components\FileUpload::make('file')
                        ->label('CSV file')
                        ->acceptedFileTypes(['text/plain', 'text/csv', 'application/csv'])
                        ->required()
                        ->disk('local')
                        ->directory('imports/uploads')
                        ->visibility('private'),
                ])
                ->statePath('data'),
        ];
    }

    public function submit(): void
    {
        $state = $this->form->getState();

        /** @var string|null $path */
        $path = Arr::get($state, 'file');

        if (! $path || ! Storage::disk('local')->exists($path)) {
            Notification::make()
                ->title('Please upload a CSV file before submitting.')
                ->danger()
                ->send();

            return;
        }

        $fullPath = Storage::disk('local')->path($path);

        $uploadedFile = new UploadedFile(
            $fullPath,
            basename($fullPath),
            'text/csv',
            null,
            true
        );

        $service = match ($state['kind']) {
            'room_allotments' => app(RoomAllotmentImportService::class),
            default => app(StudentImportService::class),
        };

        $job = $service->dryRun(['file' => $uploadedFile]);

        Notification::make()
            ->title('Dry run completed')
            ->success()
            ->body('Review the results before committing the import.')
            ->send();

        $this->redirect(ImportJobResource::getUrl('view', ['record' => $job]));
    }

    public static function shouldRegisterNavigation(): bool
    {
        $user = Auth::user();

        return $user !== null && $user->hasAnyRole(['Campus Manager']);
    }
}
