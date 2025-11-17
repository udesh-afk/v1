import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  TextInput,
  Modal,
  Image,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import { colors } from '../../theme/colors';
import { launchImageLibrary, launchCamera, ImagePickerResponse } from 'react-native-image-picker';

interface RegisterItem {
  id: string;
  name: string;
  checked: boolean;
}

interface ChecklistItem {
  id: string;
  title: string;
  type: 'shift' | 'registers' | 'checkbox' | 'photo';
  checked?: boolean;
  registers?: RegisterItem[];
  photo?: string;
  comment?: string;
  requiresPhoto?: boolean;
  requiresComment?: boolean;
}

const SHIFTS = ['Morning', 'Noon', 'Night'];

const REGISTERS: RegisterItem[] = [
  { id: 'attendance', name: 'Attendance Register', checked: false },
  { id: 'message', name: 'Message Register', checked: false },
  { id: 'leave', name: 'Leave Register', checked: false },
  { id: 'accurance', name: 'Accurance Register', checked: false },
  { id: 'maintenance', name: 'Maintenance Register', checked: false },
  { id: 'hk_cleaning', name: 'HK Cleaning Register', checked: false },
  { id: 'mail', name: 'Mail Register', checked: false },
  { id: 'key', name: 'Key Register', checked: false },
  { id: 'daily_count', name: 'Daily Count Register', checked: false },
  { id: 'biodata', name: 'Biodata Register', checked: false },
  { id: 'anti_ragging', name: 'Anti Ragging', checked: false },
  { id: 'guest', name: 'Guest Register', checked: false },
  { id: 'students_inout', name: 'Students In-out', checked: false },
  { id: 'visitor', name: 'Visitor Register', checked: false },
  { id: 'reading_hall', name: 'Reading Hall And IC', checked: false },
];

