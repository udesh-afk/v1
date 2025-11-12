<?php

namespace App\Enums;

enum OutPassType: string
{
    case NORMAL = 'normal';
    case LEAVE = 'leave';
    case SICK = 'sick';
    case EMERGENCY_EXIT = 'emergency_exit';

    public function label(): string
    {
        return match ($this) {
            self::NORMAL => 'Normal',
            self::LEAVE => 'Leave',
            self::SICK => 'Sick',
            self::EMERGENCY_EXIT => 'Emergency Exit',
        };
    }
}
