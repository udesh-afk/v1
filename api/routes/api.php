<?php

/*
|--------------------------------------------------------------------------
| Central API Routes (Super Admin Only)
|--------------------------------------------------------------------------
|
| These routes run on the CENTRAL database (not tenant databases).
| Used for Super Admin operations like tenant management.
|
| Tenant-specific routes have been moved to routes/tenant.php
| and are accessed via subdomains (e.g., jnu.yourapp.com/v1/...)
|
*/

use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\PreventAccessFromTenantDomains;

// API v1 base endpoint
Route::get('/v1', function () {
    return response()->json([
        'status' => 'ok',
        'api_version' => 'v1',
        'context' => 'central',
        'endpoints' => [
            'health' => '/api/v1/healthz',
            'tenants' => '/api/v1/tenants',
            'mobile' => '/api/v1/mobile',
        ],
        'timestamp' => now()->toISOString(),
    ]);
});

// Central Health check (admin domain)
Route::get('/v1/healthz', function () {
    return response()->json([
        'status' => 'ok',
        'context' => 'central',
        'timestamp' => now()->toISOString(),
    ]);
});

// Tenant listing for mobile app
Route::get('/v1/tenants', [App\Http\Controllers\Api\V1\TenantController::class, 'index']);

// Upload routes (Super Admin only)
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/v1/uploads/presigned', [App\Http\Controllers\Api\V1\UploadController::class, 'presigned']);
});

// Super Admin Routes (Central Database)
Route::prefix('v1/super-admin')->middleware([
    'api',
    PreventAccessFromTenantDomains::class,
    // Add auth middleware when ready
])->group(function () {
    
    // Tenant Management
    Route::get('/tenants', function () {
        return \App\Models\Tenant::with('domains')->get();
    });
    
    Route::post('/tenants', function (\Illuminate\Http\Request $request) {
        $validated = $request->validate([
            'code' => 'required|string|unique:tenants,code',
            'name' => 'required|string',
            'addon_security' => 'boolean',
            'addon_sports' => 'boolean',
            'addon_laundry' => 'boolean',
        ]);
        
        $tenant = \App\Models\Tenant::create($validated);
        $tenant->domains()->create([
            'domain' => $validated['code'] . '.localhost',
        ]);
        
        return response()->json($tenant->load('domains'), 201);
    });
    
    // More super admin routes...
});

