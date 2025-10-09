<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Notice\StoreNoticeRequest;
use App\Http\Requests\Notice\UpdateNoticeRequest;
use App\Http\Resources\NoticeResource;
use App\Models\Notice;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class NoticeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('notices_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('viewAny', Notice::class);

        $notices = Notice::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->when($request->boolean('active_only', false), fn ($query) => $query
                ->where(function ($inner): void {
                    $inner->whereNull('expires_at')->orWhere('expires_at', '>', now());
                })
                ->where(fn ($inner) => $inner->where('status', 'published')->orWhere('publish_at', '<=', now())))
            ->latest('publish_at')
            ->paginate($request->integer('per_page', 25));

        return NoticeResource::collection($notices)->response();
    }

    public function store(StoreNoticeRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('notices_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('create', Notice::class);

        $data = $request->validated();

        $notice = Notice::query()->create([
            'tenant_id' => Auth::user()->tenant_id,
            'campus_id' => $data['campus_id'] ?? null,
            'hostel_id' => $data['hostel_id'] ?? null,
            'title' => $data['title'],
            'body' => $data['body'],
            'audience' => $data['audience'],
            'channels' => $data['channels'] ?? [],
            'publish_at' => $data['publish_at'] ?? null,
            'expires_at' => $data['expires_at'] ?? null,
        ]);

        return NoticeResource::make($notice)
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(Notice $notice, UpdateNoticeRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('notices_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $notice);

        if ($notice->tenant_id !== Auth::user()->tenant_id) {
            abort(Response::HTTP_FORBIDDEN, 'Cannot update notice from another tenant.');
        }

        $notice->fill($request->validated());
        $notice->save();

        return NoticeResource::make($notice)
            ->response()
            ->setStatusCode(Response::HTTP_ACCEPTED);
    }

    public function publish(Notice $notice): JsonResponse
    {
        abort_unless(Feature::isEnabled('notices_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $notice);

        if ($notice->tenant_id !== Auth::user()->tenant_id) {
            abort(Response::HTTP_FORBIDDEN, 'Cannot publish notice from another tenant.');
        }

        $notice->forceFill([
            'status' => 'published',
            'publish_at' => now(),
            'published_at' => now(),
        ])->save();

        return NoticeResource::make($notice)
            ->response()
            ->setStatusCode(Response::HTTP_ACCEPTED);
    }

    public function destroy(Notice $notice): JsonResponse
    {
        abort_unless(Feature::isEnabled('notices_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('delete', $notice);

        if ($notice->tenant_id !== Auth::user()->tenant_id) {
            abort(Response::HTTP_FORBIDDEN);
        }

        $notice->forceFill(['status' => 'archived'])->save();
        $notice->delete();

        return response()->json(status: Response::HTTP_NO_CONTENT);
    }
}
