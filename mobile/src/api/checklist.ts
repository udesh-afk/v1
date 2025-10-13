/**
 * Checklist API Client
 * 
 * Handles all API calls related to checklists:
 * - Fetching today's checklists
 * - Marking items as Done/NA
 * - Submitting checklists for review
 * - Photo uploads for checklist items
 */

import httpClient, { parseApiError, ApiError } from '../utils/http';

export interface ChecklistInstance {
  id: number;
  tenant_id: string;
  template_id: number;
  date: string;
  shift: string;
  role: string;
  assignee_user_id: number;
  status: 'Pending' | 'Submitted' | 'Approved' | 'SentBack';
  total_tasks: number;
  completed_tasks: number;
  submitted_at?: string;
  manager_user_id?: number;
  manager_note?: string;
  reviewed_at?: string;
  items: ChecklistItem[];
  created_at: string;
  updated_at: string;
}

export interface ChecklistItem {
  id: number;
  tenant_id: string;
  instance_id: number;
  code: string;
  label: string;
  state: 'Pending' | 'Done' | 'NA';
  comment?: string;
  photo_urls?: string[];
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface MarkItemPayload {
  state: 'Done' | 'NA';
  comment?: string;
  photo_urls?: string[];
}

export interface ChecklistSummary {
  total: number;
  pending: number;
  submitted: number;
  approved: number;
  sent_back: number;
}

/**
 * Fetch today's checklists for the authenticated user
 * @param token - Auth token
 * @param shift - Optional shift filter (Morning, Evening, Night, Daily)
 * @returns Array of checklist instances
 */
export async function getTodayChecklists(
  token: string,
  shift?: string
): Promise<ChecklistInstance[]> {
  const params = new URLSearchParams();
  if (shift) {
    params.append('shift', shift);
  }

  const url = `/api/v1/checklists/today${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await httpClient.get(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

/**
 * Mark a checklist item as Done or N/A
 * @param token - Auth token
 * @param instanceId - Checklist instance ID
 * @param code - Item code
 * @param payload - State, comment, and photos
 */
export async function markChecklistItem(
  token: string,
  instanceId: number,
  code: string,
  payload: MarkItemPayload
): Promise<{ status: string; completed_tasks: number }> {
  const response = await httpClient.post(
    `/api/v1/checklists/${instanceId}/items/${code}`,
    payload,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  return response.data;
}

/**
 * Submit a checklist for manager review
 * @param token - Auth token
 * @param instanceId - Checklist instance ID
 */
export async function submitChecklist(
  token: string,
  instanceId: number
): Promise<ChecklistInstance> {
  const response = await httpClient.post(
    `/api/v1/checklists/${instanceId}/submit`,
    {},
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  return response.data;
}

/**
 * Get checklist summary statistics
 * @param checklists - Array of checklist instances
 * @returns Summary with counts by status
 */
export function getChecklistSummary(checklists: ChecklistInstance[]): ChecklistSummary {
  return {
    total: checklists.length,
    pending: checklists.filter(c => c.status === 'Pending').length,
    submitted: checklists.filter(c => c.status === 'Submitted').length,
    approved: checklists.filter(c => c.status === 'Approved').length,
    sent_back: checklists.filter(c => c.status === 'SentBack').length,
  };
}

/**
 * Calculate completion percentage for a checklist
 * @param checklist - Checklist instance
 * @returns Percentage (0-100)
 */
export function getCompletionPercentage(checklist: ChecklistInstance): number {
  if (checklist.total_tasks === 0) return 0;
  return Math.round((checklist.completed_tasks / checklist.total_tasks) * 100);
}

/**
 * Check if a checklist is complete (all items marked)
 * @param checklist - Checklist instance
 * @returns True if all tasks completed or marked N/A
 */
export function isChecklistComplete(checklist: ChecklistInstance): boolean {
  return checklist.items.every(item => item.state === 'Done' || item.state === 'NA');
}

/**
 * Get display label for checklist status
 * @param status - Checklist status
 * @returns Human-readable label
 */
export function getStatusLabel(status: ChecklistInstance['status']): string {
  switch (status) {
    case 'Pending':
      return 'In Progress';
    case 'Submitted':
      return 'Under Review';
    case 'Approved':
      return 'Approved';
    case 'SentBack':
      return 'Needs Revision';
    default:
      return status;
  }
}

/**
 * Get color for checklist status badge
 * @param status - Checklist status
 * @returns Color code
 */
export function getStatusColor(status: ChecklistInstance['status']): string {
  switch (status) {
    case 'Pending':
      return '#F59E0B'; // Amber
    case 'Submitted':
      return '#3B82F6'; // Blue
    case 'Approved':
      return '#10B981'; // Green
    case 'SentBack':
      return '#EF4444'; // Red
    default:
      return '#6B7280'; // Gray
  }
}

