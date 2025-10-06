<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class DeviceController extends Controller
{
    public function register(Request $req)
    {
        // Allow any authenticated user to register device tokens
        $data = $req->validate([
            'token'    => ['required','string','max:255'],
            'platform' => ['nullable', Rule::in(['ios','android','web'])],
        ]);

        DB::table('push_device_tokens')->updateOrInsert(
            ['token' => $data['token']],
            [
                'tenant_id'   => $req->user()->tenant_id,
                'user_id'     => $req->user()->id,
                'platform'    => $data['platform'] ?? null,
                'last_seen_at'=> now(),
                'updated_at'  => now(),
                'created_at'  => now(),
            ]
        );

        return response()->json(['ok' => true]);
    }

    public function unregister(Request $req, string $token)
    {
        // Allow any authenticated user to unregister device tokens
        DB::table('push_device_tokens')->where('token', $token)->delete();
        return response()->json(['ok' => true]);
    }
}
