<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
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

        // Calculate request hash to prevent key reuse with different bodies
        $requestBody = $request->getContent();
        $reqHash = hash('sha256', $request->method()."\n".$request->path()."\n".$requestBody);

        if ($cached = Cache::get($cacheKey)) {
            if (($cached['req_hash'] ?? '') !== $reqHash) {
                Log::warning('Idempotency key reused with different request', [
                    'idempotency_key' => $key,
                    'user_id' => $userId,
                    'tenant_id' => $tenantId,
                    'request_id' => $request->header('X-Request-ID'),
                    'method' => $request->method(),
                    'path' => $request->path(),
                ]);
                
                return response()->json([
                    'message' => 'Idempotency key re-used with different request.',
                    'code' => 'IDEMPOTENCY_MISMATCH',
                ], 409);
            }
            
            Log::info('Idempotency replay', [
                'idempotency_key' => $key,
                'user_id' => $userId,
                'tenant_id' => $tenantId,
                'request_id' => $request->header('X-Request-ID'),
                'method' => $request->method(),
                'path' => $request->path(),
            ]);
            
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
            'req_hash'=> $reqHash,
        ], $ttl);

        Log::info('Idempotency response cached', [
            'idempotency_key' => $key,
            'user_id' => $userId,
            'tenant_id' => $tenantId,
            'request_id' => $request->header('X-Request-ID'),
            'method' => $request->method(),
            'path' => $request->path(),
            'status' => $response->getStatusCode(),
            'ttl' => $ttl,
        ]);

        return $response->header('X-Idempotency-Key', $key);
    }
}
