<?php

namespace App\Services;

use App\Enums\OutPassStatus;
use App\Models\Domain\OutPass\OutPass;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Log;

class OutPassExpiryService
{
    /**
     * Mark pending out-passes as expired when they are older than the grace window.
     *
     * @param  string|null  $tenantId
     * @param  \DateTimeInterface|null  $cutoff
     * @param  int  $hours
     */
    public function expirePendingOlderThan(?string $tenantId = null, ?\DateTimeInterface $cutoff = null, int $hours = 24): int
    {
        $cutoffAt = CarbonImmutable::instance($cutoff ?? now())->subHours($hours);

        $query = OutPass::query()
            ->where('status', OutPassStatus::PENDING)
            ->where('requested_at', '<', $cutoffAt);

        if ($tenantId !== null) {
            $query->where('tenant_id', $tenantId);
        }

        $expiredCount = 0;

        $query->chunkById(100, function ($outPasses) use (&$expiredCount): void {
            /** @var \Illuminate\Support\Collection<int, \App\Models\Domain\OutPass\OutPass> $outPasses */
            $outPasses->each(function (OutPass $outPass) use (&$expiredCount): void {
                $previous = $outPass->status;
                $outPass->forceFill([
                    'status' => OutPassStatus::EXPIRED,
                    'decided_at' => now(),
                    'note' => 'Automatically expired after 24 hours with no decision',
                    'decision_by' => null,
                ])->save();

                $outPass->recordHistory(
                    $previous,
                    OutPassStatus::EXPIRED,
                    'Auto-expired after 24 hours with no rector action'
                );

                $expiredCount++;
            });
        });

        if ($expiredCount > 0) {
            Log::info('RECTOR_OUTPASS_EXPIRE', [
                'tenant_id' => $tenantId,
                'count' => $expiredCount,
            ]);
        }

        return $expiredCount;
    }
}
