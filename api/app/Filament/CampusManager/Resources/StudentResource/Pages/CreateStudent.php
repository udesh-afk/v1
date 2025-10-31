<?php

namespace App\Filament\CampusManager\Resources\StudentResource\Pages;

use App\Filament\CampusManager\Resources\StudentResource;
use App\Models\User;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Facades\Hash;

class CreateStudent extends CreateRecord
{
    protected static string $resource = StudentResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        // Extract user data
        $userData = $data['user'] ?? [];
        
        // Create user first
        $user = User::create([
            'name' => $userData['name'] ?? '',
            'email' => $userData['email'] ?? '',
            'phone' => $userData['phone'] ?? '',
            'gender' => $userData['gender'] ?? '',
            'dob' => $userData['dob'] ?? null,
            'password' => Hash::make('Student@123'), // Default password
            'kind' => 'student',
            'is_active' => false, // Inactive until activated
        ]);

        // Assign student role
        $user->assignRole('Student');

        // Remove user data from student data and add user_id
        unset($data['user']);
        $data['user_id'] = $user->id;

        return $data;
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}

