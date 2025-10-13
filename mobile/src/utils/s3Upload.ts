/**
 * S3 Upload Utility
 * 
 * Handles photo uploads to S3 via presigned URLs
 */

import httpClient from './http';
import * as FileSystem from 'expo-file-system';

interface PresignedUrlResponse {
  presigned_url: string;
  file_url: string;
  key: string;
}

/**
 * Upload a photo to S3 via presigned URL
 * @param localUri - Local file URI
 * @param folder - S3 folder (e.g., 'checklist', 'incident')
 * @returns Public URL of uploaded file
 */
export async function uploadPhotoToS3(localUri: string, folder: string): Promise<string> {
  try {
    // Step 1: Get presigned URL from backend
    const fileExtension = localUri.split('.').pop() || 'jpg';
    const fileName = `${folder}/${Date.now()}.${fileExtension}`;

    const presignedResponse = await httpClient.post<PresignedUrlResponse>(
      '/api/v1/uploads/presigned-url',
      {
        file_name: fileName,
        content_type: `image/${fileExtension}`,
      }
    );

    const { presigned_url, file_url } = presignedResponse.data;

    // Step 2: Read file as base64
    const fileInfo = await FileSystem.getInfoAsync(localUri);
    if (!fileInfo.exists) {
      throw new Error('File not found');
    }

    // Step 3: Upload to S3 using presigned URL
    const uploadResponse = await FileSystem.uploadAsync(presigned_url, localUri, {
      httpMethod: 'PUT',
      uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
    });

    if (uploadResponse.status !== 200) {
      throw new Error(`Upload failed with status ${uploadResponse.status}`);
    }

    // Step 4: Return public URL
    return file_url;
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error('Failed to upload photo');
  }
}

/**
 * Upload multiple photos to S3
 * @param localUris - Array of local file URIs
 * @param folder - S3 folder
 * @returns Array of public URLs
 */
export async function uploadPhotosToS3(localUris: string[], folder: string): Promise<string[]> {
  const uploadPromises = localUris.map((uri) => uploadPhotoToS3(uri, folder));
  return Promise.all(uploadPromises);
}

