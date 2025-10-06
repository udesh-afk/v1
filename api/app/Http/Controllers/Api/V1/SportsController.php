<?php
namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SportsController extends Controller
{
    public function index(Request $r) {
        $q = DB::table('sports_events')->where('tenant_id', auth()->user()->tenant_id);
        if ($r->filled('from')) $q->where('scheduled_at','>=',$r->query('from'));
        if ($r->filled('to'))   $q->where('scheduled_at','<=',$r->query('to'));
        return response()->json($q->orderBy('scheduled_at')->limit(100)->get());
    }

    public function show($id) {
        $e = DB::table('sports_events')->where('tenant_id', auth()->user()->tenant_id)->find($id);
        abort_if(!$e, 404);
        return response()->json($e);
    }

    public function enroll($id) {
        // attach current user's student if available; managers may enroll attendees too in future
        $studentId = auth()->user()->student?->id;
        abort_if(!$studentId, 422);
        DB::table('sports_enrollments')->updateOrInsert(
            ['tenant_id'=>auth()->user()->tenant_id, 'sports_event_id'=>$id, 'student_id'=>$studentId],
            ['created_at'=>now(), 'updated_at'=>now()]
        );
        return response()->json(['ok'=>true]);
    }

    public function unenroll($enrollmentId) {
        DB::table('sports_enrollments')
            ->where('tenant_id', auth()->user()->tenant_id)
            ->where('id',$enrollmentId)
            ->delete();
        return response()->json(['ok'=>true]);
    }
}
