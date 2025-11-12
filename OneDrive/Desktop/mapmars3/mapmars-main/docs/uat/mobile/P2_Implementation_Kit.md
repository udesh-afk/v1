# P2 Mobile Enhancements - Implementation Kit

**Ready-to-paste code blocks for immediate P2 development**

## 1. Idempotency Middleware (Backend)

### `api/app/Http/Middleware/IdempotencyMiddleware.php`

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class IdempotencyMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        // Only apply to POST/PUT/PATCH requests
        if (!in_array($request->method(), ['POST', 'PUT', 'PATCH'])) {
            return $next($request);
        }

        // Only apply if idempotency is enabled
        if (!config('features.idempotency_enabled', false)) {
            return $next($request);
        }

        $idempotencyKey = $request->header('Idempotency-Key');
        if (!$idempotencyKey) {
            return $next($request);
        }

        $user = Auth::user();
        if (!$user) {
            return $next($request);
        }

        // Create cache key: tenant:user:key
        $cacheKey = sprintf(
            'idempotency:%s:%s:%s',
            $user->tenant_id,
            $user->id,
            $idempotencyKey
        );

        $ttl = config('features.idempotency_ttl', 900); // 15 minutes

        // Check if we've seen this request before
        $cachedResponse = Cache::get($cacheKey);
        if ($cachedResponse) {
            return response()->json(
                json_decode($cachedResponse['body'], true),
                $cachedResponse['status'],
                $cachedResponse['headers']
            );
        }

        // Process the request
        $response = $next($request);

        // Cache successful responses (2xx)
        if ($response->getStatusCode() >= 200 && $response->getStatusCode() < 300) {
            Cache::put($cacheKey, [
                'body' => $response->getContent(),
                'status' => $response->getStatusCode(),
                'headers' => $response->headers->all(),
            ], $ttl);
        }

        return $response;
    }
}
```

### Register in `api/app/Http/Kernel.php`

```php
protected $middlewareGroups = [
    'api' => [
        // ... existing middleware
        \App\Http\Middleware\IdempotencyMiddleware::class,
    ],
];
```

## 2. Feature Flags Configuration

### `api/config/features.php` (additions)

```php
<?php

return [
    // ... existing features
    
    'idempotency_enabled' => env('IDEMPOTENCY_ENABLED', false),
    'idempotency_ttl' => env('IDEMPOTENCY_TTL', 900), // 15 minutes
    
    'push_notifications_enabled' => env('FCM_ENABLED', false),
    'file_attachments_enabled' => env('FILES_ENABLED', false),
];
```

## 3. Device Token Registration (Backend)

### `api/app/Http/Controllers/Api/V1/DeviceController.php`

```php
<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\DeviceToken;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class DeviceController extends Controller
{
    public function registerPushToken(Request $request): JsonResponse
    {
        $request->validate([
            'token' => 'required|string|max:255',
            'platform' => 'required|string|in:ios,android',
        ]);

        $user = Auth::user();
        
        // Upsert device token
        DeviceToken::updateOrCreate(
            [
                'user_id' => $user->id,
                'token' => $request->token,
            ],
            [
                'platform' => $request->platform,
                'tenant_id' => $user->tenant_id,
                'last_used_at' => now(),
            ]
        );

        return response()->json([
            'message' => 'Device token registered successfully',
        ]);
    }

    public function unregisterPushToken(Request $request, string $token): JsonResponse
    {
        $user = Auth::user();
        
        DeviceToken::where('user_id', $user->id)
            ->where('token', $token)
            ->delete();

        return response()->json([
            'message' => 'Device token unregistered successfully',
        ]);
    }
}
```

### `api/app/Models/DeviceToken.php`

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DeviceToken extends Model
{
    protected $fillable = [
        'user_id',
        'tenant_id',
        'token',
        'platform',
        'last_used_at',
    ];

    protected $casts = [
        'last_used_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
```

## 4. Push Notification Service

### `api/app/Services/Notify/PushNotifier.php`

