<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class IdempotencyMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        // only for POST/PUT/PATCH on API routes
        if (!in_array($request->method(), ['POST','PUT','PATCH'])) {
            return $next($request);
        }

        $key = $request->header('Idempotency-Key');
        if (!$key || !is_string($key) || Str::length($key) > 128) {
            return $next($request); // key is optional; no-op if missing
        }

        $tenantId = (string)($request->user()->tenant_id ?? '0');
        $userId   = (string)($request->user()->id ?? '0');
        $cacheKey = "idemp:{$tenantId}:{$userId}:{$key}";

        if ($cached = Cache::get($cacheKey)) {
            return response($cached['body'], $cached['status'], $cached['headers'])
                ->header('X-Idempotency-Replayed', 'true');
        }

        $response = $next($request);

        // store minimal response (5–15 min TTL)
        $ttl = (int)config('app.idempotency_ttl', 900);
        Cache::put($cacheKey, [
            'status'  => $response->getStatusCode(),
            'headers' => array_filter($response->headers->all(), fn($h) => !in_array(strtolower($h[0] ?? ''), ['set-cookie'])),
            'body'    => $response->getContent(),
        ], $ttl);

        return $response->header('X-Idempotency-Key', $key);
    }
}
