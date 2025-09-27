<?php

namespace App\Jobs;

use App\Models\ImportJob;
use App\Models\Student;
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

        DB::transaction(function () use ($csv, $job, &$inserted, &$updated): void {
            foreach ($csv->getRecords() as $row) {
                $normalized = array_map(fn ($value) => is_string($value) ? trim($value) : $value, array_change_key_case($row, CASE_LOWER));
                $studentUid = $normalized['student_uid'] ?? null;

                if (empty($studentUid)) {
                    continue;
                }

                $student = Student::query()
                    ->where('tenant_id', $job->tenant_id)
                    ->where('student_uid', $studentUid)
                    ->with('user')
                    ->first();

                $mapId = Str::upper($normalized['map_student_id'] ?? ('STD-'.$studentUid));
                $name = $normalized['name'] ?? ('Student '.$studentUid);
                $phone = $normalized['phone'] ?? null;

                if ($student) {
                    $student->forceFill([
                        'map_student_id' => $mapId,
                    ])->save();

                    if ($student->user) {
                        $student->user->forceFill([
                            'name' => $name,
                            'phone' => $phone,
                        ])->save();
                    }

                    $updated++;

                    continue;
                }

                $user = Student::factory()
                    ->forTenant($job->tenant_id)
                    ->makeUser($name, $phone);

                $student = Student::query()->create([
                    'tenant_id' => $job->tenant_id,
                    'user_id' => $user->id,
                    'student_uid' => $studentUid,
                    'map_student_id' => $mapId,
                    'guardian' => [],
                    'medical_notes' => [],
                    'correspondence_address' => [],
                ]);

                $inserted++;
            }
        });

        $job->forceFill([
            'meta' => array_merge($job->meta ?? [], [
                'inserted' => $inserted,
                'updated' => $updated,
            ]),
        ])->save();
    }
}
