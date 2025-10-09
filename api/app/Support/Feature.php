<?php

namespace App\Support;

class Feature
{
    public static function isEnabled(string $flag): bool
    {
        return config("features.{$flag}", false);
    }
}
