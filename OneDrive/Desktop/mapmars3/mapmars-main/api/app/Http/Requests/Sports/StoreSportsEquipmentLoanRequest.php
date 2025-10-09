<?php

namespace App\Http\Requests\Sports;

use Illuminate\Foundation\Http\FormRequest;

class StoreSportsEquipmentLoanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Authorization is handled by the controller
    }

    public function rules(): array
    {
        return [
            'student_id' => 'required|exists:students,id',
            'item_name' => 'required|string|max:255',
            'item_description' => 'nullable|string|max:500',
            'quantity' => 'nullable|integer|min:1|max:10',
            'due_at' => 'required|date|after:now',
            'condition_notes' => 'nullable|string|max:500',
            'metadata' => 'nullable|array',
        ];
    }

    public function messages(): array
    {
        return [
            'student_id.required' => 'Student ID is required.',
            'student_id.exists' => 'The selected student does not exist.',
            'item_name.required' => 'Item name is required.',
            'item_name.max' => 'Item name cannot exceed 255 characters.',
            'item_description.max' => 'Item description cannot exceed 500 characters.',
            'quantity.integer' => 'Quantity must be a whole number.',
            'quantity.min' => 'Quantity must be at least 1.',
            'quantity.max' => 'Quantity cannot exceed 10.',
            'due_at.required' => 'Due date is required.',
            'due_at.date' => 'Due date must be a valid date.',
            'due_at.after' => 'Due date must be in the future.',
            'condition_notes.max' => 'Condition notes cannot exceed 500 characters.',
            'metadata.array' => 'Metadata must be an array.',
        ];
    }
}



