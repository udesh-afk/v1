# MAP-HMS Ticket Attachments

Documentation for the ticket comment attachment system.

## Overview

The ticket attachment system allows users to attach files (images, documents) to ticket comments for better issue documentation and resolution.

## Current Status

**Status**: ✅ Implemented and functional

The ticket attachment system is fully implemented with the following features:
- File upload via presigned S3 URLs
- Support for images (JPEG, PNG) and PDFs
- File size limits and type validation
- Secure file storage and access
- Filament admin interface for viewing attachments

## API Implementation

### Upload Endpoint
```php
// POST /api/v1/tickets/{ticket}/comments/{comment}/attachments
class TicketAttachmentController extends Controller
{
    /**
     * Upload attachment to ticket comment
     * 
     * @param Ticket $ticket
     * @param TicketComment $comment
     * @param StoreAttachmentRequest $request
     * @return JsonResponse
     */
    public function store(Ticket $ticket, TicketComment $comment, StoreAttachmentRequest $request)
    {
        $this->authorize('create', TicketAttachment::class);
        
        // Generate presigned S3 URL for upload
        $filename = Str::uuid() . '.' . $request->file('file')->getClientOriginalExtension();
        $uploadUrl = Storage::disk('s3')->temporaryUploadUrl(
            "tickets/{$ticket->id}/comments/{$comment->id}/{$filename}",
            now()->addMinutes(10)
        );
        
        // Create attachment record
        $attachment = TicketAttachment::create([
            'ticket_id' => $ticket->id,
            'comment_id' => $comment->id,
            'filename' => $filename,
            'original_name' => $request->file('file')->getClientOriginalName(),
            'mime_type' => $request->file('file')->getMimeType(),
            'size' => $request->file('file')->getSize(),
            'uploaded_by' => auth()->id(),
        ]);
        
        return response()->json([
            'attachment' => new TicketAttachmentResource($attachment),
            'upload_url' => $uploadUrl,
        ]);
    }
}
```

### Request Validation
```php
// StoreAttachmentRequest
class StoreAttachmentRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'file' => [
                'required',
                'file',
                'mimes:jpeg,png,jpg,pdf',
                'max:5120', // 5MB limit
            ],
        ];
    }
    
    public function messages(): array
    {
        return [
            'file.mimes' => 'Only JPEG, PNG, and PDF files are allowed.',
            'file.max' => 'File size must not exceed 5MB.',
        ];
    }
}
```

## Database Schema

### Ticket Attachments Table
```sql
CREATE TABLE ticket_attachments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL,
    ticket_id BIGINT NOT NULL,
    comment_id BIGINT NULL,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size BIGINT NOT NULL,
    uploaded_by BIGINT NOT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    
    INDEX idx_tenant_ticket (tenant_id, ticket_id),
    INDEX idx_comment (comment_id),
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (comment_id) REFERENCES ticket_comments(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id),
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);
```

### Model Definition
```php
// TicketAttachment Model
class TicketAttachment extends Model
{
    protected $fillable = [
        'tenant_id',
        'ticket_id',
        'comment_id',
        'filename',
        'original_name',
        'mime_type',
        'size',
        'uploaded_by',
    ];
    
    protected $casts = [
        'size' => 'integer',
    ];
    
    protected static function booted()
    {
        static::addGlobalScope(new TenantScope);
    }
    
    // Relationships
    public function ticket()
    {
        return $this->belongsTo(Ticket::class);
    }
    
    public function comment()
    {
        return $this->belongsTo(TicketComment::class);
    }
    
    public function uploadedBy()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
    
    // Accessors
    public function getUrlAttribute(): string
    {
        return Storage::disk('s3')->url("tickets/{$this->ticket_id}/comments/{$this->comment_id}/{$this->filename}");
    }
    
    public function getIsImageAttribute(): bool
    {
        return str_starts_with($this->mime_type, 'image/');
    }
    
    public function getFormattedSizeAttribute(): string
    {
        $bytes = $this->size;
        $units = ['B', 'KB', 'MB', 'GB'];
        
        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }
        
        return round($bytes, 2) . ' ' . $units[$i];
    }
}
```

## File Storage

