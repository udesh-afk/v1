/**
 * Camera Service
 * Handles photo capture and image processing
 */

import { launchCamera, launchImageLibrary, Asset, ImagePickerResponse } from 'react-native-image-picker';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { Platform } from 'react-native';

export interface PhotoResult {
  uri: string;
  fileName: string;
  type: string;
  fileSize: number;
  width?: number;
  height?: number;
}

export interface PhotoOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0-1
  includeBase64?: boolean;
}

class CameraService {
  private defaultOptions: PhotoOptions = {
    maxWidth: 1920,
    maxHeight: 1920,
    quality: 0.8,
    includeBase64: false,
  };

  /**
   * Request camera permission
   */
  async requestCameraPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.CAMERA,
        android: PERMISSIONS.ANDROID.CAMERA,
      });

      if (!permission) {
        return false;
      }

      const result = await check(permission);

      if (result === RESULTS.GRANTED) {
        return true;
      }

      if (result === RESULTS.DENIED) {
        const requestResult = await request(permission);
        return requestResult === RESULTS.GRANTED;
      }

      return false;
    } catch (error) {
      console.error('[Camera] Permission request failed:', error);
      return false;
    }
  },

  /**
   * Request photo library permission
   */
  async requestPhotoLibraryPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.PHOTO_LIBRARY,
        android: PERMISSIONS.ANDROID.READ_MEDIA_IMAGES || PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
      });

      if (!permission) {
        return false;
      }

      const result = await check(permission);

      if (result === RESULTS.GRANTED) {
        return true;
      }

      if (result === RESULTS.DENIED) {
        const requestResult = await request(permission);
        return requestResult === RESULTS.GRANTED;
      }

      return false;
    } catch (error) {
      console.error('[Camera] Photo library permission request failed:', error);
      return false;
    }
  },

  /**
   * Capture photo from camera
   */
  async capturePhoto(options?: PhotoOptions): Promise<PhotoResult | null> {
    try {
      const hasPermission = await this.requestCameraPermission();
      
      if (!hasPermission) {
        throw new Error('Camera permission denied');
      }

      const mergedOptions = { ...this.defaultOptions, ...options };

      const result: ImagePickerResponse = await launchCamera({
        mediaType: 'photo',
        maxWidth: mergedOptions.maxWidth,
        maxHeight: mergedOptions.maxHeight,
        quality: mergedOptions.quality,
        includeBase64: mergedOptions.includeBase64,
        saveToPhotos: false,
      });

      if (result.didCancel) {
        return null;
      }

      if (result.errorCode) {
        throw new Error(result.errorMessage || 'Camera error');
      }

      const asset = result.assets?.[0];
      if (!asset) {
        return null;
      }

      return this.formatAsset(asset);
    } catch (error) {
      console.error('[Camera] Photo capture failed:', error);
      throw error;
    }
  },

  /**
   * Select photo from gallery
   */
  async selectPhoto(options?: PhotoOptions): Promise<PhotoResult | null> {
    try {
      const hasPermission = await this.requestPhotoLibraryPermission();
      
      if (!hasPermission) {
        throw new Error('Photo library permission denied');
      }

      const mergedOptions = { ...this.defaultOptions, ...options };

      const result: ImagePickerResponse = await launchImageLibrary({
        mediaType: 'photo',
        maxWidth: mergedOptions.maxWidth,
        maxHeight: mergedOptions.maxHeight,
        quality: mergedOptions.quality,
        includeBase64: mergedOptions.includeBase64,
        selectionLimit: 1,
      });

      if (result.didCancel) {
        return null;
      }

      if (result.errorCode) {
        throw new Error(result.errorMessage || 'Image picker error');
      }

      const asset = result.assets?.[0];
      if (!asset) {
        return null;
      }

      return this.formatAsset(asset);
    } catch (error) {
      console.error('[Camera] Photo selection failed:', error);
      throw error;
    }
  },

  /**
   * Format asset to PhotoResult
   */
  private formatAsset(asset: Asset): PhotoResult {
    return {
      uri: asset.uri || '',
      fileName: asset.fileName || `photo_${Date.now()}.jpg`,
      type: asset.type || 'image/jpeg',
      fileSize: asset.fileSize || 0,
      width: asset.width,
      height: asset.height,
    };
  },

  /**
   * Validate photo size
   */
  validatePhotoSize(photo: PhotoResult, maxSizeInMB: number = 5): boolean {
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    return photo.fileSize <= maxSizeInBytes;
  }
}

export const cameraService = new CameraService();

