<?php

namespace App\Http\Requests\Sports;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSportsEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Campus Manager', 'Sports Coordinator']) ?? false;
    }

    public function rules(): array
    {
        return [
            'sport' => ['required', 'string', 'max:80'],
            'name' => ['required', 'string', 'max:160'],
            'scheduled_at' => ['required', 'date'],
            'venue' => ['nullable', 'string', 'max:160'],
            'campus_id' => ['nullable', 'integer', 'exists:campuses,id'],
            'hostel_id' => ['nullable', 'integer', 'exists:hostels,id'],
            'capacity' => ['nullable', 'integer', 'min:0', 'max:500'],
            'metadata' => ['nullable', 'array'],
        ];
    }
}
