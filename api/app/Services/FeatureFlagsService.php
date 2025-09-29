<?php

namespace App\Services;

class FeatureFlagsService
{
    public function enabled(string $flag, ?int $tenantId = null): bool
    {
        return config("features.{$flag}", false);
    }
}