```php
<?php

namespace App\Services\Notify;

use App\Models\User;
use App\Models\DeviceToken;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;

class PushNotifier
{
    private ?string $serverKey;
    private bool $enabled;

    public function __construct()
    {
        $this->enabled = config('features.push_notifications_enabled', false);
        $this->serverKey = config('services.fcm.server_key');
    }

    public function toUser(User $user, string $title, string $body, array $data = []): bool
    {
        if (!$this->enabled || !$this->serverKey) {
            Log::info('Push notifications disabled or no FCM key configured');
            return false;
        }

        $tokens = DeviceToken::where('user_id', $user->id)->pluck('token')->toArray();
        
        if (empty($tokens)) {
            Log::info("No device tokens found for user {$user->id}");
            return false;
        }

        return $this->send($tokens, $title, $body, $data);
    }

    public function toTopic(string $topic, string $title, string $body, array $data = []): bool
    {
        if (!$this->enabled || !$this->serverKey) {
            Log::info('Push notifications disabled or no FCM key configured');
            return false;
        }

        return $this->sendToTopic($topic, $title, $body, $data);
    }

    private function send(array $tokens, string $title, string $body, array $data = []): bool
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'key=' . $this->serverKey,
                'Content-Type' => 'application/json',
            ])->post('https://fcm.googleapis.com/fcm/send', [
                'registration_ids' => $tokens,
                'notification' => [
                    'title' => $title,
                    'body' => $body,
                ],
                'data' => $data,
            ]);

            if ($response->successful()) {
                Log::info('Push notification sent successfully', [
                    'tokens_count' => count($tokens),
                    'response' => $response->json(),
                ]);
                return true;
            }

            Log::error('Push notification failed', [
                'status' => $response->status(),
                'response' => $response->body(),
            ]);

            return false;
        } catch (\Exception $e) {
            Log::error('Push notification exception', [
                'error' => $e->getMessage(),
            ]);
            return false;
        }
    }

    private function sendToTopic(string $topic, string $title, string $body, array $data = []): bool
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'key=' . $this->serverKey,
                'Content-Type' => 'application/json',
            ])->post('https://fcm.googleapis.com/fcm/send', [
                'to' => '/topics/' . $topic,
                'notification' => [
                    'title' => $title,
                    'body' => $body,
                ],
                'data' => $data,
            ]);

            return $response->successful();
        } catch (\Exception $e) {
            Log::error('Topic push notification failed', [
                'topic' => $topic,
                'error' => $e->getMessage(),
            ]);
            return false;
        }
    }
}
```

## 5. File Attachment Presign (Backend)

### `api/app/Http/Controllers/Api/V1/AttachmentController.php`

```php
<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AttachmentController extends Controller
{
    public function presign(Request $request, Ticket $ticket): JsonResponse
    {
        $request->validate([
            'filename' => 'required|string|max:255',
            'mime' => 'required|string|max:100',
            'size' => 'required|integer|min:1|max:' . (config('files.max_upload_mb', 10) * 1024 * 1024),
        ]);

        // Validate MIME type
        $allowedMimes = [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'application/pdf',
            'text/plain',
        ];

        if (!in_array($request->mime, $allowedMimes)) {
            return response()->json([
                'errors' => [
                    'mime' => ['File type not allowed'],
                ],
            ], 422);
        }

        $user = auth()->user();
        $extension = pathinfo($request->filename, PATHINFO_EXTENSION);
        $attachmentKey = sprintf(
            'tenants/%s/tickets/%s/attachments/%s.%s',
            $user->tenant_id,
            $ticket->id,
            Str::uuid(),
            $extension
        );

        $uploadUrl = Storage::disk('s3')->temporaryUploadUrl(
            $attachmentKey,
            now()->addMinutes(30),
            [
                'Content-Type' => $request->mime,
            ]
        );

        return response()->json([
            'upload_url' => $uploadUrl,
            'attachment_key' => $attachmentKey,
            'expires_in' => 1800, // 30 minutes
        ]);
    }
}
```

