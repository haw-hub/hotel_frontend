import type{ Booking, Room } from './booking.types';
import type{ User } from './auth.types';

export interface DashboardStats {
  totalUsers: number;
  totalCustomers: number;
  totalStaff: number;
  newUsersToday: number;
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  maintenanceRooms: number;
  cleaningRooms: number;
  totalBookings: number;
  todayCheckIns: number;
  todayCheckOuts: number;
  pendingBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  todayRevenue: number;
  weeklyRevenue: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  currentOccupancy: number;
}

export interface DashboardResponse {
  userType: string;
  username: string;
  fullName: string;
  stats: DashboardStats;
  recentActivities: Activity[];
  notifications: Notification[];
  message: string;
}

export interface Activity {
  id: number;
  type: string;
  description: string;
  user: string;
  timestamp: string;
}

export interface Notification {
  id: number;
  type: string;
  message: string;
  severity: 'info' | 'warning' | 'success' | 'error';
  timestamp: string;
  read: boolean;
}

export interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  totalBookings: number;
  activeBookings: number;
  totalRevenue: number;
  averageDailyRate: number;
  revenuePerAvailableRoom: number;
}

export interface SystemSettings {
  hotelName: string;
  address: string;
  phone: string;
  email: string;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  maxGuestsPerRoom: number;
  allowOnlinePayments: boolean;
  requireIdProof: boolean;
}

export interface RevenueReport {
  startDate: string;
  endDate: string;
  totalRevenue: number;
  totalTransactions: number;
  averageTransaction: number;
  dailyBreakdown: DailyRevenue[];
  paymentMethodBreakdown: Record<string, number>;
}

export interface DailyRevenue {
  date: string;
  revenue: number;
  bookings: number;
}

export interface OccupancyReport {
  startDate: string;
  endDate: string;
  totalRooms: number;
  occupiedNights: number;
  availableNights: number;
  occupancyRate: number;
  dailyOccupancy: DailyOccupancy[];
  roomTypeBreakdown: Record<string, number>;
}

export interface DailyOccupancy {
  date: string;
  occupiedRooms: number;
  occupancyRate: number;
}

export interface MonthlyReport {
  year: number;
  month: number;
  totalRevenue: number;
  totalBookings: number;
  cancelledBookings: number;
  averageDailyRate: number;
  revenuePerAvailableRoom: number;
}

export interface YearlyReport {
  year: number;
  totalRevenue: number;
  totalBookings: number;
  averageMonthlyRevenue: number;
  monthlyReports: MonthlyReport[];
}

export interface TopCustomer {
  userId: number;
  customerName: string;
  email: string;
  totalBookings: number;
  totalSpent: number;
}

export interface PopularRoom {
  roomId: number;
  roomNumber: string;
  roomType: string;
  totalBookings: number;
  occupancyRate: number;
}

export interface AuditLog {
  id: number;
  action: string;
  entityType: string;
  entityId: number;
  performedBy: string;
  details: string;
  timestamp: string;
  ipAddress: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface TodayBookingsResponse {
  checkIns: Booking[];
  checkOuts: Booking[];
  inHouse: Booking[];
  totalCheckIns: number;
  totalCheckOuts: number;
  totalInHouse: number;
}