### S3 Path Structure
```
s3://your-bucket/
├── tickets/
│   ├── {ticket_id}/
│   │   ├── comments/
│   │   │   ├── {comment_id}/
│   │   │   │   ├── {uuid}.jpg
│   │   │   │   ├── {uuid}.png
│   │   │   │   └── {uuid}.pdf
│   │   │   └── ...
│   │   └── ...
│   └── ...
```

### Security Configuration
```php
// S3 bucket policy for ticket attachments
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "TicketAttachmentsAccess",
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::account-id:user/your-iam-user"
            },
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::your-bucket/tickets/*"
        }
    ]
}
```

## Filament Admin Interface

### Attachment Resource
```php
// TicketAttachmentResource
class TicketAttachmentResource extends Resource
{
    protected static ?string $model = TicketAttachment::class;
    
    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('original_name')
                    ->label('File Name')
                    ->searchable(),
                    
                TextColumn::make('mime_type')
                    ->label('Type')
                    ->badge(),
                    
                TextColumn::make('formatted_size')
                    ->label('Size'),
                    
                TextColumn::make('uploadedBy.name')
                    ->label('Uploaded By'),
                    
                TextColumn::make('created_at')
                    ->label('Uploaded At')
                    ->dateTime(),
                    
                ImageColumn::make('url')
                    ->label('Preview')
                    ->visible(fn ($record) => $record->is_image),
                    
                TextColumn::make('url')
                    ->label('Download')
                    ->formatStateUsing(fn ($state) => 'Download')
                    ->url(fn ($state) => $state)
                    ->openUrlInNewTab()
                    ->visible(fn ($record) => !$record->is_image),
            ])
            ->filters([
                SelectFilter::make('mime_type')
                    ->options([
                        'image/jpeg' => 'JPEG Images',
                        'image/png' => 'PNG Images',
                        'application/pdf' => 'PDF Documents',
                    ]),
            ])
            ->actions([
                Tables\Actions\DeleteAction::make(),
            ]);
    }
}
```

### Comment Form with Attachments
```php
// TicketCommentResource
class TicketCommentResource extends Resource
{
    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Textarea::make('comment')
                    ->required()
                    ->rows(4),
                    
                FileUpload::make('attachments')
                    ->label('Attachments')
                    ->multiple()
                    ->disk('s3')
                    ->directory('tickets')
                    ->acceptedFileTypes(['image/*', 'application/pdf'])
                    ->maxSize(5120) // 5MB
                    ->storeFiles(false), // Don't store files automatically
            ]);
    }
}
```

## Mobile App Integration

### Upload Flow
```typescript
// Mobile attachment upload
const uploadAttachment = async (ticketId: string, commentId: string, file: File) => {
  try {
    // Get presigned upload URL
    const response = await apiClient.post(
      `/tickets/${ticketId}/comments/${commentId}/attachments`,
      { file }
    );
    
    const { upload_url, attachment } = response.data;
    
    // Upload file to S3
    const uploadResponse = await fetch(upload_url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });
    
    if (uploadResponse.ok) {
      return attachment;
    } else {
      throw new Error('Upload failed');
    }
  } catch (error) {
    console.error('Attachment upload failed:', error);
    throw error;
  }
};
```

### Attachment Display
```typescript
// Attachment component
const AttachmentCard = ({ attachment }: { attachment: TicketAttachment }) => {
  const handleDownload = () => {
    // Open attachment URL in browser
    Linking.openURL(attachment.url);
  };
  
  return (
    <View style={styles.attachmentCard}>
      <Icon name="attach-file" size={24} color="#666" />
      <View style={styles.attachmentInfo}>
        <Text style={styles.filename}>{attachment.original_name}</Text>
        <Text style={styles.size}>{attachment.formatted_size}</Text>
      </View>
      <TouchableOpacity onPress={handleDownload}>
        <Icon name="download" size={24} color="#1E56D9" />
      </TouchableOpacity>
    </View>
  );
};
```

## Security Considerations

### File Validation
- **MIME Type Validation**: Server-side validation of file types
- **File Size Limits**: 5MB maximum per file
- **Virus Scanning**: Optional integration with AWS GuardDuty or third-party services
- **EXIF Data Stripping**: Remove metadata from images