### Migration for ticket_comments

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ticket_comments', function (Blueprint $table) {
            $table->string('attachment_key')->nullable()->after('body');
            $table->string('attachment_mime')->nullable()->after('attachment_key');
            $table->unsignedInteger('attachment_size')->nullable()->after('attachment_mime');
        });
    }

    public function down(): void
    {
        Schema::table('ticket_comments', function (Blueprint $table) {
            $table->dropColumn(['attachment_key', 'attachment_mime', 'attachment_size']);
        });
    }
};
```

## 6. Mobile Offline Queue Store

### `mobile/src/store/offlineQueue.ts`

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { create } from 'zustand';
import httpClient from '../utils/http';

interface QueuedAction {
  id: string;
  method: string;
  url: string;
  body?: any;
  headers?: Record<string, string>;
  idempotencyKey: string;
  createdAt: number;
  retryCount: number;
  lastError?: string;
}

interface OfflineQueueState {
  queue: QueuedAction[];
  isOnline: boolean;
  isRetrying: boolean;
  addToQueue: (action: Omit<QueuedAction, 'id' | 'createdAt' | 'retryCount'>) => void;
  retryQueue: () => Promise<void>;
  clearQueue: () => void;
  removeFromQueue: (id: string) => void;
}

const STORAGE_KEY = 'offline_queue';
const MAX_RETRY_COUNT = 3;
const RETRY_DELAYS = [1000, 2000, 5000]; // 1s, 2s, 5s

export const useOfflineQueue = create<OfflineQueueState>((set, get) => ({
  queue: [],
  isOnline: true,
  isRetrying: false,

  addToQueue: async (action) => {
    const newAction: QueuedAction = {
      ...action,
      id: `${Date.now()}-${Math.random()}`,
      createdAt: Date.now(),
      retryCount: 0,
    };

    const { queue } = get();
    const updatedQueue = [...queue, newAction];
    
    set({ queue: updatedQueue });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedQueue));

    // Try immediately if online
    if (get().isOnline) {
      get().retryQueue();
    }
  },

  retryQueue: async () => {
    const { queue, isRetrying } = get();
    if (isRetrying || queue.length === 0) return;

    set({ isRetrying: true });

    const updatedQueue = [...queue];
    const promises: Promise<void>[] = [];

    for (const action of updatedQueue) {
      if (action.retryCount >= MAX_RETRY_COUNT) {
        // Remove failed actions after max retries
        const index = updatedQueue.findIndex(a => a.id === action.id);
        if (index !== -1) {
          updatedQueue.splice(index, 1);
        }
        continue;
      }

      promises.push(
        (async () => {
          try {
            const delay = RETRY_DELAYS[Math.min(action.retryCount, RETRY_DELAYS.length - 1)];
            await new Promise(resolve => setTimeout(resolve, delay));

            await httpClient.request({
              method: action.method,
              url: action.url,
              data: action.body,
              headers: {
                ...action.headers,
                'Idempotency-Key': action.idempotencyKey,
              },
            });

            // Remove successful action
            const index = updatedQueue.findIndex(a => a.id === action.id);
            if (index !== -1) {
              updatedQueue.splice(index, 1);
            }
          } catch (error) {
            // Increment retry count
            const index = updatedQueue.findIndex(a => a.id === action.id);
            if (index !== -1) {
              updatedQueue[index].retryCount += 1;
              updatedQueue[index].lastError = error instanceof Error ? error.message : 'Unknown error';
            }
          }
        })()
      );
    }

    await Promise.allSettled(promises);

    set({ 
      queue: updatedQueue, 
      isRetrying: false 
    });
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedQueue));
  },

  clearQueue: async () => {
    set({ queue: [] });
    await AsyncStorage.removeItem(STORAGE_KEY);
  },

  removeFromQueue: async (id: string) => {
    const { queue } = get();
    const updatedQueue = queue.filter(action => action.id !== id);
    
    set({ queue: updatedQueue });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedQueue));
  },
}));

// Monitor network status
NetInfo.addEventListener(state => {
  const { isRetrying } = useOfflineQueue.getState();
  
  useOfflineQueue.setState({ isOnline: state.isConnected ?? false });
  
  if (state.isConnected && !isRetrying) {
    useOfflineQueue.getState().retryQueue();
  }
});

// Load queue from storage on app start
AsyncStorage.getItem(STORAGE_KEY).then(data => {
  if (data) {
    try {
      const queue = JSON.parse(data);
      useOfflineQueue.setState({ queue });
    } catch (error) {
      console.error('Failed to load offline queue:', error);
    }
  }
});
```

