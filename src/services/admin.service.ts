import api from './axios.config';
import type{ Room } from '../types/booking.types';
import type{ User } from '../types/auth.types';
import type {
  DashboardResponse,
  SystemStats,
  SystemSettings,
  RevenueReport,
  OccupancyReport,
  MonthlyReport,
  YearlyReport,
  TopCustomer,
  PopularRoom,
  AuditLog,
  PageResponse,
  TodayBookingsResponse
} from '../types/admin.types';

class AdminService {
  // ==================== DASHBOARD ====================
  async getDashboard(): Promise<DashboardResponse> {
    const response = await api.get('/admin/dashboard');
    return response.data;
  }

  async getSystemStats(): Promise<SystemStats> {
    const response = await api.get('/admin/stats');
    return response.data;
  }

  // ==================== USER MANAGEMENT ====================
  async getAllUsers(filters?: { userType?: string; active?: boolean; page?: number; size?: number }): Promise<PageResponse<User>> {
    const params = new URLSearchParams();
    if (filters?.userType) params.append('userType', filters.userType);
    if (filters?.active !== undefined) params.append('active', String(filters.active));
    if (filters?.page !== undefined) params.append('page', String(filters.page));
    if (filters?.size !== undefined) params.append('size', String(filters.size));

    const response = await api.get(`/admin/users?${params.toString()}`);
    return response.data;
  }

  async getUserById(id: number): Promise<User> {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  }

  async updateUser(id: number, userData: { firstName: string; lastName: string; phone: string; address: string; userType?: string }): Promise<User> {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
  }

  async toggleUserStatus(id: number): Promise<User> {
    const response = await api.put(`/admin/users/${id}/toggle-status`);
    return response.data;
  }

  async deleteUser(id: number): Promise<void> {
    await api.delete(`/admin/users/${id}`);
  }

  async getAllStaff(): Promise<User[]> {
    const response = await api.get('/admin/users/staff');
    return response.data;
  }

  async createStaff(staffData: { username: string; email: string; password: string; firstName: string; lastName: string; phone: string; address: string }): Promise<User> {
    const response = await api.post('/admin/users/create-staff', staffData);
    return response.data;
  }

  // ==================== ROOM MANAGEMENT ====================
  async getAllRooms(filters?: { roomType?: string; status?: string; page?: number; size?: number }): Promise<PageResponse<Room>> {
    const params = new URLSearchParams();
    if (filters?.roomType) params.append('roomType', filters.roomType);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.page !== undefined) params.append('page', String(filters.page));
    if (filters?.size !== undefined) params.append('size', String(filters.size));

    const response = await api.get(`/admin/rooms?${params.toString()}`);
    return response.data;
  }

  async getRoomById(id: number): Promise<Room> {
    const response = await api.get(`/admin/rooms/${id}`);
    return response.data;
  }

  async createRoom(roomData: Omit<Room, 'id'>): Promise<Room> {
    const response = await api.post('/admin/rooms', roomData);
    return response.data;
  }

  async updateRoom(id: number, roomData: Partial<Room>): Promise<Room> {
    const response = await api.put(`/admin/rooms/${id}`, roomData);
    return response.data;
  }

  async updateRoomStatus(id: number, status: string): Promise<Room> {
    const response = await api.put(`/admin/rooms/${id}/status?status=${status}`);
    return response.data;
  }

  async deleteRoom(id: number): Promise<void> {
    await api.delete(`/admin/rooms/${id}`);
  }

  async getAvailableRooms(checkIn: string, checkOut: string): Promise<Room[]> {
    const response = await api.get(`/admin/rooms/available?checkIn=${checkIn}&checkOut=${checkOut}`);
    return response.data;
  }

  // ==================== BOOKING MANAGEMENT ====================
  async getAllBookings(filters?: { status?: string; fromDate?: string; toDate?: string; page?: number; size?: number }): Promise<PageResponse<any>> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.fromDate) params.append('fromDate', filters.fromDate);
    if (filters?.toDate) params.append('toDate', filters.toDate);
    if (filters?.page !== undefined) params.append('page', String(filters.page));
    if (filters?.size !== undefined) params.append('size', String(filters.size));

    const response = await api.get(`/admin/bookings?${params.toString()}`);
    return response.data;
  }

  async getBookingById(id: number): Promise<any> {
    const response = await api.get(`/admin/bookings/${id}`);
    return response.data;
  }

  async updateBookingStatus(id: number, status: string): Promise<any> {
    const response = await api.put(`/admin/bookings/${id}/status?status=${status}`);
    return response.data;
  }

  async processCheckIn(id: number): Promise<any> {
    const response = await api.post(`/admin/bookings/${id}/check-in`);
    return response.data;
  }

  async processCheckOut(id: number): Promise<any> {
    const response = await api.post(`/admin/bookings/${id}/check-out`);
    return response.data;
  }

  async getTodayBookings(): Promise<TodayBookingsResponse> {
    const response = await api.get('/admin/bookings/today');
    return response.data;
  }

  async getUpcomingBookings(days: number = 7): Promise<any[]> {
    const response = await api.get(`/admin/bookings/upcoming?days=${days}`);
    return response.data;
  }

  // ==================== REPORTS ====================
  async getRevenueReport(startDate: string, endDate: string): Promise<RevenueReport> {
    const response = await api.get(`/admin/reports/revenue?startDate=${startDate}&endDate=${endDate}`);
    return response.data;
  }

  async getOccupancyReport(startDate: string, endDate: string): Promise<OccupancyReport> {
    const response = await api.get(`/admin/reports/occupancy?startDate=${startDate}&endDate=${endDate}`);
    return response.data;
  }

  async getMonthlyReport(year: number, month: number): Promise<MonthlyReport> {
    const response = await api.get(`/admin/reports/monthly?year=${year}&month=${month}`);
    return response.data;
  }

  async getYearlyReport(year: number): Promise<YearlyReport> {
    const response = await api.get(`/admin/reports/yearly?year=${year}`);
    return response.data;
  }

  async getTopCustomers(limit: number = 10): Promise<TopCustomer[]> {
    const response = await api.get(`/admin/reports/top-customers?limit=${limit}`);
    return response.data;
  }

  async getPopularRooms(limit: number = 10): Promise<PopularRoom[]> {
    const response = await api.get(`/admin/reports/popular-rooms?limit=${limit}`);
    return response.data;
  }

  // ==================== SETTINGS ====================
  async getSettings(): Promise<SystemSettings> {
    const response = await api.get('/admin/settings');
    return response.data;
  }

  async updateSettings(settings: SystemSettings): Promise<SystemSettings> {
    const response = await api.put('/admin/settings', settings);
    return response.data;
  }

  // ==================== AUDIT LOGS ====================
  async getAuditLogs(fromDate?: string, toDate?: string, page = 0, size = 50): Promise<PageResponse<AuditLog>> {
    let url = `/admin/audit-logs?page=${page}&size=${size}`;
    if (fromDate) url += `&fromDate=${fromDate}`;
    if (toDate) url += `&toDate=${toDate}`;
    const response = await api.get(url);
    return response.data;
  }
}

export default new AdminService();