// Mobile API routes (bypass tenancy for mobile app)
// These routes require X-Tenant-Code header and manually initialize tenancy + RLS
Route::prefix('v1/mobile')->group(function () {
    Route::post('/auth/send-otp', function (\Illuminate\Http\Request $request) {
        // Require tenant code header - no default fallback
        $tenantCode = $request->header('X-Tenant-Code');
        if (!$tenantCode) {
            return response()->json([
                'errors' => [
                    'status' => 400,
                    'code' => 'MISSING_TENANT_CODE',
                    'title' => 'Tenant Code Required',
                    'detail' => 'X-Tenant-Code header is required for mobile API requests.',
                ],
            ], 400);
        }
        
        $tenant = \App\Models\Tenant::where('code', $tenantCode)->first();
        
        if (!$tenant) {
            return response()->json([
                'errors' => [
                    'status' => 404,
                    'code' => 'TENANT_NOT_FOUND',
                    'title' => 'Invalid Tenant',
                    'detail' => 'The specified tenant code does not exist.',
                ],
            ], 404);
        }
        
        // Check tenant status before allowing access
        if (!$tenant->canAccess()) {
            return response()->json([
                'errors' => [
                    'status' => 403,
                    'code' => 'TENANT_SUSPENDED',
                    'title' => 'Access Suspended',
                    'detail' => 'Your institution\'s access has been suspended. Please contact support.',
                    'tenant_status' => $tenant->status,
                ],
            ], 403);
        }
        
        // Initialize tenancy and set PostgreSQL session variable for RLS
        tenancy()->initialize($tenant);
        \App\Http\Middleware\SetPostgresSessionTenant::setTenantSessionVariable($tenant->id);
        
        try {
            // Call the actual auth controller using Laravel's service container
            $controller = app(\App\Http\Controllers\Api\V1\AuthController::class);
            return $controller->sendOtp($request);
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Return validation errors as JSON
            return response()->json([
                'errors' => [
                    'status' => 422,
                    'code' => 'VALIDATION_ERROR',
                    'title' => 'Validation Error',
                    'detail' => 'The request data is invalid.',
                    'validation' => $e->errors(),
                ],
            ], 422);
        } catch (\Exception $e) {
            // Log the error for debugging
            \Illuminate\Support\Facades\Log::error('OTP send error', [
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString(),
                'tenant' => $tenantCode,
            ]);
            
            // Return a proper error response instead of 500
            return response()->json([
                'errors' => [
                    'status' => 500,
                    'code' => 'INTERNAL_ERROR',
                    'title' => 'Internal Server Error',
                    'detail' => app()->environment('production') 
                        ? 'An error occurred while processing your request.' 
                        : $e->getMessage(),
                ],
            ], 500);
        } finally {
            // Always cleanup: clear RLS session variable and end tenancy
            \App\Http\Middleware\SetPostgresSessionTenant::clearTenantSessionVariable();
            tenancy()->end();
        }
    });
    
    Route::post('/auth/verify-otp', function (\Illuminate\Http\Request $request) {
        // Require tenant code header - no default fallback
        $tenantCode = $request->header('X-Tenant-Code');
        if (!$tenantCode) {
            return response()->json([
                'errors' => [
                    'status' => 400,
                    'code' => 'MISSING_TENANT_CODE',
                    'title' => 'Tenant Code Required',
                    'detail' => 'X-Tenant-Code header is required for mobile API requests.',
                ],
            ], 400);
        }
        
        $tenant = \App\Models\Tenant::where('code', $tenantCode)->first();
        
        if (!$tenant) {
            return response()->json([
                'errors' => [
                    'status' => 404,
                    'code' => 'TENANT_NOT_FOUND',
                    'title' => 'Invalid Tenant',
                    'detail' => 'The specified tenant code does not exist.',
                ],
            ], 404);
        }
        
        // Check tenant status before allowing access
        if (!$tenant->canAccess()) {
            return response()->json([
                'errors' => [
                    'status' => 403,
                    'code' => 'TENANT_SUSPENDED',
                    'title' => 'Access Suspended',
                    'detail' => 'Your institution\'s access has been suspended. Please contact support.',
                    'tenant_status' => $tenant->status,
                ],
            ], 403);
        }
        
        // Initialize tenancy and set PostgreSQL session variable for RLS
        tenancy()->initialize($tenant);
        \App\Http\Middleware\SetPostgresSessionTenant::setTenantSessionVariable($tenant->id);
        
        try {
            // Call the actual auth controller using Laravel's service container
            $controller = app(\App\Http\Controllers\Api\V1\AuthController::class);
            return $controller->verifyOtp($request);
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Return validation errors as JSON
            return response()->json([
                'errors' => [
                    'status' => 422,
                    'code' => 'VALIDATION_ERROR',
                    'title' => 'Validation Error',
                    'detail' => 'The request data is invalid.',
                    'validation' => $e->errors(),
                ],
            ], 422);
        } catch (\Exception $e) {
            // Log the error for debugging
            \Illuminate\Support\Facades\Log::error('OTP verify error', [
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString(),
                'tenant' => $tenantCode,
            ]);
            
            // Return a proper error response instead of 500
            return response()->json([
                'errors' => [
                    'status' => 500,
                    'code' => 'INTERNAL_ERROR',
                    'title' => 'Internal Server Error',
                    'detail' => app()->environment('production') 
                        ? 'An error occurred while processing your request.' 
                        : $e->getMessage(),
                ],
            ], 500);
        } finally {
            // Always cleanup: clear RLS session variable and end tenancy
            \App\Http\Middleware\SetPostgresSessionTenant::clearTenantSessionVariable();
            tenancy()->end();
        }
    });
    
    Route::get('/healthz', function () {
        $tenant = \App\Models\Tenant::first();
        return response()->json([
            'status' => 'ok',
            'tenant' => $tenant ? $tenant->code : 'none',
            'timestamp' => now()->toISOString(),
        ]);
    });
    
    // Step-up OTP routes
    Route::post('/stepup-otp/request', [App\Http\Controllers\Api\V1\StepUpOtpController::class, 'request']);
    Route::post('/stepup-otp/verify', [App\Http\Controllers\Api\V1\StepUpOtpController::class, 'verify']);
    Route::get('/stepup-otp/status', [App\Http\Controllers\Api\V1\StepUpOtpController::class, 'status']);
    
    // Gate Pass routes
    Route::post('/gate-pass/verify', [App\Http\Controllers\Api\V1\GatePassController::class, 'verify']);
    Route::post('/gate-pass/scan', [App\Http\Controllers\Api\V1\GatePassController::class, 'scan']);
    Route::get('/gate-pass/stats', [App\Http\Controllers\Api\V1\GatePassController::class, 'stats']);
    
    // Feature Flags routes
    Route::get('/tenant/feature-flags', [App\Http\Controllers\Api\V1\FeatureFlagsController::class, 'index']);
    Route::post('/tenant/feature-flags', [App\Http\Controllers\Api\V1\FeatureFlagsController::class, 'update']);
    Route::get('/tenant/feature-flags/defaults', [App\Http\Controllers\Api\V1\FeatureFlagsController::class, 'defaults']);
    Route::post('/tenant/feature-flags/initialize', [App\Http\Controllers\Api\V1\FeatureFlagsController::class, 'initialize']);
    
    // Offline Sync routes
    Route::post('/offline/sync', [App\Http\Controllers\Api\V1\OfflineSyncController::class, 'sync']);
    Route::get('/offline/status', [App\Http\Controllers\Api\V1\OfflineSyncController::class, 'status']);
    Route::post('/offline/process', [App\Http\Controllers\Api\V1\OfflineSyncController::class, 'process']);
});

