<?php

namespace App\Http\Requests\Onboarding;

use Illuminate\Foundation\Http\FormRequest;

class StoreOnboardingWizardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'tenant' => ['nullable', 'array'],
            'tenant.name' => ['required_with:tenant', 'string', 'max:120'],
            'campus' => ['nullable', 'array'],
            'campus.name' => ['required_with:campus', 'string', 'max:120'],
            'hostel' => ['nullable', 'array'],
            'hostel.name' => ['required_with:hostel', 'string', 'max:120'],
            'staff' => ['nullable', 'array'],
            'staff.rector.phone' => ['nullable', 'string'],
            'staff.campus_manager.phone' => ['nullable', 'string'],
        ];
    }
}
