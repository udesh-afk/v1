<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Onboarding\StoreOnboardingWizardRequest;
use App\Http\Resources\OnboardingWizardResource;
use App\Models\OnboardingWizard;
use App\Services\Onboarding\OnboardingWizardService;
use App\Services\Onboarding\ReadyCheckService;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class OnboardingController extends Controller
{
    public function __construct(
        private readonly OnboardingWizardService $wizardService,
        private readonly ReadyCheckService $readyCheckService,
    ) {}

    public function store(StoreOnboardingWizardRequest $request): OnboardingWizardResource
    {
        $this->authorize('create', OnboardingWizard::class);

        $wizard = $this->wizardService->start($request->validated());

        return OnboardingWizardResource::make($wizard);
    }

    public function show(OnboardingWizard $wizard): OnboardingWizardResource
    {
        $this->authorize('view', $wizard);

        return OnboardingWizardResource::make($wizard);
    }

    public function readyCheck(OnboardingWizard $wizard): JsonResponse
    {
        $this->authorize('update', $wizard);

        $result = $this->readyCheckService->evaluate($wizard);

        $wizard->forceFill(['ready_checks' => $result])->save();

        return response()->json([
            'data' => [
                'ready_checks' => $result,
                'status' => $wizard->status,
                'completed' => $wizard->status === 'completed',
            ],
        ], Response::HTTP_OK);
    }

    public function provision(OnboardingWizard $wizard): OnboardingWizardResource
    {
        $this->authorize('update', $wizard);

        // Idempotency via header
        $key = request()->header('Idempotency-Key');
        if ($key) {
            $cacheKey = 'onb_provision_'.$wizard->id.'_'.$key;
            if (cache()->has($cacheKey)) {
                return OnboardingWizardResource::make($wizard->fresh());
            }
        }

        $wizard = $this->wizardService->provision($wizard);

        if ($key) {
            cache()->put('onb_provision_'.$wizard->id.'_'.$key, true, now()->addMinutes(10));
        }

        return OnboardingWizardResource::make($wizard);
    }
}
