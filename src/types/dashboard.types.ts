import type{ UserType } from './auth.types';

export interface DashboardStats {
  [key: string]: any;
}

export interface DashboardResponse {
  userType: UserType | 'GUEST';
  username: string;
  fullName: string;
  stats: DashboardStats;
  recentActivities: any[];
  notifications: any[];
  message?: string;
}

// Admin specific stats
export interface AdminStats {
  totalUsers: number;
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  totalBookings: number;
  todayCheckIns: number;
  todayCheckOuts: number;
  monthlyRevenue: number | null;
}

// Staff specific stats
export interface StaffStats {
  todayCheckIns: number;
  todayCheckOuts: number;
  currentOccupancy: number | null;
  pendingCheckIns: number;
  roomsToClean: number;
}

// Customer specific stats
export interface CustomerStats {
  totalBookings: number;
  upcomingBookings: number;
  pastStays: number;
  totalSpent: number | null;
}

// Activity/Booking types
export interface BookingActivity {
  id: number;
  guestName: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  status: string;
}

export interface Notification {
  id: number;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  timestamp: string;
  read: boolean;
}