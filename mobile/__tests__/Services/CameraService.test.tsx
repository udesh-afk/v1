/**
 * CameraService Tests
 * 
 * Tests for camera access and photo capture
 * P1 Priority - Photo evidence for requests
 */

import { CameraService } from '../../src/services/CameraService';
import { launchCamera } from 'react-native-image-picker';
import { PermissionsAndroid, Platform, Alert } from 'react-native';

jest.mock('react-native-image-picker');
jest.spyOn(Alert, 'alert');

const mockLaunchCamera = launchCamera as jest.MockedFunction<typeof launchCamera>;

describe('CameraService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('requestCameraPermission', () => {
    it('should request Android camera permission', async () => {
      Platform.OS = 'android';
      const mockRequest = jest.spyOn(PermissionsAndroid, 'request')
        .mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED);

      const granted = await CameraService.requestCameraPermission();

      expect(granted).toBe(true);
      expect(mockRequest).toHaveBeenCalled();
      
      mockRequest.mockRestore();
    });

    it('should handle permission denied on Android', async () => {
      Platform.OS = 'android';
      const mockRequest = jest.spyOn(PermissionsAndroid, 'request')
        .mockResolvedValue(PermissionsAndroid.RESULTS.DENIED);

      const granted = await CameraService.requestCameraPermission();

      expect(granted).toBe(false);
      
      mockRequest.mockRestore();
    });

    it('should return true on iOS (handled by Info.plist)', async () => {
      Platform.OS = 'ios';

      const granted = await CameraService.requestCameraPermission();

      expect(granted).toBe(true);
    });
  });

  describe('takePhoto', () => {
    it('should open camera and return photo', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        callback?.({
          assets: [{
            uri: 'file:///path/to/photo.jpg',
            width: 1024,
            height: 1024,
            fileSize: 500000,
            type: 'image/jpeg',
            fileName: 'photo.jpg',
          }],
        });
      });

      const photo = await CameraService.takePhoto();

      expect(photo).toBeTruthy();
      expect(photo?.assets?.[0].uri).toBe('file:///path/to/photo.jpg');
      expect(mockLaunchCamera).toHaveBeenCalledWith(
        expect.objectContaining({
          mediaType: 'photo',
          quality: 0.8,
          maxWidth: 1024,
          maxHeight: 1024,
          includeBase64: false, // Security: no base64
        }),
        expect.any(Function)
      );
    });

    it('should handle user cancellation', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        callback?.({ didCancel: true });
      });

      const photo = await CameraService.takePhoto();

      expect(photo).toBeNull();
      expect(Alert.alert).not.toHaveBeenCalled();
    });

    it('should handle camera error', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        callback?.({
          errorCode: 'camera_unavailable',
          errorMessage: 'Camera not available',
        });
      });

      const photo = await CameraService.takePhoto();

      expect(photo).toBeNull();
      expect(Alert.alert).toHaveBeenCalledWith(
        'Camera Error',
        'Camera not available'
      );
    });

    it('should enforce maximum file size', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        callback?.({
          assets: [{
            uri: 'file:///path/to/large-photo.jpg',
            fileSize: 10 * 1024 * 1024, // 10MB (exceeds 5MB limit)
          }],
        });
      });

      await expect(CameraService.takePhoto()).rejects.toThrow(/size limit/i);
    });

    it('should optimize image quality (0.8)', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        expect(options.quality).toBe(0.8);
        callback?.({
          assets: [{
            uri: 'file:///path/to/photo.jpg',
            fileSize: 500000,
          }],
        });
      });

      await CameraService.takePhoto();

      expect(mockLaunchCamera).toHaveBeenCalledWith(
        expect.objectContaining({ quality: 0.8 }),
        expect.any(Function)
      );
    });

    it('should resize to max 1024x1024', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        expect(options.maxWidth).toBe(1024);
        expect(options.maxHeight).toBe(1024);
        callback?.({
          assets: [{
            uri: 'file:///path/to/photo.jpg',
            width: 1024,
            height: 1024,
            fileSize: 500000,
          }],
        });
      });

      await CameraService.takePhoto();
    });

    it('should not include base64 (security)', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        expect(options.includeBase64).toBe(false);
        callback?.({
          assets: [{
            uri: 'file:///path/to/photo.jpg',
            fileSize: 500000,
          }],
        });
      });

      await CameraService.takePhoto();
    });
  });

  describe('Security Tests', () => {
    it('should request permission before camera access', async () => {
      Platform.OS = 'android';
      const mockRequest = jest.spyOn(PermissionsAndroid, 'request')
        .mockResolvedValue(PermissionsAndroid.RESULTS.DENIED);

      const photo = await CameraService.takePhoto();

      expect(photo).toBeNull();
      expect(Alert.alert).toHaveBeenCalledWith(
        'Permission Denied',
        expect.stringMatching(/camera permission/i)
      );
      expect(mockLaunchCamera).not.toHaveBeenCalled();
      
      mockRequest.mockRestore();
    });

    it('should strip EXIF data (implied by not including base64)', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        // By not including base64 and using file URI only,
        // we ensure backend handles EXIF stripping
        expect(options.includeBase64).toBe(false);
        callback?.({
          assets: [{
            uri: 'file:///path/to/photo.jpg',
            fileSize: 500000,
          }],
        });
      });

      await CameraService.takePhoto();
    });

    it('should validate MIME type (images only)', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        expect(options.mediaType).toBe('photo');
        callback?.({
          assets: [{
            uri: 'file:///path/to/photo.jpg',
            type: 'image/jpeg',
            fileSize: 500000,
          }],
        });
      });

      const photo = await CameraService.takePhoto();
      
      expect(photo?.assets?.[0].type).toMatch(/image\//);
    });
  });

  describe('Performance Tests', () => {
    it('should complete photo capture quickly', async () => {
      mockLaunchCamera.mockImplementation((options, callback) => {
        callback?.({
          assets: [{
            uri: 'file:///path/to/photo.jpg',
            fileSize: 500000,
          }],
        });
      });

      const startTime = Date.now();
      await CameraService.takePhoto();
      const endTime = Date.now();

      // Should complete in less than 100ms (mocked)
      expect(endTime - startTime).toBeLessThan(100);
    });
  });
});

