<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    /**
     * Get notifications for the authenticated user
     * 
     * GET /api/v1/notifications
     */
    public function index(Request $request): JsonResponse
    {
        $user = Auth::user();
        
        // For now, return empty array or notifications from database if table exists
        // TODO: Implement proper notification system with database table
        $notifications = [];
        
        // Check if notifications table exists
        try {
            if (\Schema::hasTable('notifications')) {
                $notifications = \DB::table('notifications')
                    ->where('notifiable_id', $user->id)
                    ->where('notifiable_type', \App\Models\User::class)
                    ->orderBy('created_at', 'desc')
                    ->limit($request->integer('limit', 50))
                    ->get()
                    ->map(function ($notification) {
                        return [
                            'id' => $notification->id,
                            'type' => $notification->type,
                            'data' => json_decode($notification->data, true),
                            'read_at' => $notification->read_at,
                            'created_at' => $notification->created_at,
                        ];
                    });
            }
        } catch (\Exception $e) {
            // Table doesn't exist, return empty array
        }
        
        return response()->json([
            'data' => $notifications,
            'meta' => [
                'total' => count($notifications),
                'unread' => collect($notifications)->whereNull('read_at')->count(),
            ],
        ]);
    }
    
    /**
     * Get unread notifications
     * 
     * GET /api/v1/notifications/unread
     */
    public function unread(Request $request): JsonResponse
    {
        $user = Auth::user();
        
        $notifications = [];
        
        try {
            if (\Schema::hasTable('notifications')) {
                $notifications = \DB::table('notifications')
                    ->where('notifiable_id', $user->id)
                    ->where('notifiable_type', \App\Models\User::class)
                    ->whereNull('read_at')
                    ->orderBy('created_at', 'desc')
                    ->limit($request->integer('limit', 50))
                    ->get()
                    ->map(function ($notification) {
                        return [
                            'id' => $notification->id,
                            'type' => $notification->type,
                            'data' => json_decode($notification->data, true),
                            'created_at' => $notification->created_at,
                        ];
                    });
            }
        } catch (\Exception $e) {
            // Table doesn't exist
        }
        
        return response()->json([
            'data' => $notifications,
            'meta' => [
                'total' => count($notifications),
            ],
        ]);
    }
    
    /**
     * Mark notification as read
     * 
     * POST /api/v1/notifications/{notification}/read
     */
    public function markAsRead(string $notificationId): JsonResponse
    {
        $user = Auth::user();
        
        try {
            if (\Schema::hasTable('notifications')) {
                \DB::table('notifications')
                    ->where('id', $notificationId)
                    ->where('notifiable_id', $user->id)
                    ->where('notifiable_type', \App\Models\User::class)
                    ->update(['read_at' => now()]);
            }
        } catch (\Exception $e) {
            // Table doesn't exist
        }
        
        return response()->json([
            'message' => 'Notification marked as read',
        ]);
    }
    
    /**
     * Mark all notifications as read
     * 
     * POST /api/v1/notifications/read-all
     */
    public function markAllAsRead(): JsonResponse
    {
        $user = Auth::user();
        
        try {
            if (\Schema::hasTable('notifications')) {
                \DB::table('notifications')
                    ->where('notifiable_id', $user->id)
                    ->where('notifiable_type', \App\Models\User::class)
                    ->whereNull('read_at')
                    ->update(['read_at' => now()]);
            }
        } catch (\Exception $e) {
            // Table doesn't exist
        }
        
        return response()->json([
            'message' => 'All notifications marked as read',
        ]);
    }
}

