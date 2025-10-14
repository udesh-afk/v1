import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  TextInput,
} from 'react-native';
import { useSupervisorStore } from '../../store/supervisor';
import { Ticket, TicketComment } from '../../store/supervisor';

interface TicketDetailProps {
  ticketId: string;
}

const TicketDetail: React.FC<TicketDetailProps> = ({ ticketId }) => {
  const { ticket, loading, error, loadTicket, comment, setStatus, assignSelf, clearError } = useSupervisorStore();
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    loadTicket(ticketId);
  }, [loadTicket, ticketId]);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{ text: 'OK', onPress: clearError }]);
    }
  }, [error, clearError]);

  const handleAddComment = async () => {
    if (!commentText.trim()) {
      Alert.alert('Error', 'Please enter a comment');
      return;
    }

    await comment(ticketId, commentText.trim());
    setCommentText('');
  };

  const handleStatusChange = (status: 'open' | 'in_progress' | 'resolved' | 'closed') => {
    Alert.alert(
      'Update Status',
      `Are you sure you want to change the status to "${status}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Update', onPress: () => setStatus(ticketId, status) },
      ]
    );
  };

  const handleAssignSelf = () => {
    Alert.alert(
      'Assign Ticket',
      'Are you sure you want to assign this ticket to yourself?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Assign', onPress: () => assignSelf(ticketId) },
      ]
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return '#DC2626';
      case 'high': return '#EA580C';
      case 'medium': return '#D97706';
      case 'low': return '#059669';
      default: return '#6B7280';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return '#F59E0B';
      case 'in_progress': return '#3B82F6';
      case 'resolved': return '#10B981';
      case 'closed': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading.ticket) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading ticket...</Text>
      </View>
    );
  }

  if (!ticket) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>Ticket Not Found</Text>
        <Text style={styles.emptyText}>
          Unable to load ticket details.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>{ticket.title}</Text>
        <View style={styles.badgesContainer}>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(ticket.priority) }]}>
            <Text style={styles.badgeText}>{ticket.priority.toUpperCase()}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ticket.status) }]}>
            <Text style={styles.badgeText}>{ticket.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <View style={styles.metaContainer}>
        <Text style={styles.metaItem}>📂 Category: {ticket.category}</Text>
        <Text style={styles.metaItem}>👤 Created by: {ticket.creator?.name || 'Unknown'}</Text>
        <Text style={styles.metaItem}>📅 Created: {formatDate(ticket.created_at)}</Text>
        {ticket.assignee && (
          <Text style={styles.metaItem}>🎯 Assigned to: {ticket.assignee.name}</Text>
        )}
      </View>

      <View style={styles.descriptionContainer}>
        <Text style={styles.descriptionTitle}>Description</Text>
        <Text style={styles.description}>{ticket.description}</Text>
      </View>

      <View style={styles.actionsContainer}>
        <Text style={styles.actionsTitle}>Actions</Text>
        
        <View style={styles.statusActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.statusButton]}
            onPress={() => handleStatusChange('in_progress')}
            disabled={loading.updatingStatus || ticket.status === 'in_progress'}
          >
            <Text style={styles.actionButtonText}>Start Progress</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.statusButton]}
            onPress={() => handleStatusChange('resolved')}
            disabled={loading.updatingStatus || ticket.status === 'resolved'}
          >
            <Text style={styles.actionButtonText}>Resolve</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.statusButton]}
            onPress={() => handleStatusChange('closed')}
            disabled={loading.updatingStatus || ticket.status === 'closed'}
          >
            <Text style={styles.actionButtonText}>Close</Text>
          </TouchableOpacity>
        </View>

        {!ticket.assignee && (
          <TouchableOpacity
            style={[styles.actionButton, styles.assignButton]}
            onPress={handleAssignSelf}
            disabled={loading.assigning}
          >
            {loading.assigning ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.actionButtonText}>Assign to Me</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.commentsContainer}>
        <Text style={styles.commentsTitle}>
          Comments ({ticket.comments?.length || 0})
        </Text>

        {ticket.comments && ticket.comments.length > 0 ? (
          ticket.comments.map((comment: TicketComment) => (
            <View key={comment.id} style={styles.commentCard}>
              <View style={styles.commentHeader}>
                <Text style={styles.commentAuthor}>
                  {comment.author?.name || 'Unknown'}
                </Text>
                <Text style={styles.commentDate}>
                  {formatDate(comment.created_at)}
                </Text>
              </View>
              <Text style={styles.commentContent}>{comment.content}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noComments}>No comments yet</Text>
        )}

        <View style={styles.addCommentContainer}>
          <Text style={styles.addCommentTitle}>Add Comment</Text>
          <TextInput
            style={styles.commentInput}
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Enter your comment..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          <TouchableOpacity
            style={[styles.addCommentButton, !commentText.trim() && styles.addCommentButtonDisabled]}
            onPress={handleAddComment}
            disabled={loading.commenting || !commentText.trim()}
          >
            {loading.commenting ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.addCommentButtonText}>Add Comment</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  contentContainer: {
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 32,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 16,
    color: '#6B7280',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  badgesContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  metaContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  metaItem: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  descriptionContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  actionsContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  actionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  statusActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  statusButton: {
    backgroundColor: '#3B82F6',
  },
  assignButton: {
    backgroundColor: '#10B981',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  commentsContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  commentCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 6,
    padding: 12,
    marginBottom: 8,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  commentDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  commentContent: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 18,
  },
  noComments: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 16,
  },
  addCommentContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  addCommentTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  commentInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 6,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    marginBottom: 8,
  },
  addCommentButton: {
    backgroundColor: '#1E56D9',
    borderRadius: 6,
    padding: 12,
    alignItems: 'center',
  },
  addCommentButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  addCommentButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default TicketDetail;
