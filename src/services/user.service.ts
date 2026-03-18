import api from './axios.config';
import type{ User } from '../types/auth.types';
import type{ UserUpdateRequest, CreateStaffRequest, UserFilters } from '../types/user.types';
import type{ PageResponse } from '../types/admin.types';

class UserService {
  async getAllUsers(filters: UserFilters = {}): Promise<PageResponse<User>> {
    const params = new URLSearchParams();
    if (filters.userType) params.append('userType', filters.userType);
    if (filters.active !== undefined) params.append('active', filters.active.toString());
    if (filters.page !== undefined) params.append('page', filters.page.toString());
    if (filters.size !== undefined) params.append('size', filters.size.toString());

    const response = await api.get(`/admin/users?${params.toString()}`);
    return response.data;
  }

  async getUserById(id: number): Promise<User> {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  }

  async updateUser(id: number, userData: UserUpdateRequest): Promise<User> {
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

  async createStaff(staffData: CreateStaffRequest): Promise<User> {
    const response = await api.post('/admin/users/create-staff', staffData);
    return response.data;
  }
}

export default new UserService();