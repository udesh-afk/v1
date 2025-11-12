<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\OnboardingWizard */
class OnboardingWizardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'tenant_id' => $this->tenant_id ? (string) $this->tenant_id : null,
            'status' => $this->status,
            'payload' => $this->payload,
            'ready_checks' => $this->ready_checks,
            'summary' => $this->summary,
            'completed_at' => $this->completed_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
