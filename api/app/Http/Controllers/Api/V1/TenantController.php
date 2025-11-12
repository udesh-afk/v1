<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use Illuminate\Http\JsonResponse;

class TenantController extends Controller
{
    /**
     * Get list of available tenants for mobile app
     */
    public function index(): JsonResponse
    {
        $tenants = Tenant::with('domains')
            ->whereIn('status', ['active', 'provisioning'])
            ->get()
            ->map(function ($tenant) {
                $domain = $tenant->domains->first();
                $domainName = $domain ? $domain->domain : null;
                return [
                    'id' => $tenant->id,
                    'code' => $tenant->code,
                    'name' => $tenant->name,
                    'domain' => $domainName,
                    'domains' => $tenant->domains->map(fn($d) => ['domain' => $d->domain])->toArray(),
                    'apiUrl' => $domainName ? "https://{$domainName}/api/v1" : null,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'tenants' => $tenants,
            ],
        ]);
    }
}
