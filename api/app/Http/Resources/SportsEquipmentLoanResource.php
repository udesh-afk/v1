<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\SportsEquipmentLoan */
class SportsEquipmentLoanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'tenant_id' => (string) $this->tenant_id,
            'student_id' => (string) $this->student_id,
            'item_name' => $this->item_name,
            'checked_out_at' => $this->checked_out_at?->toIso8601String(),
            'due_at' => $this->due_at?->toIso8601String(),
            'returned_at' => $this->returned_at?->toIso8601String(),
            'condition_notes' => $this->condition_notes,
            'metadata' => $this->metadata,
            'student' => StudentResource::make($this->whenLoaded('student')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
