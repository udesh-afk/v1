<?php

namespace App\Enums;

enum SportsEquipmentLoanStatus: string
{
    case CHECKED_OUT = 'checked_out';
    case RETURNED = 'returned';
    case OVERDUE = 'overdue';
    case LOST = 'lost';
    case DAMAGED = 'damaged';

    public function isActive(): bool
    {
        return in_array($this, [
            self::CHECKED_OUT,
            self::OVERDUE,
        ]);
    }

    public function isCompleted(): bool
    {
        return $this === self::RETURNED;
    }

    public function isFailed(): bool
    {
        return in_array($this, [self::LOST, self::DAMAGED]);
    }

    public function getLabel(): string
    {
        return match ($this) {
            self::CHECKED_OUT => 'Checked Out',
            self::RETURNED => 'Returned',
            self::OVERDUE => 'Overdue',
            self::LOST => 'Lost',
            self::DAMAGED => 'Damaged',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::CHECKED_OUT => 'blue',
            self::RETURNED => 'green',
            self::OVERDUE => 'red',
            self::LOST => 'red',
            self::DAMAGED => 'orange',
        };
    }

    public function canTransitionTo(self $newStatus): bool
    {
        return match ($this) {
            self::CHECKED_OUT => in_array($newStatus, [self::RETURNED, self::OVERDUE, self::LOST, self::DAMAGED]),
            self::OVERDUE => in_array($newStatus, [self::RETURNED, self::LOST, self::DAMAGED]),
            default => false, // Returned, Lost, Damaged are terminal states
        };
    }
}