// Tenant-specific routes accessible via central domain with X-Tenant-Code header
// These routes proxy to tenant-specific controllers for mobile app
// Mobile app calls these via admin.mapservices.in/api/v1/{endpoint} with X-Tenant-Code header
Route::prefix('v1')->group(function () {
    // Helper function to initialize tenancy and execute callback
    $initializeTenancy = function (\Illuminate\Http\Request $request, callable $callback) {
        $tenantCode = $request->header('X-Tenant-Code');
        if (!$tenantCode) {
            return response()->json([
                'errors' => [
                    'status' => 400,
                    'code' => 'MISSING_TENANT_CODE',
                    'title' => 'Tenant Code Required',
                    'detail' => 'X-Tenant-Code header is required for mobile API requests.',
                ],
            ], 400);
        }
        
        $tenant = \App\Models\Tenant::where('code', $tenantCode)->first();
        
        if (!$tenant) {
            return response()->json([
                'errors' => [
                    'status' => 404,
                    'code' => 'TENANT_NOT_FOUND',
                    'title' => 'Invalid Tenant',
                    'detail' => 'The specified tenant code does not exist.',
                ],
            ], 404);
        }
        
        if (!$tenant->canAccess()) {
            return response()->json([
                'errors' => [
                    'status' => 403,
                    'code' => 'TENANT_SUSPENDED',
                    'title' => 'Access Suspended',
                    'detail' => 'Your institution\'s access has been suspended. Please contact support.',
                    'tenant_status' => $tenant->status,
                ],
            ], 403);
        }
        
        // Initialize tenancy and set PostgreSQL session variable for RLS
        tenancy()->initialize($tenant);
        \App\Http\Middleware\SetPostgresSessionTenant::setTenantSessionVariable($tenant->id);
        
        try {
            return $callback($request);
        } finally {
            // Always cleanup: clear RLS session variable and end tenancy
            \App\Http\Middleware\SetPostgresSessionTenant::clearTenantSessionVariable();
            tenancy()->end();
        }
    };
    
    // Dashboard
    Route::get('/dashboard', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
        return $initializeTenancy($request, function ($req) {
            // Check authentication after tenancy is initialized
            if (!$req->user()) {
                return response()->json([
                    'message' => 'Unauthenticated.',
                ], 401);
            }
            $controller = new \App\Http\Controllers\Api\V1\DashboardController();
            return $controller->index($req);
        });
    });
    
    // Profile (auth/me)
    Route::get('/auth/me', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
        return $initializeTenancy($request, function ($req) {
            // Check authentication after tenancy is initialized
            if (!$req->user()) {
                return response()->json([
                    'message' => 'Unauthenticated.',
                ], 401);
            }
            $controller = new \App\Http\Controllers\Api\V1\AuthController();
            return $controller->me($req);
        });
    });
    
    // Logout
    Route::post('/auth/logout', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
        return $initializeTenancy($request, function ($req) {
            // Check authentication after tenancy is initialized
            if (!$req->user()) {
                return response()->json([
                    'message' => 'Unauthenticated.',
                ], 401);
            }
            $controller = new \App\Http\Controllers\Api\V1\AuthController();
            return $controller->logout($req);
        });
    });
    
    // Gate Passes (Student endpoints)
    Route::prefix('gate-passes')->group(function () use ($initializeTenancy) {
        Route::get('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\GatePassController();
                return $controller->index($req);
            });
        });
        Route::post('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\GatePassController();
                return $controller->store($req);
            });
        });
        Route::get('/{id}', function (\Illuminate\Http\Request $request, $id) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($id) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\GatePassController();
                return $controller->show($req, $id);
            });
        });
    });
    
    // Attendance
    Route::prefix('attendance')->group(function () use ($initializeTenancy) {
        Route::get('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\AttendanceController();
                return $controller->index($req);
            });
        });
        Route::get('/stats', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\AttendanceController();
                return $controller->stats($req);
            });
        });
    });
    
    // Notices
    Route::prefix('notices')->group(function () use ($initializeTenancy) {
        Route::get('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\NoticeController();
                return $controller->index($req);
            });
        });
        Route::get('/{id}', function (\Illuminate\Http\Request $request, $id) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($id) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\NoticeController();
                return $controller->show($req, $id);
            });
        });
    });
    
    // Leaves
    Route::prefix('leaves')->group(function () use ($initializeTenancy) {
        Route::get('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\LeaveController();
                return $controller->index($req);
            });
        });
        Route::post('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\LeaveController();
                return $controller->store($req);
            });
        });
        Route::get('/{id}', function (\Illuminate\Http\Request $request, $id) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($id) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\LeaveController();
                return $controller->show($req, $id);
            });
        });
    });
    
    // Sick Leaves
    Route::prefix('sick-leaves')->group(function () use ($initializeTenancy) {
        Route::get('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\SickLeaveController();
                return $controller->index($req);
            });
        });
        Route::post('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\SickLeaveController();
                return $controller->store($req);
            });
        });
        Route::get('/{id}', function (\Illuminate\Http\Request $request, $id) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($id) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\SickLeaveController();
                return $controller->show($req, $id);
            });
        });
    });
    
    // Guest Entries
    Route::prefix('guest-entries')->group(function () use ($initializeTenancy) {
        Route::get('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\GuestEntryController();
                return $controller->index($req);
            });
        });
        Route::post('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\GuestEntryController();
                return $controller->store($req);
            });
        });
        Route::get('/{id}', function (\Illuminate\Http\Request $request, $id) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($id) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\GuestEntryController();
                return $controller->show($req, $id);
            });
        });
    });
    
    // Room Changes
    Route::prefix('room-changes')->group(function () use ($initializeTenancy) {
        Route::get('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\RoomChangeController();
                return $controller->index($req);
            });
        });
        Route::post('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\RoomChangeController();
                return $controller->store($req);
            });
        });
        Route::get('/{id}', function (\Illuminate\Http\Request $request, $id) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($id) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\Student\RoomChangeController();
                return $controller->show($req, $id);
            });
        });
    });
    
    // Tickets/Complaints (maps to tickets endpoint)
    Route::prefix('tickets')->group(function () use ($initializeTenancy) {
        Route::get('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\TicketController();
                return $controller->index($req);
            });
        });
        Route::post('/', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\TicketController();
                return $controller->store($req);
            });
        });
        Route::get('/{id}', function (\Illuminate\Http\Request $request, $id) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($id) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\TicketController();
                return $controller->show($req, $id);
            });
        });
    });
    
    // Profile endpoint (alias)
    Route::get('/profile', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
        return $initializeTenancy($request, function ($req) {
            if (!$req->user()) {
                return response()->json(['message' => 'Unauthenticated.'], 401);
            }
            $controller = new \App\Http\Controllers\Api\V1\Student\ProfileController();
            return $controller->show($req);
        });
    });
    
    // Sports routes
    Route::prefix('sports')->group(function () use ($initializeTenancy) {
        // Sports Facilities
        Route::get('/facilities', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\SportsFacilityController();
                return $controller->index($req);
            });
        });
        Route::post('/facilities', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\SportsFacilityController();
                return $controller->store($req);
            });
        });
        Route::get('/facilities/{facility}', function (\Illuminate\Http\Request $request, $facility) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($facility) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $facilityModel = \App\Models\SportsFacility::findOrFail($facility);
                $controller = new \App\Http\Controllers\Api\V1\SportsFacilityController();
                return $controller->show($facilityModel);
            });
        });
        Route::put('/facilities/{facility}', function (\Illuminate\Http\Request $request, $facility) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($facility) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $facilityModel = \App\Models\SportsFacility::findOrFail($facility);
                $controller = new \App\Http\Controllers\Api\V1\SportsFacilityController();
                return $controller->update($req, $facilityModel);
            });
        });
        Route::delete('/facilities/{facility}', function (\Illuminate\Http\Request $request, $facility) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($facility) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $facilityModel = \App\Models\SportsFacility::findOrFail($facility);
                $controller = new \App\Http\Controllers\Api\V1\SportsFacilityController();
                return $controller->destroy($facilityModel);
            });
        });
        
        // Sports Events
        Route::get('/events', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\SportsEventController();
                return $controller->index($req);
            });
        });
        
        // Facility Availability
        Route::get('/facilities/{facility}/availability', function (\Illuminate\Http\Request $request, $facility) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($facility) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $facilityModel = \App\Models\SportsFacility::findOrFail($facility);
                $controller = new \App\Http\Controllers\Api\V1\SportsFacilityController();
                return $controller->availability($req, $facilityModel);
            });
        });
        
        // Facility Occupancy
        Route::get('/facilities/{facility}/occupancy', function (\Illuminate\Http\Request $request, $facility) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($facility) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $facilityModel = \App\Models\SportsFacility::findOrFail($facility);
                $controller = new \App\Http\Controllers\Api\V1\SportsFacilityController();
                return $controller->occupancy($req, $facilityModel);
            });
        });
        
        // Facility No-Show Alerts
        Route::get('/facilities/{facility}/no-show-alerts', function (\Illuminate\Http\Request $request, $facility) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($facility) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $facilityModel = \App\Models\SportsFacility::findOrFail($facility);
                $controller = new \App\Http\Controllers\Api\V1\SportsFacilityController();
                return $controller->noShowAlerts($req, $facilityModel);
            });
        });
        
        // Facility Bookings
        Route::get('/facility-bookings', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\FacilityBookingController();
                return $controller->index($req);
            });
        });
        Route::post('/facility-bookings', function (\Illuminate\Http\Request $request) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $controller = new \App\Http\Controllers\Api\V1\FacilityBookingController();
                return $controller->store($req);
            });
        });
        Route::get('/facility-bookings/{booking}', function (\Illuminate\Http\Request $request, $booking) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($booking) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $bookingModel = \App\Models\FacilityBooking::findOrFail($booking);
                $controller = new \App\Http\Controllers\Api\V1\FacilityBookingController();
                return $controller->show($bookingModel);
            });
        });
        Route::put('/facility-bookings/{booking}', function (\Illuminate\Http\Request $request, $booking) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($booking) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $bookingModel = \App\Models\FacilityBooking::findOrFail($booking);
                $controller = new \App\Http\Controllers\Api\V1\FacilityBookingController();
                return $controller->update($req, $bookingModel);
            });
        });
        Route::delete('/facility-bookings/{booking}', function (\Illuminate\Http\Request $request, $booking) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($booking) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $bookingModel = \App\Models\FacilityBooking::findOrFail($booking);
                $controller = new \App\Http\Controllers\Api\V1\FacilityBookingController();
                return $controller->destroy($bookingModel);
            });
        });
        Route::post('/facility-bookings/{booking}/cancel', function (\Illuminate\Http\Request $request, $booking) use ($initializeTenancy) {
            return $initializeTenancy($request, function ($req) use ($booking) {
                if (!$req->user()) {
                    return response()->json(['message' => 'Unauthenticated.'], 401);
                }
                $bookingModel = \App\Models\FacilityBooking::findOrFail($booking);
                $controller = new \App\Http\Controllers\Api\V1\FacilityBookingController();
                return $controller->cancel($req, $bookingModel);
            });
        });
    });
});

// NOTE: All tenant-specific API routes have moved to routes/tenant.php
// Access them via tenant subdomains: https://{tenant}.yourapp.com/v1/...

// Dev-only stubs for Rector APIs to satisfy E2E when tenant routes are not yet implemented
Route::prefix('v1/rector')->group(function () {
    Route::get('/dashboard', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'dashboard'])
        ->name('api.rector.dashboard');
    Route::get('/approvals', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'approvals'])
        ->name('api.rector.approvals');
    Route::get('/incidents', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'incidents'])
        ->name('api.rector.incidents');
    Route::get('/hostels/health', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'hostelsHealth'])
        ->name('api.rector.hostels.health');
    Route::get('/analytics', [App\Http\Controllers\Api\V1\RectorDashboardController::class, 'analytics'])
        ->name('api.rector.analytics');
});
