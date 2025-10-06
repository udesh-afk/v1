<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AttachmentController extends Controller
{
    public function presign(Request $req, int $ticketId)
    {
        $user = $req->user();
        // For now, allow any authenticated user to presign attachments
        // TODO: Add proper authorization based on ticket access

        $data = $req->validate([
            'filename' => ['required','string','max:160'],
            'mime'     => ['required','string','max:100', Rule::in(['image/jpeg','image/png','image/webp','application/pdf'])],
            'size'     => ['required','integer','min:1','max:'.((int)env('MAX_UPLOAD_MB',10)*1024*1024)],
        ]);

        // Check if S3 is configured
        if (!config('services.fcm.enabled') || !config('filesystems.disks.s3.key')) {
            return response()->json([
                'message' => 'File attachments not configured',
                'upload_url' => null,
                'attachment_key' => null,
                'expires_in' => 0,
                'max_bytes' => (int)$data['size'],
                'mime' => $data['mime'],
            ]);
        }

        $disk = Storage::disk('s3');
        $path = sprintf('tenants/%d/tickets/%d/%s', $user->tenant_id, $ticketId, uniqid().'_'.$data['filename']);

        try {
            // Build presigned PUT URL using AWS client
            $client = $disk->getAdapter()->getClient(); // Aws\S3\S3Client
            $cmd = $client->getCommand('PutObject', [
                'Bucket'      => config('filesystems.disks.s3.bucket'),
                'Key'         => $path,
                'ContentType' => $data['mime'],
                'ACL'         => 'private',
            ]);
            $request = $client->createPresignedRequest($cmd, '+10 minutes');
            $uploadUrl = (string) $request->getUri();
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'S3 not available: ' . $e->getMessage(),
                'upload_url' => null,
                'attachment_key' => null,
                'expires_in' => 0,
                'max_bytes' => (int)$data['size'],
                'mime' => $data['mime'],
            ], 503);
        }

        return response()->json([
            'upload_url'    => $uploadUrl,
            'attachment_key'=> $path,
            'expires_in'    => 600,
            'max_bytes'     => (int)$data['size'],
            'mime'          => $data['mime'],
        ]);
    }
}
