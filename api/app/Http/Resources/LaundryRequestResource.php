<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\LaundryRequest */
class LaundryRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'tenant_id' => (string) $this->tenant_id,
            'campus_id' => $this->campus_id ? (string) $this->campus_id : null,
            'hostel_id' => $this->hostel_id ? (string) $this->hostel_id : null,
            'student_id' => (string) $this->student_id,
            'cycle_id' => $this->laundry_cycle_id ? (string) $this->laundry_cycle_id : null,
            'service_type' => $this->service_type,
            'status' => $this->status,
            'bag_count' => $this->bag_count,
            'requested_at' => $this->requested_at?->toIso8601String(),
            'ready_at' => $this->ready_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'special_instructions' => $this->special_instructions,
            'metadata' => $this->metadata,
            'student' => StudentResource::make($this->whenLoaded('student')),
            'cycle' => LaundryCycleResource::make($this->whenLoaded('cycle')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
