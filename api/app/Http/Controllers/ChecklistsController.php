<?php

namespace App\Http\Controllers;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Domain\Checklists\Models\ChecklistItem;
use App\Http\Requests\Checklists\MarkItemRequest;
use App\Http\Requests\Checklists\SubmitChecklistRequest;
use App\Policies\ChecklistPolicy;
use App\Services\AuditLogger;
use App\Services\FeatureFlagsService;
use App\Services\Notifications\ChecklistNotifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class ChecklistsController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
        private readonly ChecklistNotifier $notifier
    ) {}

    public function today(Request $request): JsonResponse
    {
        $this->ensureFeatureEnabled($request);

        $user = $request->user();

        $query = ChecklistInstance::query()
            ->with('items')
            ->where('tenant_id', $user->tenant_id)
            ->whereDate('date', now()->timezone('Asia/Kolkata')->toDateString());

        if ($request->filled('role')) {
            $query->where('role', $request->string('role'));
        }

        $shift = $request->string('shift', 'Daily');
        $query->where('shift', $shift);

        if (! $user->hasAnyRole(['Campus Manager', 'Rector', 'Super Admin'])) {
            $query->where('assignee_user_id', $user->id);
        }

        $instances = $query->get()->filter(fn (ChecklistInstance $instance) => app(ChecklistPolicy::class)->view($user, $instance));

        return response()->json($instances->values());
    }

    public function markItem(MarkItemRequest $request, ChecklistInstance $instance, string $code): JsonResponse
    {
        $this->ensureFeatureEnabled($request);

        $this->authorize('mark', $instance);

        $item = $instance->items()->where('code', $code)->firstOrFail();

        $data = $request->validated();

        $item->forceFill([
            'state' => $data['state'],
            'comment' => $data['comment'] ?? null,
            'photo_urls' => $data['photo_urls'] ?? null,
            'completed_at' => $data['state'] === 'Done' ? now() : null,
        ])->save();

        $instance->recalcCompleted();

        $this->auditLogger->log('checklist.item_marked', $instance, [
            'item_code' => $item->code,
            'state' => $item->state,
        ]);

        return response()->json([
            'status' => 'ok',
            'completed_tasks' => $instance->completed_tasks,
            'total_tasks' => $instance->total_tasks,
        ]);
    }

    public function submit(SubmitChecklistRequest $request, ChecklistInstance $instance): JsonResponse
    {
        $this->ensureFeatureEnabled($request);

        $this->authorize('submit', $instance);

        if ($instance->status !== 'Pending') {
            throw ValidationException::withMessages([
                'status' => ['Checklist already submitted.'],
            ]);
        }

        $instance->forceFill([
            'status' => 'Submitted',
            'submitted_at' => now(),
        ])->save();

        $this->auditLogger->log('checklist.submitted', $instance, []);

        return response()->json([
            'status' => 'Submitted',
            'submitted_at' => $instance->submitted_at,
        ]);
    }

    public function approve(Request $request, ChecklistInstance $instance): JsonResponse
    {
        $this->ensureFeatureEnabled($request);

        $this->authorize('approve', $instance);

        $instance->forceFill([
            'review_status' => 'Approved',
            'reviewed_at' => now(),
            'manager_user_id' => $request->user()->id,
            'manager_note' => null,
        ])->save();

        $this->auditLogger->log('checklist.approved', $instance, [
            'instance_id' => $instance->id,
        ]);

        return response()->json([
            'review_status' => $instance->review_status,
            'reviewed_at' => $instance->reviewed_at,
            'manager_user_id' => $instance->manager_user_id,
        ]);
    }

    public function sendBack(Request $request, ChecklistInstance $instance): JsonResponse
    {
        $this->ensureFeatureEnabled($request);

        $this->authorize('sendBack', $instance);

        $validated = $request->validate([
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $note = $validated['note'] ?? null;

        $instance->forceFill([
            'review_status' => 'SentBack',
            'reviewed_at' => now(),
            'manager_user_id' => $request->user()->id,
            'manager_note' => $note,
        ])->save();

        $this->auditLogger->log('checklist.sent_back', $instance, [
            'instance_id' => $instance->id,
            'note' => $note,
        ]);

        $this->notifier->sentBack($instance, $note);

        return response()->json([
            'review_status' => $instance->review_status,
            'manager_note' => $instance->manager_note,
            'reviewed_at' => $instance->reviewed_at,
        ]);
    }

    private function ensureFeatureEnabled(Request $request): void
    {
        $enabled = app(FeatureFlagsService::class)->enabled('checklists_module', $request->user()?->tenant_id);

        if (! $enabled) {
            abort(404);
        }
    }
}

