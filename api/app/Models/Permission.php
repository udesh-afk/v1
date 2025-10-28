<?php

namespace App\Models;

use Spatie\Permission\Models\Permission as SpatiePermission;

class Permission extends SpatiePermission
{
    /**
     * The database connection that should be used by the model.
     * 
     * Permissions are ALWAYS in the central database, even when tenancy is active.
     */
    protected $connection = 'sqlite';
}

