<?php

namespace App\Services\Notify;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;

class PushNotifier
{
    public function enabled(): bool
    {
        return (bool)config('services.fcm.enabled') && config('services.fcm.server_key');
    }

    public function toToken(string $token, string $title, string $body, array $data = []): void
    {
        if (!$this->enabled()) { Log::info('FCM no-op'); return; }

        $payload = [
            'to' => $token,
            'notification' => ['title' => $title, 'body' => $body],
            'data' => $data,
        ];

        Http::withHeaders([
            'Authorization' => 'key='.config('services.fcm.server_key'),
            'Content-Type'  => 'application/json',
        ])->post('https://fcm.googleapis.com/fcm/send', $payload)->throwIf(function ($res) {
            return $res->failed();
        });
    }

    public function toUser(int $userId, string $title, string $body, array $data = []): void
    {
        $tokens = \DB::table('push_device_tokens')->where('user_id', $userId)->pluck('token');
        foreach ($tokens as $t) $this->toToken($t, $title, $body, $data);
    }

    public function toTopic(string $topic, string $title, string $body, array $data = []): void
    {
        if (!$this->enabled()) { Log::info('FCM no-op'); return; }

        $payload = [
            'to' => '/topics/'.$topic,
            'notification' => ['title' => $title, 'body' => $body],
            'data' => $data,
        ];

        Http::withHeaders([
            'Authorization' => 'key='.config('services.fcm.server_key'),
            'Content-Type'  => 'application/json',
        ])->post('https://fcm.googleapis.com/fcm/send', $payload)->throw();
    }
}
