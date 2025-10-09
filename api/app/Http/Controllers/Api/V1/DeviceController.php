<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DeviceController extends Controller
{
    public function register(Request $request)
    {
        $this->authorize('mobileLogin', User::class); // same policy as mobile login
        $data = $request->validate([
            'platform' => 'required|in:ios,android,web',
            'token'    => 'required|string|max:256',
            'meta'     => 'array'
        ]);

        DB::table('push_device_tokens')->updateOrInsert(
            ['token' => $data['token']],
            [
                'tenant_id' => auth()->user()->tenant_id,
                'user_id'   => auth()->id(),
                'platform'  => $data['platform'],
                'meta'      => json_encode($data['meta'] ?? []),
                'updated_at'=> now(), 'created_at'=> now(),
            ]
        );

        return response()->json(['ok' => true]);
    }
}