export const RMSupervisorChecklistScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [selectedShift, setSelectedShift] = useState<string>('');
  const [registers, setRegisters] = useState<RegisterItem[]>(REGISTERS);
  const [tasks, setTasks] = useState<ChecklistItem[]>([
    {
      id: 'keys_takeover',
      title: 'Keys Takeover',
      type: 'checkbox',
      checked: false,
    },
    {
      id: 'transport',
      title: 'Transport Co-ordination',
      type: 'checkbox',
      checked: false,
    },
    {
      id: 'property_audit',
      title: 'Property Audit',
      type: 'checkbox',
      checked: false,
    },
    {
      id: 'attendance',
      title: 'Attendance',
      type: 'checkbox',
      checked: false,
    },
    {
      id: 'sick_report',
      title: 'Sick Report Details',
      type: 'checkbox',
      checked: false,
    },
    {
      id: 'washing_machine',
      title: 'Washing Machine Audit',
      type: 'checkbox',
      checked: false,
    },
    {
      id: 'water_tank',
      title: 'Water Tank Check with Photo',
      type: 'photo',
      checked: false,
      requiresPhoto: true,
    },
    {
      id: 'dg_check',
      title: 'D/G Check with Photo',
      type: 'photo',
      checked: false,
      requiresPhoto: true,
    },
    {
      id: 'ro_check',
      title: 'RO Check with Photo',
      type: 'photo',
      checked: false,
      requiresPhoto: true,
    },
    {
      id: 'lift_check',
      title: 'Lift Check with Photo',
      type: 'photo',
      checked: false,
      requiresPhoto: true,
    },
  ]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ChecklistItem | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [comment, setComment] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);

  const handleShiftSelect = (shift: string) => {
    setSelectedShift(shift);
  };

  const handleRegisterToggle = (registerId: string) => {
    setRegisters(prev =>
      prev.map(reg =>
        reg.id === registerId ? { ...reg, checked: !reg.checked } : reg
      )
    );
  };

  const handleTaskToggle = (taskId: string) => {
    setTasks(prev =>
      prev.map(task =>
        task.id === taskId ? { ...task, checked: !task.checked } : task
      )
    );
  };

  const handleTaskPress = (task: ChecklistItem) => {
    if (task.type === 'photo') {
      setSelectedTask(task);
      setComment(task.comment || '');
      setShowTaskModal(true);
    } else {
      handleTaskToggle(task.id);
    }
  };

  const handleTakePhoto = () => {
    setShowImagePicker(true);
  };

  const handleImagePicker = (response: ImagePickerResponse) => {
    if (response.didCancel || response.errorCode) {
      return;
    }

    if (response.assets && response.assets[0]) {
      const photoUri = response.assets[0].uri;
      if (selectedTask && photoUri) {
        setTasks(prev =>
          prev.map(task =>
            task.id === selectedTask.id
              ? { ...task, photo: photoUri, checked: true }
              : task
          )
        );
        setSelectedTask({ ...selectedTask, photo: photoUri, checked: true });
      }
    }
  };

  const handleCompleteTask = () => {
    if (!selectedTask) return;

    if (selectedTask.requiresPhoto && !selectedTask.photo) {
      Alert.alert('Photo Required', 'Please take a photo to complete this task');
      return;
    }

    const updatedTasks = tasks.map(task =>
      task.id === selectedTask.id
        ? { ...task, checked: true, comment: comment.trim() || undefined }
        : task
    );
    setTasks(updatedTasks);
    setShowTaskModal(false);
    setComment('');
  };

  const handleSubmitChecklist = () => {
    if (!selectedShift) {
      Alert.alert('Shift Required', 'Please select a shift');
      return;
    }

    const allRegistersChecked = registers.every(reg => reg.checked);
    const allTasksChecked = tasks.every(task => task.checked);

    if (!allRegistersChecked) {
      Alert.alert('Incomplete', 'Please check all registers');
      return;
    }

    if (!allTasksChecked) {
      Alert.alert('Incomplete', 'Please complete all tasks');
      return;
    }

    Alert.alert('Success', 'Daily Task List submitted successfully');
  };

  const completedCount = tasks.filter(t => t.checked).length;
  const totalCount = tasks.length;
  const registersCompleted = registers.filter(r => r.checked).length;
  const totalRegisters = registers.length;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => {}} />
        }>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={colors.white} />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Daily Task List</Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {/* Shift Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Shift</Text>
            <View style={styles.shiftContainer}>
              {SHIFTS.map(shift => (
                <TouchableOpacity
                  key={shift}
                  style={[
                    styles.shiftButton,
                    selectedShift === shift && styles.shiftButtonSelected,
                  ]}
                  onPress={() => handleShiftSelect(shift)}>
                  <View style={[
                    styles.radioButton,
                    selectedShift === shift && styles.radioButtonSelected,
                  ]}>
                    {selectedShift === shift && (
                      <View style={styles.radioButtonInner} />
                    )}
                  </View>
                  <Text style={[
                    styles.shiftText,
                    selectedShift === shift && styles.shiftTextSelected,
                  ]}>
                    {shift}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Handing Taking of Registers */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Handing Taking (H/T) of Registers</Text>
            <View style={styles.registersContainer}>
              <View style={styles.registersColumn}>
                {registers.slice(0, 8).map(register => (
                  <TouchableOpacity
                    key={register.id}
                    style={styles.registerItem}
                    onPress={() => handleRegisterToggle(register.id)}>
                    <View style={[
                      styles.checkbox,
                      register.checked && styles.checkboxChecked,
                    ]}>
                      {register.checked && (
                        <Ionicons name="checkmark" size={16} color={colors.white} />
                      )}
                    </View>
                    <Text style={styles.registerText}>{register.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.registersColumn}>
                {registers.slice(8).map(register => (
                  <TouchableOpacity
                    key={register.id}
                    style={styles.registerItem}
                    onPress={() => handleRegisterToggle(register.id)}>
                    <View style={[
                      styles.checkbox,
                      register.checked && styles.checkboxChecked,
                    ]}>
                      {register.checked && (
                        <Ionicons name="checkmark" size={16} color={colors.white} />
                      )}
                    </View>
                    <Text style={styles.registerText}>{register.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <Text style={styles.progressText}>
              {registersCompleted} of {totalRegisters} registers checked
            </Text>
          </View>

          {/* Tasks */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tasks</Text>
            {tasks.map(task => (
              <TouchableOpacity
                key={task.id}
                style={[
                  styles.taskCard,
                  task.checked && styles.taskCardCompleted,
                ]}
                onPress={() => handleTaskPress(task)}>
                <View style={styles.taskRow}>
                  <View style={[
                    styles.checkbox,
                    task.checked && styles.checkboxChecked,
                  ]}>
                    {task.checked && (
                      <Ionicons name="checkmark" size={16} color={colors.white} />
                    )}
                  </View>
                  <Text style={[
                    styles.taskText,
                    task.checked && styles.taskTextCompleted,
                  ]}>
                    {task.title}
                  </Text>
                  {task.type === 'photo' && (
                    <Ionicons
                      name="camera-outline"
                      size={20}
                      color={task.checked ? colors.success : colors.textMuted}
                      style={styles.photoIcon}
                    />
                  )}
                </View>
                {task.photo && (
                  <Image source={{ uri: task.photo }} style={styles.taskPhoto} />
                )}
              </TouchableOpacity>
            ))}
            <Text style={styles.progressText}>
              {completedCount} of {totalCount} tasks completed
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmitChecklist}>
            <Text style={styles.submitButtonText}>Submit Checklist</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Task Detail Modal for Photo Tasks */}
      <Modal
        visible={showTaskModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowTaskModal(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowTaskModal(false)}
              style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.white} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {selectedTask?.title}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            {selectedTask && (
              <>
                {selectedTask.requiresPhoto && (
                  <View style={styles.inputSection}>
                    <Text style={styles.inputLabel}>Photo *</Text>
                    {selectedTask.photo ? (
                      <View>
                        <Image
                          source={{ uri: selectedTask.photo }}
                          style={styles.photoPreview}
                        />
                        <TouchableOpacity
                          style={styles.changePhotoButton}
                          onPress={handleTakePhoto}>
                          <Text style={styles.changePhotoText}>Change Photo</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.photoButton}
                        onPress={handleTakePhoto}>
                        <Ionicons name="camera" size={32} color={colors.primary} />
                        <Text style={styles.photoButtonText}>Take Photo</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Comment (Optional)</Text>
                  <TextInput
                    style={styles.commentInput}
                    value={comment}
                    onChangeText={setComment}
                    placeholder="Enter your comment..."
                    multiline
                    numberOfLines={4}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.completeButton,
                    selectedTask.checked && styles.completeButtonDisabled,
                  ]}
                  onPress={handleCompleteTask}
                  disabled={selectedTask.checked}>
                  <Text style={styles.completeButtonText}>
                    {selectedTask.checked ? 'Completed' : 'Mark as Complete'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Image Picker Modal */}
      <Modal
        visible={showImagePicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowImagePicker(false)}>
        <View style={styles.imagePickerModal}>
          <View style={styles.imagePickerContainer}>
            <Text style={styles.imagePickerTitle}>Select Photo</Text>
            <TouchableOpacity
              style={styles.imagePickerOption}
              onPress={() => {
                launchCamera({ mediaType: 'photo', quality: 0.8 }, handleImagePicker);
                setShowImagePicker(false);
              }}>
              <Ionicons name="camera" size={24} color={colors.primary} />
              <Text style={styles.imagePickerOptionText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.imagePickerOption}
              onPress={() => {
                launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, handleImagePicker);
                setShowImagePicker(false);
              }}>
              <Ionicons name="image" size={24} color={colors.primary} />
              <Text style={styles.imagePickerOptionText}>Choose from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.imagePickerCancel}
              onPress={() => setShowImagePicker(false)}>
              <Text style={styles.imagePickerCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#0A1A3A',
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 24,
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 32,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  shiftContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  shiftButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: '#f9f9f9',
  },
  shiftButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.textMuted,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.primary,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  shiftText: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  shiftTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  registersContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  registersColumn: {
    flex: 1,
  },
  registerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  registerText: {
    fontSize: 14,
    color: colors.textPrimary,
    flex: 1,
  },
  taskCard: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  taskCardCompleted: {
    backgroundColor: '#f0f9f0',
    borderColor: colors.success,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskText: {
    fontSize: 16,
    color: colors.textPrimary,
    flex: 1,
    fontWeight: '500',
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  photoIcon: {
    marginLeft: 8,
  },
  taskPhoto: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    marginTop: 12,
  },
  progressText: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#0A1A3A',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A1A3A',
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 24,
    gap: 12,
  },
  modalTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  photoButton: {
    backgroundColor: '#f9f9f9',
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoButtonText: {
    marginTop: 8,
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  photoPreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  changePhotoButton: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  changePhotoText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  commentInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.textPrimary,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  completeButton: {
    backgroundColor: '#0A1A3A',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  completeButtonDisabled: {
    backgroundColor: colors.textMuted,
  },
  completeButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  imagePickerModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  imagePickerContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  imagePickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 20,
    textAlign: 'center',
  },
  imagePickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginBottom: 12,
  },
  imagePickerOptionText: {
    marginLeft: 12,
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  imagePickerCancel: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    marginTop: 8,
  },
  imagePickerCancelText: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '600',
  },
});





