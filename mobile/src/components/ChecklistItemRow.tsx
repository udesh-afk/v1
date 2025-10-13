/**
 * ChecklistItemRow - Display and interact with a single checklist item
 * 
 * Allows marking as Done/NA, adding comments and photos
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
} from 'react-native';
import { ChecklistItem } from '../api/checklist';
import PhotoCapture from './PhotoCapture';

interface ChecklistItemRowProps {
  item: ChecklistItem;
  onMark: (state: 'Done' | 'NA', comment?: string, photos?: string[]) => Promise<void>;
  disabled?: boolean;
}

export default function ChecklistItemRow({ item, onMark, disabled = false }: ChecklistItemRowProps) {
  const [expanded, setExpanded] = useState(false);
  const [comment, setComment] = useState(item.comment || '');
  const [photos, setPhotos] = useState<string[]>(item.photo_urls || []);
  const [loading, setLoading] = useState(false);

  const handleMark = async (state: 'Done' | 'NA') => {
    if (disabled) return;
    
    setLoading(true);
    try {
      await onMark(state, comment || undefined, photos.length > 0 ? photos : undefined);
    } finally {
      setLoading(false);
    }
  };

  const isDone = item.state === 'Done';
  const isNA = item.state === 'NA';
  const isPending = item.state === 'Pending';

  return (
    <View style={[styles.container, isDone && styles.containerDone]}>
      {/* Main row */}
      <TouchableOpacity
        style={styles.mainRow}
        onPress={() => setExpanded(!expanded)}
        disabled={disabled}
        activeOpacity={0.7}
      >
        {/* Checkbox/Status indicator */}
        <View style={styles.statusIndicator}>
          {loading ? (
            <ActivityIndicator size="small" color="#1E56D9" />
          ) : isDone ? (
            <View style={styles.checkboxDone}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
          ) : isNA ? (
            <View style={styles.checkboxNA}>
              <Text style={styles.naText}>N/A</Text>
            </View>
          ) : (
            <View style={styles.checkboxPending} />
          )}
        </View>

        {/* Label */}
        <Text style={[styles.label, isDone && styles.labelDone]}>{item.label}</Text>

        {/* Expand icon */}
        <Text style={styles.expandIcon}>{expanded ? '▼' : '▶'}</Text>
      </TouchableOpacity>

      {/* Expanded content */}
      {expanded && (
        <View style={styles.expandedContent}>
          {/* Action buttons */}
          {isPending && !disabled && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.button, styles.buttonDone]}
                onPress={() => handleMark('Done')}
                disabled={loading}
              >
                <Text style={styles.buttonText}>✓ Mark Done</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.buttonNA]}
                onPress={() => handleMark('NA')}
                disabled={loading}
              >
                <Text style={styles.buttonText}>N/A</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Comment input */}
          <View style={styles.commentSection}>
            <Text style={styles.commentLabel}>Comment (optional):</Text>
            <TextInput
              style={styles.commentInput}
              value={comment}
              onChangeText={setComment}
              placeholder="Add any notes or observations..."
              multiline
              numberOfLines={3}
              editable={!disabled && isPending}
            />
          </View>

          {/* Photo Capture */}
          <View style={styles.photoSection}>
            <Text style={styles.photoLabel}>Photos (optional):</Text>
            <PhotoCapture
              photos={photos}
              onPhotosChange={setPhotos}
              maxPhotos={3}
              disabled={disabled || !isPending}
            />
          </View>

          {/* Completion timestamp */}
          {item.completed_at && (
            <Text style={styles.timestamp}>
              Completed: {new Date(item.completed_at).toLocaleString()}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden',
  },
  containerDone: {
    backgroundColor: '#F0FDF4',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  statusIndicator: {
    marginRight: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxPending: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 4,
  },
  checkboxDone: {
    width: 24,
    height: 24,
    backgroundColor: '#10B981',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxNA: {
    width: 24,
    height: 24,
    backgroundColor: '#9CA3AF',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  naText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  label: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
  },
  labelDone: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  expandIcon: {
    fontSize: 12,
    color: '#9CA3AF',
    marginLeft: 8,
  },
  expandedContent: {
    padding: 12,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDone: {
    backgroundColor: '#10B981',
  },
  buttonNA: {
    backgroundColor: '#6B7280',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  commentSection: {
    marginBottom: 12,
  },
  commentLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 6,
    fontWeight: '500',
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    padding: 10,
    fontSize: 14,
    color: '#1F2937',
    minHeight: 60,
    textAlignVertical: 'top',
  },
  existingComment: {
    marginBottom: 12,
    padding: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 6,
  },
  existingCommentLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    marginBottom: 4,
  },
  existingCommentText: {
    fontSize: 13,
    color: '#374151',
  },
  photoSection: {
    marginBottom: 12,
  },
  photoLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  timestamp: {
    fontSize: 11,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});

