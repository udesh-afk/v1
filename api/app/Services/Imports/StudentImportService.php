<?php

namespace App\Services\Imports;

use App\Jobs\ProcessStudentImportJob;
use App\Models\ImportJob;
use App\Models\Student;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use League\Csv\Reader;
use Symfony\Component\HttpFoundation\Response;

class StudentImportService
{
    public function dryRun(array $data): ImportJob
    {
        /** @var UploadedFile $file */
        $file = $data['file'];

        $path = $file->store('imports');

        $job = ImportJob::query()->create([
            'tenant_id' => auth()->user()->tenant_id,
            'kind' => 'students',
            'status' => 'DryRun',
            'filename' => $path,
            'meta' => [
                'original_name' => $file->getClientOriginalName(),
            ],
            'total_rows' => 0,
            'error_rows' => 0,
        ]);

        $this->evaluateCsv($job);

        return $job->fresh('errors');
    }

    public function commit(ImportJob $job): void
    {
        $tenantId = auth()->user()->tenant_id;

        if ($job->tenant_id !== $tenantId) {
            abort(Response::HTTP_FORBIDDEN, 'You cannot commit imports from another tenant.');
        }

        if ($job->status !== 'DryRunOK') {
            abort(Response::HTTP_UNPROCESSABLE_ENTITY, 'Import job must pass dry-run before commit.');
        }

        $job->forceFill([
            'status' => 'Queued',
        ])->save();

        ProcessStudentImportJob::dispatch($job);
    }

    private function evaluateCsv(ImportJob $job): void
    {
        $contents = Storage::get($job->filename);

        if ($contents === false) {
            abort(Response::HTTP_BAD_REQUEST, 'Unable to read uploaded file.');
        }

        $csv = Reader::createFromString($contents);

        $csv->setHeaderOffset(0);

        $headers = array_map('strtolower', $csv->getHeader());
        $requiredHeaders = ['student_uid', 'name', 'phone', 'gender'];

        $job->errors()->delete();

        $missing = array_diff($requiredHeaders, $headers);

        foreach ($missing as $missingHeader) {
            $job->errors()->create([
                'row_number' => 0,
                'code' => 'missing_header',
                'message' => sprintf('Missing required header %s', $missingHeader),
                'row_snapshot' => null,
            ]);
        }

        $seenUids = [];
        $totalRows = 0;

        foreach ($csv->getRecords() as $rowNumber => $row) {
            $totalRows++;
            $rowIndex = $rowNumber + 2; // account for header row being 1
            $normalizedRow = array_change_key_case($row, CASE_LOWER);

            $snapshot = Arr::only($normalizedRow, array_merge($requiredHeaders, ['gender', 'phone']));

            foreach ($requiredHeaders as $field) {
                if (empty($normalizedRow[$field] ?? null)) {
                    $job->errors()->create([
                        'row_number' => $rowIndex,
                        'code' => 'required',
                        'message' => sprintf('Field %s is required.', $field),
                        'row_snapshot' => $snapshot,
                    ]);
                }
            }

            $uid = $normalizedRow['student_uid'] ?? null;
            if ($uid !== null) {
                if (isset($seenUids[$uid])) {
                    $job->errors()->create([
                        'row_number' => $rowIndex,
                        'code' => 'duplicate_student_uid',
                        'message' => sprintf('Duplicate student UID %s found (first seen at row %d).', $uid, $seenUids[$uid]),
                        'row_snapshot' => $snapshot,
                    ]);
                } else {
                    $seenUids[$uid] = $rowIndex;
                }
            }
            $gender = $normalizedRow['gender'] ?? null;
            if ($gender && ! in_array(strtolower($gender), ['male', 'female', 'other'], true)) {
                $job->errors()->create([
                    'row_number' => $rowIndex,
                    'code' => 'invalid_gender',
                    'message' => sprintf('Invalid gender value %s. Allowed: Male, Female, Other.', $gender),
                    'row_snapshot' => $snapshot,
                ]);
            }

            $phone = $normalizedRow['phone'] ?? null;
            if ($phone && ! preg_match('/^\+?[0-9]{10,15}$/', $phone)) {
                $job->errors()->create([
                    'row_number' => $rowIndex,
                    'code' => 'invalid_phone',
                    'message' => 'Phone must be 10-15 digits optionally prefixed with +.',
                    'row_snapshot' => $snapshot,
                ]);
            }

            if ($uid !== null && Student::query()
                ->where('tenant_id', $job->tenant_id)
                ->where('student_uid', $uid)
                ->exists()) {
                $job->errors()->create([
                    'row_number' => $rowIndex,
                    'code' => 'existing_student_uid',
                    'message' => sprintf('Student UID %s already exists for this tenant.', $uid),
                    'row_snapshot' => $snapshot,
                ]);
            }
        }

        $job->forceFill([
            'total_rows' => $totalRows,
            'error_rows' => $job->errors()->count(),
            'status' => $job->errors()->exists() ? 'DryRunErrors' : 'DryRunOK',
        ])->save();
    }
}
