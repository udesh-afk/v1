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
            'tenant.subdomain' => [
                'required_with:tenant',
                'string',
                'max:20',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', // lowercase, hyphens only, no spaces
                'unique:domains,domain', // Ensure subdomain is unique
            ],
            'campus' => ['nullable', 'array'],
            'campus.name' => ['required_with:campus', 'string', 'max:120'],
            'hostel' => ['nullable', 'array'],
            'hostel.name' => ['required_with:hostel', 'string', 'max:120'],
            'staff' => ['nullable', 'array'],
            'staff.rector.phone' => ['nullable', 'string'],
            'staff.rector.name' => ['nullable', 'string', 'max:120'],
            'staff.campus_manager.phone' => ['nullable', 'string'],
            'staff.campus_manager.name' => ['nullable', 'string', 'max:120'],
            'staff.college_mgmt.phone' => ['nullable', 'string'],
            'staff.college_mgmt.name' => ['nullable', 'string', 'max:120'],
        ];
    }

    public function messages(): array
    {
        return [
            'tenant.subdomain.required_with' => 'Subdomain is required when creating a tenant.',
            'tenant.subdomain.max' => 'Subdomain must not exceed 20 characters.',
            'tenant.subdomain.regex' => 'Subdomain must be lowercase and can only contain letters, numbers, and hyphens.',
            'tenant.subdomain.unique' => 'This subdomain is already taken. Please choose another one.',
        ];
    }
}
