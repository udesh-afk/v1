<?php

namespace App\Jobs;

use App\Models\OnboardingWizard;
use App\Services\Onboarding\OnboardingWizardService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProvisionTenantJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $wizardId;

    public function __construct(int $wizardId)
    {
        $this->wizardId = $wizardId;
    }

    public function handle(OnboardingWizardService $service): void
    {
        $wizard = OnboardingWizard::find($this->wizardId);
        if (! $wizard) {
            return;
        }

        try {
            $service->provisionSync($wizard);
        } catch (\Throwable $e) {
            Log::error('provision_tenant_job.failed', [
                'wizard_id' => $this->wizardId,
                'error' => $e->getMessage(),
            ]);
            // Mark wizard back to draft on failure to allow retry
            $wizard->update(['status' => 'draft']);
            throw $e;
        }
    }
}









