<?php

namespace App\Jobs;

use App\Domain\Checklists\Models\ChecklistTemplate;
use App\Domain\Checklists\Repositories\ChecklistInstanceRepository;
use App\Models\Tenant;
use App\Models\User;
use App\Services\Metrics\Metrics;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class ChecklistAutoCreateDailyJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function tags(): array
    {
        return ['checklist', 'gate'];
    }

    public function handle(ChecklistInstanceRepository $repository): void
    {
        $todayIst = Carbon::now('Asia/Kolkata')->startOfDay();

        Tenant::query()->each(function (Tenant $tenant) use ($todayIst, $repository): void {
            // Set tenant session variable for RLS policies
            \App\Http\Middleware\SetPostgresSessionTenant::setTenantSessionVariable($tenant->id);
            
            try {
                ChecklistTemplate::query()
                    ->where('tenant_id', $tenant->id)
                    ->where('active', true)
                    ->get()
                    ->each(function (ChecklistTemplate $template) use ($tenant, $repository, $todayIst): void {
                        $assignees = $this->resolveAssignees($tenant, $template->role);
                        $tasks = is_array($template->tasks) ? $template->tasks : [];

                        foreach ($assignees as $assignee) {
                            $repository->firstOrCreateDaily(
                                tenantId: $tenant->id,
                                templateId: $template->id,
                                role: $template->role,
                                assigneeUserId: $assignee->id,
                                dateIst: $todayIst,
                                shift: 'Daily',
                                tasks: $tasks,
                            );
                            
                            // Send metrics
                            Metrics::count('ChecklistSubmitted', 1, [
                                'tenant_id' => $tenant->id,
                                'role' => $template->role,
                                'template_id' => $template->id,
                            ]);
                        }
                    });
            } finally {
                // Clear tenant session variable after processing
                \App\Http\Middleware\SetPostgresSessionTenant::clearTenantSessionVariable();
            }
        });
    }

    /**
     * @return Collection<int, User>
     */
    private function resolveAssignees(Tenant $tenant, string $role): Collection
    {
        return User::query()
            ->where('tenant_id', $tenant->id)
            ->whereHas('roles', fn ($query) => $query->where('name', $role))
            ->get();
    }
}

