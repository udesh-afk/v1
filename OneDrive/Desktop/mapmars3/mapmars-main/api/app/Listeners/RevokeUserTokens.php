<?php

namespace App\Listeners;

use App\Events\StaffAssignmentChanged;
use App\Events\UserRoleChanged;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class RevokeUserTokens implements ShouldQueue
{
    use InteractsWithQueue;

    /**
     * Handle the event.
     */
    public function handle(UserRoleChanged|StaffAssignmentChanged $event): void
    {
        $user = User::find($event->userId);
        if ($user) {
            $user->tokens()->delete(); // Sanctum
        }
    }
}