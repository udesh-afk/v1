<?php

namespace App\Jobs;

use App\Events\StudentActivated;
use App\Models\ImportJob;
use App\Models\Student;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use League\Csv\Reader;
use Throwable;

class ProcessStudentImportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public ImportJob $importJob) {}

    public function handle(): void
    {
        $job = $this->importJob->fresh();

        if (! $job || $job->status === 'Completed') {
            return;
        }

        $job->forceFill(['status' => 'Processing'])->save();

        try {
            $this->processCsv($job);

            $job->forceFill([
                'status' => 'Completed',
                'committed_at' => now(),
            ])->save();
        } catch (Throwable $exception) {
            $job->forceFill([
                'status' => 'Failed',
                'meta' => array_merge($job->meta ?? [], [
                    'error' => $exception->getMessage(),
                ]),
            ])->save();

            throw $exception;
        }
    }

    private function processCsv(ImportJob $job): void
    {
        $contents = Storage::get($job->filename);

        if ($contents === false) {
            throw new \RuntimeException('Unable to load import file for processing.');
        }

        $csv = Reader::createFromString($contents);
        $csv->setHeaderOffset(0);

        $inserted = 0;
        $updated = 0;
        $activated = 0;

        DB::transaction(function () use ($csv, $job, &$inserted, &$updated, &$activated): void {
            foreach ($csv->getRecords() as $row) {
                $normalized = array_map(fn ($value) => is_string($value) ? trim($value) : $value, array_change_key_case($row, CASE_LOWER));
                $studentUid = $normalized['student_uid'] ?? null;

                if (empty($studentUid)) {
                    continue;
                }

                $mapId = Str::upper($normalized['map_student_id'] ?? ('STD-'.$studentUid));
                $name = $normalized['name'] ?? ('Student '.$studentUid);
                $phone = $normalized['phone'] ?? null;

                // Check if student already exists by student_uid (primary identifier)
                // NOTE: tenant_id removed - we're in tenant context, no tenant_id column in tenant DB
                $existingStudent = Student::query()
                    ->where('student_uid', $studentUid)
                    ->with('user')
                    ->first();

                if ($existingStudent) {
                    // Update existing student
                    $existingStudent->forceFill([
                        'map_student_id' => $mapId,
                    ])->save();

                    if ($existingStudent->user) {
                        $existingStudent->user->forceFill([
                            'name' => $name,
                            'phone' => $phone,
                        ])->save();
                    }

                    $updated++;
                    continue;
                }

                // Check if student exists by map_student_id (secondary identifier)
                // NOTE: tenant_id removed - we're in tenant context, no tenant_id column in tenant DB
                $existingByMapId = Student::query()
                    ->where('map_student_id', $mapId)
                    ->with('user')
                    ->first();

                if ($existingByMapId) {
                    // Update existing student with new UID
                    $existingByMapId->forceFill([
                        'student_uid' => $studentUid,
                    ])->save();

                    if ($existingByMapId->user) {
                        $existingByMapId->user->forceFill([
                            'name' => $name,
                            'phone' => $phone,
                        ])->save();
                    }

                    $updated++;
                    continue;
                }

                // Create new student
                // NOTE: tenant_id for User is still required (central DB), but Student doesn't need it (tenant DB)
                $user = User::factory()->create([
                    'tenant_id' => $job->tenant_id,
                    'name' => $name,
                    'phone' => $phone ?? '+91987654' . rand(1000, 9999),
                    'kind' => 'student',
                ]);

                // NOTE: tenant_id removed - we're in tenant context, no tenant_id column in tenant DB
                $student = Student::query()->create([
                    'user_id' => $user->id,
                    'student_uid' => $studentUid,
                    'map_student_id' => $mapId,
                    'guardian' => [],
                    'medical_notes' => [],
                    'correspondence_address' => [],
                ]);

                // Fire activation event for new students
                event(new StudentActivated($student));
                $activated++;

                $inserted++;
            }
        });

        $job->forceFill([
            'meta' => array_merge($job->meta ?? [], [
                'inserted' => $inserted,
                'updated' => $updated,
                'activated' => $activated,
            ]),
        ])->save();
    }
}
