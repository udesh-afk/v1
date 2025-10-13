<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Campus extends Model
{
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'code',
        'name',
        'logo',
        'rector_name',
        'rector_phone',
        'address',
        'latitude',
        'longitude',
        'contact_person_name',
        'contact_mobile',
        'contact_email',
        'auto_generated_code',
    ];

    protected $casts = [
        'address' => 'array',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function hostels(): HasMany
    {
        return $this->hasMany(Hostel::class);
    }
}