## 7. Mobile Push Token Registration

### `mobile/src/services/pushNotifications.ts`

```typescript
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import httpClient from '../utils/http';
import { useAuthStore } from '../store/auth';

// Configure notification handling
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const registerForPushNotifications = async (): Promise<string | null> => {
  if (!Device.isDevice) {
    console.warn('Push notifications only work on physical devices');
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('Push notification permission not granted');
    return null;
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  
  // Register with backend
  try {
    await httpClient.post('/devices/push/register', {
      token,
      platform: Platform.OS,
    });

    console.log('Push token registered successfully');
  } catch (error) {
    console.error('Failed to register push token:', error);
  }

  // Configure notification channels for Android
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  return token;
};

export const getNotificationTopics = (userRole: string, userId?: string): string[] => {
  const topics: string[] = [];
  
  switch (userRole) {
    case 'HK Supervisor':
    case 'RM Supervisor':
      topics.push('tickets');
      break;
    case 'Warden':
      topics.push('attendance');
      break;
    case 'Student':
      if (userId) {
        topics.push(`outpass:${userId}`);
      }
      break;
  }
  
  return topics;
};
```

## 8. Routes Configuration

### Add to `api/routes/api.php`

```php
// Device management
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/devices/push/register', [DeviceController::class, 'registerPushToken']);
    Route::delete('/devices/push/{token}', [DeviceController::class, 'unregisterPushToken']);
});

// File attachments
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/tickets/{ticket}/attachments/presign', [AttachmentController::class, 'presign']);
});
```

## 9. Environment Configuration

### `.env` additions

```bash
# Idempotency
IDEMPOTENCY_ENABLED=true
IDEMPOTENCY_TTL=900

# Push Notifications
FCM_ENABLED=false
FCM_SERVER_KEY=
FCM_SENDER_ID=

# File Attachments
FILES_ENABLED=false
FILES_DRIVER=s3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=ap-south-1
AWS_BUCKET=
AWS_URL=
MAX_UPLOAD_MB=10
```

## 10. Jest Mocks for Mobile

### `mobile/jest.setup.js`

```javascript
import '@testing-library/react-native/extend-expect';
import 'react-native-gesture-handler/jestSetup';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(),
  fetch: jest.fn(() => Promise.resolve({ isConnected: true })),
}));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  getExpoPushTokenAsync: jest.fn(() => Promise.resolve({ data: 'mock-token' })),
  setNotificationChannelAsync: jest.fn(),
  AndroidImportance: {
    MAX: 'max',
  },
}));

// Mock expo-device
jest.mock('expo-device', () => ({
  isDevice: true,
}));

// Mock HTTP client for tests
jest.mock('../src/utils/http', () => ({
  __esModule: true,
  default: {
    request: jest.fn(() => Promise.resolve({ data: {} })),
    post: jest.fn(() => Promise.resolve({ data: {} })),
    get: jest.fn(() => Promise.resolve({ data: {} })),
  },
}));
```

---

## Quick Test Commands

```bash
# Test idempotency
KEY=$(uuidgen)
curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/json" \
  -H "Idempotency-Key: $KEY" -d '{"reason":"normal","overnight":false}' \
  http://localhost:8001/api/v1/outpasses
curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/json" \
  -H "Idempotency-Key: $KEY" -d '{"reason":"normal","overnight":false}' \
  http://localhost:8001/api/v1/outpasses
# Second call should return same result

# Test push registration
curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/json" \
  -d '{"token":"mock-fcm-token","platform":"ios"}' \
  http://localhost:8001/api/v1/devices/push/register

# Test file presign
curl -s -H "Authorization: Bearer $SUPERVISOR_TOKEN" -H "Accept: application/json" \
  -d '{"filename":"test.jpg","mime":"image/jpeg","size":1024000}' \
  http://localhost:8001/api/v1/tickets/1/attachments/presign
```

This implementation kit provides all the core code blocks needed to implement P2 features with proper error handling, feature flags, and test infrastructure.
