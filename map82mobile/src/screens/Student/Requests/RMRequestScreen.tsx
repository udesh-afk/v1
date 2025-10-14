/**
 * R&M Request Screen
 * Submit maintenance requests with photo evidence
 */

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { cameraService, PhotoResult } from '../../../services/CameraService';
import { LoadingState } from '../../../components/common/LoadingState';
import { apiClient } from '../../../lib/api-client';
import { uploadPhotosToS3 } from '../../../utils/s3Upload';

export default function RMRequestScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const { profile } = useStudentStore();

  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [photos, setPhotos] = useState<PhotoResult[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  const allowMorePhotos = useMemo(() => photos.length < 3, [photos.length]);

  const capturePhoto = async () => {
    try {
      const result = await cameraService.capturePhoto({
        maxWidth: 1920,
        maxHeight: 1920,
        quality: 0.8,
      });
      
      if (result) {
        // Validate size
        if (!cameraService.validatePhotoSize(result, 5)) {
          Alert.alert('Error', 'Photo size must be less than 5MB');
          return;
        }
        setPhotos((prev) => [...prev, result]);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to capture photo');
    }
  };

  const selectPhoto = async () => {
    try {
      const result = await cameraService.selectPhoto({
        maxWidth: 1920,
        maxHeight: 1920,
        quality: 0.8,
      });
      
      if (result) {
        if (!cameraService.validatePhotoSize(result, 5)) {
          Alert.alert('Error', 'Photo size must be less than 5MB');
          return;
        }
        setPhotos((prev) => [...prev, result]);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to select photo');
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }

    if (!location.trim()) {
      Alert.alert('Error', 'Please enter a location');
      return;
    }

    setLoading(true);
    try {
      let uploadedPhotos: string[] = [];

      if (photos.length > 0) {
        setUploading(true);
        uploadedPhotos = await Promise.all(
          photos.map(async (p) => {
            return s3Service.uploadFile(p, 'maintenance');
          })
        );
        setUploading(false);
      }

      const payload: Record<string, any> = {
        description: description.trim(),
        location: location.trim(),
        priority,
        category: 'maintenance',
      };

      if (uploadedPhotos.length > 0) {
        payload.photos = uploadedPhotos;
      }

      await apiClient.request({
        method: 'POST',
        url: '/tickets',
        data: payload,
      });

      Alert.alert(
        'Success',
        'Your maintenance request has been submitted',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingState message="Submitting request..." />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Maintenance Request</Text>
        <Text style={styles.subtitle}>Report maintenance issues</Text>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Room 101, Block A"
            value={location}
            onChangeText={setLocation}
            accessibilityLabel="Location"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe the issue..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            accessibilityLabel="Description"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Priority</Text>
          <View style={styles.priorityButtons}>
            {(['low', 'medium', 'high'] as const).map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.priorityButton,
                  priority === p && styles.priorityButtonActive,
                ]}
                onPress={() => setPriority(p)}
              >
                <Text
                  style={[
                    styles.priorityButtonText,
                    priority === p && styles.priorityButtonTextActive,
                  ]}
                >
                  {p.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Photo Evidence</Text>

          <View style={styles.photoButtons}>
            <TouchableOpacity
              style={[styles.photoButton, !allowMorePhotos && styles.photoButtonDisabled]}
              onPress={capturePhoto}
              disabled={!allowMorePhotos}
            >
              <Text style={styles.photoButtonText}>📷 Capture</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.photoButton, !allowMorePhotos && styles.photoButtonDisabled]}
              onPress={selectPhoto}
              disabled={!allowMorePhotos}
            >
              <Text style={styles.photoButtonText}>🖼️ Gallery</Text>
            </TouchableOpacity>
          </View>

          {photos.length > 0 && (
            <View style={styles.photoGrid}>
              {photos.map((p, index) => (
                <View key={`${p.uri}-${index}`} style={styles.photoPreview}>
                  <Image source={{ uri: p.uri }} style={styles.photoImage} />
                  <TouchableOpacity
                    style={styles.photoRemove}
                    onPress={() => removePhoto(index)}
                  >
                    <Text style={styles.photoRemoveText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {!allowMorePhotos && (
            <Text style={styles.photoLimitText}>Maximum 3 photos allowed</Text>
          )}

          {uploading && (
            <View style={styles.uploadingRow}>
              <ActivityIndicator color="#1E56D9" />
              <Text style={styles.uploadingText}>Uploading photos...</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>Submit Request</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    minHeight: 48,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  priorityButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  priorityButtonActive: {
    backgroundColor: '#1E56D9',
    borderColor: '#1E56D9',
  },
  priorityButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  priorityButtonTextActive: {
    color: '#FFFFFF',
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  photoButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E56D9',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  photoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E56D9',
  },
  photoPreview: {
    marginTop: 12,
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  photoRemove: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoRemoveText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#1E56D9',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    minHeight: 56,
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});

