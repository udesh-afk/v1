export interface User {
  id: number;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  avatar?: string;
}

export type UserRole = 
  | 'student' 
  | 'campus_manager' 
  | 'rector' 
  | 'warden' 
  | 'guard' 
  | 'supervisor' 
  | 'manager';

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    user: User;
  };
}

export interface OTPResponse {
  success: boolean;
  message: string;
}

export interface GatePass {
  id: number;
  student_id: number;
  student_name: string;
  hostel_name: string;
  purpose: string;
  out_date: string;
  out_time: string;
  expected_in_date: string;
  expected_in_time: string;
  actual_in_date?: string;
  actual_in_time?: string;
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'completed';
  approved_by?: string;
  created_at: string;
}

export interface Attendance {
  id: number;
  student_id: number;
  date: string;
  status: 'present' | 'absent' | 'on_leave';
  marked_by?: string;
  marked_at?: string;
}

export interface Complaint {
  id: number;
  student_id: number;
  student_name: string;
  hostel_name: string;
  category: string;
  description: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  resolved_at?: string;
}

export interface Notice {
  id: number;
  title: string;
  description: string;
  type: 'general' | 'urgent' | 'event';
  target_audience: 'all' | 'students' | 'staff';
  created_by: string;
  created_at: string;
  expires_at?: string;
}

export interface Ticket {
  id: number;
  student_id: number;
  student_name: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assigned_to?: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_students?: number;
  present_today?: number;
  absent_today?: number;
  active_gate_passes?: number;
  pending_complaints?: number;
  pending_approvals?: number;
}

