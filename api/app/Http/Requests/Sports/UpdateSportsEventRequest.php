<?php

namespace App\Http\Requests\Sports;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSportsEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Campus Manager', 'Sports Coordinator']) ?? false;
    }

    public function rules(): array
    {
        return [
            'sport' => ['sometimes', 'string', 'max:80'],
            'name' => ['sometimes', 'string', 'max:160'],
            'scheduled_at' => ['sometimes', 'date'],
            'venue' => ['nullable', 'string', 'max:160'],
            'status' => ['sometimes', Rule::in(['scheduled', 'completed', 'cancelled'])],
            'capacity' => ['nullable', 'integer', 'min:0', 'max:500'],
            'metadata' => ['nullable', 'array'],
        ];
    }
}
