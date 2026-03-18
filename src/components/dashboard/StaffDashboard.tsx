import { useState, useEffect } from 'react';
import dashboardService from '../../services/dashboard.service';
import type { DashboardResponse, StaffStats } from '../../types/dashboard.types';
import StatCard from '../common/StatCard';

const StaffDashboard = () => {
  const [dashboardData, setDashboardData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await dashboardService.getStaffDashboard();
      setDashboardData(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading Dashboard...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }
  
  if (!dashboardData) return null;

  const stats = dashboardData.stats as StaffStats;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Staff Dashboard</h1>
        <p className="text-gray-600 mb-8">Welcome back, {dashboardData.fullName}!</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <StatCard title="Today's Check-ins" value={stats.todayCheckIns} icon="✅" color="#4CAF50" />
          <StatCard title="Today's Check-outs" value={stats.todayCheckOuts} icon="🚪" color="#FF9800" />
          <StatCard 
            title="Current Occupancy" 
            value={stats.currentOccupancy || 0} 
            icon="📊" 
            suffix="%"
            color="#2196F3"
          />
          <StatCard title="Pending Check-ins" value={stats.pendingCheckIns} icon="⏳" color="#f44336" />
          <StatCard title="Rooms to Clean" value={stats.roomsToClean} icon="🧹" color="#9C27B0" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Today's Tasks</h2>
            {dashboardData.recentActivities.length > 0 ? (
              <ul className="space-y-3">
                {dashboardData.recentActivities.map((task: any, index) => (
                  <li key={index} className="flex justify-between items-center border-b pb-2">
                    <span className="text-gray-600">{task.description}</span>
                    <span className="text-sm text-gray-400">{task.time}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No tasks for today</p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Notifications</h2>
            {dashboardData.notifications.length > 0 ? (
              <ul className="space-y-3">
                {dashboardData.notifications.map((notif: any, index) => (
                  <li key={index} className="text-gray-600 border-b pb-2">
                    {notif.message}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No notifications</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;