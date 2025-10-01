<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class AuditLogger
{
    public function log(string $eventType, Model $auditable, array $meta = []): void
    {
        Log::info($eventType, [
            'auditable_type' => $auditable->getMorphClass(),
            'auditable_id' => $auditable->getKey(),
            'tenant_id' => $auditable->tenant_id ?? null,
            'user_id' => auth()->id(),
            'meta' => $meta,
        ]);
    }

    public static function logEvent(string $eventType, array $meta = [], ?Model $user = null): void
    {
        Log::info($eventType, [
            'user_id' => $user?->id ?? auth()->id(),
            'meta' => $meta,
        ]);
    }
}
