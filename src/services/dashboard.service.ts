import api from './axios.config';
import { type DashboardResponse } from '../types/dashboard.types.ts';

class DashboardService {
  async getAdminDashboard(): Promise<DashboardResponse> {
    const response = await api.get<DashboardResponse>('/dashboard/admin');
    return response.data;
  }

  async getStaffDashboard(): Promise<DashboardResponse> {
    const response = await api.get<DashboardResponse>('/dashboard/staff');
    return response.data;
  }

  async getCustomerDashboard(): Promise<DashboardResponse> {
    const response = await api.get<DashboardResponse>('/dashboard/customer');
    return response.data;
  }

  async getMyDashboard(): Promise<DashboardResponse> {
    const response = await api.get<DashboardResponse>('/dashboard/me');
    return response.data;
  }
}

export default new DashboardService();