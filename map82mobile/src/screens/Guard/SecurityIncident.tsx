import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {GuardStackParamList} from '../../navigation/GuardNavigator';
import httpClient, {type ApiError} from '../../utils/http';
import {getHostelId} from '../../utils/device';
import {launchImageLibrary} from 'react-native-image-picker';

type NavigationProp = NativeStackNavigationProp<
  GuardStackParamList,
  'SecurityIncident'
>;

interface PhotoUpload {
  uri: string;
  uploaded: boolean;
  s3Key?: string;
}

const SecurityIncident = () => {
  const navigation = useNavigation<NavigationProp>();
  const [note, setNote] = useState('');
  const [photos, setPhotos] = useState<PhotoUpload[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const uploadPhotoToS3 = async (uri: string, fileSize: number): Promise<string | null> => {
    try {
      // Get presigned URL from backend
      const filename = `incident_${Date.now()}.jpg`;
      const presignResponse = await httpClient.post('/attachments/presign', {
        filename,
        mime_type: 'image/jpeg',
        size: fileSize,
      });

      const {url: presignedUrl, key: s3Key} = presignResponse.data;

      // Upload to S3
      const photoBlob = await fetch(uri).then(r => r.blob());
      await fetch(presignedUrl, {
        method: 'PUT',
        body: photoBlob,
        headers: {
          'Content-Type': 'image/jpeg',
        },
      });

      return s3Key;
    } catch (error) {
      console.error('Photo upload error:', error);
      return null;
    }
  };

  const handleAddPhoto = async () => {
    if (photos.length >= 3) {
      Alert.alert('Limit Reached', 'You can upload a maximum of 3 photos.');
      return;
    }

    // Launch image picker
    launchImageLibrary(
      {
        mediaType: 'photo',
        maxWidth: 1200,
        maxHeight: 1200,
        quality: 0.8,
        includeBase64: false,
      },
      async (response) => {
        if (response.didCancel) {
          return;
        }

        if (response.errorCode) {
          if (response.errorCode === 'permission') {
            Alert.alert(
              'Permission Required',
              'Please grant photo library access to upload incident photos.',
            );
          } else {
            Alert.alert('Error', response.errorMessage || 'Failed to select photo');
          }
          return;
        }

        if (response.assets && response.assets[0]) {
          const {uri, fileSize} = response.assets[0];
          
          if (!uri) {
            Alert.alert('Error', 'Invalid photo selected');
            return;
          }
          
          // Add photo to list (not yet uploaded)
          setPhotos(prev => [...prev, {uri, uploaded: false}]);

          // Upload in background
          setUploading(true);
          const s3Key = await uploadPhotoToS3(uri, fileSize || 0);
          setUploading(false);

          if (s3Key) {
            // Mark as uploaded
            setPhotos(prev =>
              prev.map(p => (p.uri === uri ? {...p, uploaded: true, s3Key} : p)),
            );
          } else {
            Alert.alert('Upload Failed', 'Failed to upload photo. Please try again.');
            // Remove failed upload
            setPhotos(prev => prev.filter(p => p.uri !== uri));
          }
        }
      },
    );
  };

  const handleRemovePhoto = (uri: string) => {
    setPhotos(prev => prev.filter(p => p.uri !== uri));
  };

  const handleSubmit = async () => {
    if (!note.trim()) {
      Alert.alert('Error', 'Please enter incident details');
      return;
    }

    setLoading(true);
    try {
      // Get uploaded photo S3 keys
      const uploadedPhotos = photos
        .filter(p => p.uploaded && p.s3Key)
        .map(p => p.s3Key!);

      const payload: any = {
        hostel_id: getHostelId(),
        type: 'Security',
        note: note.trim(),
      };

      // Add photos to metadata if available
      if (uploadedPhotos.length > 0) {
        payload.metadata = {photos: uploadedPhotos};
      }

      await httpClient.post('/incidents', payload);

      Alert.alert('Success', 'Security incident reported successfully', [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
    } catch (error) {
      const apiError = error as ApiError;
      
      // Handle offline scenario
      if (apiError.message?.includes('Network')) {
        Alert.alert(
          'Offline',
          'You are offline. This incident report will be submitted when you reconnect.',
          [{text: 'OK', onPress: () => navigation.goBack()}],
        );
      } else {
        Alert.alert('Error', apiError.message || 'Failed to report incident');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.infoBox}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <Text style={styles.infoText}>
            Report any security concerns, suspicious activities, or incidents
            requiring immediate attention.
          </Text>
        </View>

        <Text style={styles.label}>Incident Details *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={note}
          onChangeText={setNote}
          placeholder="Describe what happened, when, and where..."
          multiline
          numberOfLines={8}
          editable={!loading}
          textAlignVertical="top"
        />

        <Text style={styles.helperText}>
          Be specific: Include time, location, and any identifying details.
        </Text>

        <Text style={styles.label}>Photos (Optional)</Text>
        <TouchableOpacity
          style={[
            styles.uploadButton,
            (loading || uploading || photos.length >= 3) && styles.uploadButtonDisabled,
          ]}
          onPress={handleAddPhoto}
          disabled={loading || uploading || photos.length >= 3}>
          <Text style={styles.uploadIcon}>📷</Text>
          <Text style={styles.uploadButtonText}>
            {uploading ? 'Uploading...' : `Add Photos (${photos.length}/3)`}
          </Text>
          {photos.length >= 3 && (
            <Text style={styles.uploadSubtext}>Maximum reached</Text>
          )}
        </TouchableOpacity>

        {photos.length > 0 && (
          <View style={styles.photosContainer}>
            {photos.map((photo, index) => (
              <View key={photo.uri} style={styles.photoPreview}>
                <Image source={{uri: photo.uri}} style={styles.photoImage} />
                {!photo.uploaded && (
                  <View style={styles.photoOverlay}>
                    <ActivityIndicator color="#FFF" />
                  </View>
                )}
                <TouchableOpacity
                  style={styles.photoRemove}
                  onPress={() => handleRemovePhoto(photo.uri)}
                  disabled={loading}>
                  <Text style={styles.photoRemoveText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Text style={styles.submitButtonText}>🚨 Report Incident</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={loading}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#1E56D9',
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1E3A8A',
    lineHeight: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 150,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    marginBottom: 12,
  },
  uploadButton: {
    backgroundColor: '#6B7280',
    padding: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#9CA3AF',
  },
  uploadButtonDisabled: {
    opacity: 0.5,
  },
  uploadIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  uploadButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  uploadSubtext: {
    color: '#D1D5DB',
    fontSize: 12,
    marginTop: 4,
  },
  photosContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },
  photoPreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoRemoveText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#EF4444',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 32,
    shadowColor: '#EF4444',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  cancelButton: {
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
  },
});

export default SecurityIncident;

