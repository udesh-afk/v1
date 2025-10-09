<?php

namespace App\Filament\Pages\Admin;

use App\Models\OnboardingWizard as WizardModel;
use App\Services\Onboarding\OnboardingWizardService;
use App\Services\Onboarding\ReadyCheckService;
use Filament\Actions;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Validator;

class OnboardingWizard extends Page
{
    use AuthorizesRequests;

    protected static ?string $navigationIcon = 'heroicon-o-rocket-launch';

    protected static string $view = 'filament.pages.admin.onboarding-wizard';

    protected static ?string $navigationGroup = 'Onboarding';

    protected static ?int $navigationSort = 1;

    protected static ?string $navigationLabel = 'Onboarding Wizard';

    public ?WizardModel $wizardRecord = null;

    public array $tenant = [];

    public array $campus = [];

    public array $hostel = [];

    public array $staff = [];

    public static function shouldRegisterNavigation(): bool
    {
        return auth()->user()?->can('viewAny', WizardModel::class) ?? false;
    }

    public function mount(OnboardingWizardService $service): void
    {
        $this->authorize('viewAny', WizardModel::class);

        $this->wizardRecord = WizardModel::query()->latest()->first() ?? $service->start();

        $this->refreshWizardState();
    }

    protected function getForms(): array
    {
        return [
            'tenantForm' => $this->makeTenantForm(),
            'campusForm' => $this->makeCampusForm(),
            'hostelForm' => $this->makeHostelForm(),
            'staffForm' => $this->makeStaffForm(),
        ];
    }

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('save')
                ->label('Save Progress')
                ->color('primary')
                ->action(fn (OnboardingWizardService $service, ReadyCheckService $ready) => $this->save($service, $ready))
                ->visible(fn (): bool => ! $this->isCompleted()),
            Actions\Action::make('ready_check')
                ->label('Run Ready Check')
                ->color('secondary')
                ->icon('heroicon-o-check-circle')
                ->action(fn (ReadyCheckService $service) => $this->refreshReadyCheck($service)),
            Actions\Action::make('provision')
                ->label('Provision Tenant')
                ->color('success')
                ->requiresConfirmation()
                ->disabled(fn (): bool => $this->isCompleted() || ! $this->hasProvisionPayload())
                ->action(fn (OnboardingWizardService $service, ReadyCheckService $ready) => $this->provision($service, $ready))
                ->visible(fn (): bool => $this->wizardRecord?->status !== 'completed'),
        ];
    }

    protected function makeTenantForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('Tenant')
                    ->schema([
                        TextInput::make('tenant.name')
                            ->label('Tenant Name')
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('tenant.code')
                            ->label('Tenant Code')
                            ->required()
                            ->disabled($this->isCompleted()),
                    ]),
            ])
            ->statePath('tenant');
    }

    protected function makeCampusForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('Campus')
                    ->schema([
                        TextInput::make('campus.name')
                            ->label('Campus Name')
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('campus.code')
                            ->label('Campus Code')
                            ->required()
                            ->disabled($this->isCompleted()),
                    ]),
            ])
            ->statePath('campus');
    }

    protected function makeHostelForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('Hostel')
                    ->schema([
                        TextInput::make('hostel.name')
                            ->required()
                            ->disabled($this->isCompleted()),
                        Select::make('hostel.gender_mode')
                            ->options([
                                'Male' => 'Male',
                                'Female' => 'Female',
                                'Coed' => 'Coed',
                            ])
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('hostel.code')
                            ->label('Hostel Code')
                            ->required()
                            ->disabled($this->isCompleted()),
                    ]),
            ])
            ->statePath('hostel');
    }

    protected function makeStaffForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('Staff Provisioning')
                    ->schema([
                        TextInput::make('staff.rector.phone')
                            ->label('Rector Phone')
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('staff.campus_manager.phone')
                            ->label('Campus Manager Phone')
                            ->required()
                            ->disabled($this->isCompleted()),
                    ]),
            ])
            ->statePath('staff');
    }

    public function save(OnboardingWizardService $service, ReadyCheckService $ready): void
    {
        if ($this->isCompleted()) {
            Notification::make()
                ->title('Onboarding already completed')
                ->warning()
                ->send();

            return;
        }

        $this->persistPayload($ready);

        Notification::make()
            ->title('Onboarding wizard saved')
            ->success()
            ->send();
    }

    public function provision(OnboardingWizardService $service, ReadyCheckService $ready): void
    {
        if ($this->wizardRecord?->status === 'completed') {
            throw new AuthorizationException('Wizard already completed.');
        }

        $this->persistPayload($ready);

        $wizard = $service->provision($this->wizardRecord);
        $this->wizardRecord = $wizard;
        $this->refreshWizardState();

        Notification::make()
            ->title('Tenant provisioned')
            ->body('The tenant, campus, hostel, and staff accounts have been created.')
            ->success()
            ->send();
    }

    public function refreshReadyCheck(ReadyCheckService $service): void
    {
        $checks = $service->evaluate($this->wizardRecord);
        $this->wizardRecord->forceFill(['ready_checks' => $checks])->save();
        $this->refreshWizardState();

        Notification::make()
            ->title('Ready check updated')
            ->success()
            ->send();
    }

    private function validatePayload(array $payload): void
    {
        Validator::make($payload, [
            'tenant.name' => ['required', 'string', 'max:120'],
            'tenant.code' => ['required', 'string', 'max:16'],
            'campus.name' => ['required', 'string', 'max:120'],
            'campus.code' => ['required', 'string', 'max:16'],
            'hostel.name' => ['required', 'string', 'max:120'],
            'hostel.code' => ['required', 'string', 'max:16'],
            'hostel.gender_mode' => ['required', 'in:Male,Female,Coed'],
            'staff.rector.phone' => ['required', 'string'],
            'staff.campus_manager.phone' => ['required', 'string'],
        ])->validate();
    }

    private function persistPayload(ReadyCheckService $ready): void
    {
        $payload = [
            'tenant' => $this->tenant,
            'campus' => $this->campus,
            'hostel' => $this->hostel,
            'staff' => $this->staff,
        ];

        $this->validatePayload($payload);

        $this->wizardRecord->forceFill(['payload' => $payload])->save();

        $checks = $ready->evaluate($this->wizardRecord->refresh());
        $this->wizardRecord->forceFill(['ready_checks' => $checks])->save();

        $this->refreshWizardState();
    }

    private function refreshWizardState(): void
    {
        $this->wizardRecord = $this->wizardRecord?->fresh();

        $payload = $this->wizardRecord->payload ?? [];

        $this->tenant = $payload['tenant'] ?? [];
        $this->campus = $payload['campus'] ?? [];
        $this->hostel = $payload['hostel'] ?? [];
        $this->staff = $payload['staff'] ?? [];
    }

    private function hasProvisionPayload(): bool
    {
        return collect([
            Arr::get($this->tenant, 'name'),
            Arr::get($this->tenant, 'code'),
            Arr::get($this->campus, 'name'),
            Arr::get($this->campus, 'code'),
            Arr::get($this->hostel, 'name'),
            Arr::get($this->hostel, 'code'),
            Arr::get($this->hostel, 'gender_mode'),
            Arr::get($this->staff, 'rector.phone'),
            Arr::get($this->staff, 'campus_manager.phone'),
        ])->every(fn ($value) => filled($value));
    }

    private function isCompleted(): bool
    {
        return $this->wizardRecord?->status === 'completed';
    }
}
