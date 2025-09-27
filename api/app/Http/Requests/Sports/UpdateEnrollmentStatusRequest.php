<?php

namespace App\Http\Requests\Sports;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEnrollmentStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Campus Manager', 'Sports Coordinator']) ?? false;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in(['registered', 'waitlisted', 'attended', 'no_show', 'cancelled'])],
            'attended_at' => ['nullable', 'date'],
            'metadata' => ['nullable', 'array'],
        ];
    }
}
