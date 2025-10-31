<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class RectorDashboardController extends Controller
{
    public function dashboard(Request $request)
    {
        return response()->json(['ok' => true, 'section' => 'dashboard']);
    }

    public function approvals(Request $request)
    {
        return response()->json(['ok' => true, 'items' => []]);
    }

    public function incidents(Request $request)
    {
        return response()->json(['ok' => true, 'items' => []]);
    }

    public function hostelsHealth(Request $request)
    {
        return response()->json(['ok' => true, 'hostels' => []]);
    }

    public function analytics(Request $request)
    {
        return response()->json(['ok' => true, 'metrics' => []]);
    }
}