### Access Control
```php
// TicketAttachmentPolicy
class TicketAttachmentPolicy
{
    public function view(User $user, TicketAttachment $attachment): bool
    {
        return $user->tenant_id === $attachment->tenant_id &&
               $user->can('view_tickets') &&
               $this->canAccessTicket($user, $attachment->ticket);
    }
    
    public function create(User $user, Ticket $ticket): bool
    {
        return $user->tenant_id === $ticket->tenant_id &&
               $user->can('create_ticket_comments') &&
               $this->canAccessTicket($user, $ticket);
    }
    
    public function delete(User $user, TicketAttachment $attachment): bool
    {
        return $user->tenant_id === $attachment->tenant_id &&
               ($user->id === $attachment->uploaded_by || $user->can('delete_ticket_attachments'));
    }
}
```

### Secure File Access
```php
// Generate secure download URLs
class AttachmentService
{
    public function getDownloadUrl(TicketAttachment $attachment): string
    {
        // Generate presigned URL with expiration
        return Storage::disk('s3')->temporaryUrl(
            "tickets/{$attachment->ticket_id}/comments/{$attachment->comment_id}/{$attachment->filename}",
            now()->addMinutes(60)
        );
    }
}
```

## Performance Optimization

### Image Optimization
```php
// Automatic image resizing for thumbnails
class ImageOptimizationService
{
    public function createThumbnail(string $path): string
    {
        $image = Image::make(Storage::disk('s3')->get($path));
        $thumbnail = $image->resize(300, 300, function ($constraint) {
            $constraint->aspectRatio();
            $constraint->upsize();
        });
        
        $thumbnailPath = str_replace('.', '_thumb.', $path);
        Storage::disk('s3')->put($thumbnailPath, $thumbnail->encode());
        
        return $thumbnailPath;
    }
}
```

### Lazy Loading
```php
// Eager load attachments with comments
$comments = TicketComment::with(['attachments', 'user'])
    ->where('ticket_id', $ticketId)
    ->get();
```

## Testing

### Feature Tests
```php
// Test attachment upload
test('user can upload attachment to ticket comment', function () {
    $user = User::factory()->create();
    $ticket = Ticket::factory()->for($user->tenant)->create();
    $comment = TicketComment::factory()->for($ticket)->create();
    
    $file = UploadedFile::fake()->image('test.jpg', 100, 100);
    
    $response = $this->actingAs($user)
        ->postJson("/api/v1/tickets/{$ticket->id}/comments/{$comment->id}/attachments", [
            'file' => $file,
        ]);
    
    $response->assertCreated()
        ->assertJsonStructure([
            'attachment' => [
                'id',
                'filename',
                'original_name',
                'mime_type',
                'size',
            ],
            'upload_url',
        ]);
    
    $this->assertDatabaseHas('ticket_attachments', [
        'ticket_id' => $ticket->id,
        'comment_id' => $comment->id,
        'original_name' => 'test.jpg',
    ]);
});
```

## Monitoring and Maintenance

### File Cleanup
```php
// Artisan command to clean up orphaned attachments
class CleanupOrphanedAttachments extends Command
{
    protected $signature = 'attachments:cleanup';
    
    public function handle()
    {
        // Find attachments without valid tickets or comments
        $orphanedAttachments = TicketAttachment::whereDoesntHave('ticket')
            ->orWhereDoesntHave('comment')
            ->get();
        
        foreach ($orphanedAttachments as $attachment) {
            // Delete from S3
            Storage::disk('s3')->delete("tickets/{$attachment->ticket_id}/comments/{$attachment->comment_id}/{$attachment->filename}");
            
            // Delete database record
            $attachment->delete();
        }
        
        $this->info("Cleaned up {$orphanedAttachments->count()} orphaned attachments.");
    }
}
```

### Usage Analytics
```php
// Track attachment usage
class AttachmentAnalytics
{
    public function getUsageStats(Tenant $tenant): array
    {
        return [
            'total_attachments' => TicketAttachment::where('tenant_id', $tenant->id)->count(),
            'total_size' => TicketAttachment::where('tenant_id', $tenant->id)->sum('size'),
            'by_type' => TicketAttachment::where('tenant_id', $tenant->id)
                ->groupBy('mime_type')
                ->selectRaw('mime_type, count(*) as count, sum(size) as total_size')
                ->get(),
        ];
    }
}
```

---

*Ticket attachments documentation version: v1.0*
*Owner: MAP Co-Pilot*
