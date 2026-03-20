import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import adminService from '../../services/admin.service';
import type { DashboardStats, Activity, Notification } from '../../types/admin.types';
import { cn } from '../../utils/cn';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await adminService.getDashboard();
      setStats(response.stats);
      setActivities(response.recentActivities);
      setNotifications(response.notifications);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleNavigation = (tab: string) => {
    // Navigate to admin page with the tab parameter
    navigate(`/admin?tab=${tab}`);
  };

  const getActivityIcon = (type: string): string => {
    const icons: Record<string, string> = {
      'BOOKING_CREATED': '📅',
      'BOOKING_CANCELLED': '❌',
      'USER_REGISTERED': '👤',
      'PAYMENT_RECEIVED': '💰',
      'CHECK_IN': '✅',
      'CHECK_OUT': '🚪'
    };
    return icons[type] || '📌';
  };

  const getNotificationStyles = (severity: string) => {
    switch(severity) {
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      case 'success':
        return 'bg-green-50 border-green-200 text-green-700';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getNotificationIcon = (severity: string): string => {
    const icons: Record<string, string> = {
      'info': 'ℹ️',
      'warning': '⚠️',
      'success': '✅',
      'error': '❌'
    };
    return icons[severity] || '📢';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-600">Loading Dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Users" 
            value={stats.totalUsers} 
            icon="👥" 
            color="#4CAF50"
            onClick={() => handleNavigation('users')}
          />
          <StatCard 
            title="Total Rooms" 
            value={stats.totalRooms} 
            icon="🏨" 
            color="#2196F3"
            onClick={() => handleNavigation('rooms')}
          />
          <StatCard 
            title="Total Bookings" 
            value={stats.totalBookings} 
            icon="📅" 
            color="#FF9800"
            onClick={() => handleNavigation('bookings')}
          />
          <StatCard 
            title="Today's Check-ins" 
            value={stats.todayCheckIns} 
            icon="✅" 
            color="#4CAF50"
          />
          <StatCard 
            title="Today's Check-outs" 
            value={stats.todayCheckOuts} 
            icon="🚪" 
            color="#f44336"
          />
          <StatCard 
            title="Monthly Revenue" 
            value={stats.monthlyRevenue} 
            icon="💰" 
            prefix="$"
            color="#9C27B0"
          />
          <StatCard 
            title="Occupancy Rate" 
            value={stats.currentOccupancy} 
            icon="📊" 
            suffix="%"
            color="#FF9800"
          />
          <StatCard 
            title="Available Rooms" 
            value={stats.availableRooms} 
            icon="🟢" 
            color="#4CAF50"
          />
        </div>

        {/* Detailed Stats Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* User Statistics */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">User Statistics</h2>
            <div className="space-y-3">
              <StatItem label="Total Users" value={stats.totalUsers} />
              <StatItem label="Customers" value={stats.totalCustomers} />
              <StatItem label="Staff" value={stats.totalStaff} />
              <StatItem label="New Today" value={stats.newUsersToday} />
            </div>
          </div>

          {/* Room Statistics */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">Room Statistics</h2>
            <div className="space-y-3">
              <StatItem label="Total Rooms" value={stats.totalRooms} />
              <StatItem label="Available" value={stats.availableRooms} />
              <StatItem label="Occupied" value={stats.occupiedRooms} />
              <StatItem label="Maintenance" value={stats.maintenanceRooms} />
              <StatItem label="Cleaning" value={stats.cleaningRooms} />
            </div>
          </div>

          {/* Booking Statistics */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">Booking Statistics</h2>
            <div className="space-y-3">
              <StatItem label="Total Bookings" value={stats.totalBookings} />
              <StatItem label="Pending" value={stats.pendingBookings} />
              <StatItem label="Confirmed" value={stats.confirmedBookings} />
              <StatItem label="Cancelled" value={stats.cancelledBookings} />
            </div>
          </div>

          {/* Revenue Statistics */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">Revenue Statistics</h2>
            <div className="space-y-3">
              <StatItem label="Today" value={stats.todayRevenue} prefix="$" />
              <StatItem label="This Week" value={stats.weeklyRevenue} prefix="$" />
              <StatItem label="This Month" value={stats.monthlyRevenue} prefix="$" />
              <StatItem label="This Year" value={stats.yearlyRevenue} prefix="$" />
            </div>
          </div>
        </div>

        {/* Recent Activities and Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Activities */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Activities</h2>
            {activities.length > 0 ? (
              <ul className="space-y-4">
                {activities.map((activity, index) => (
                  <li key={index} className="flex items-start space-x-3 pb-3 border-b last:border-0">
                    <span className="text-2xl">{getActivityIcon(activity.type)}</span>
                    <div className="flex-1">
                      <p className="text-gray-800">{activity.description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-center py-4">No recent activities</p>
            )}
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Notifications</h2>
            {notifications.length > 0 ? (
              <ul className="space-y-3">
                {notifications.map((notification, index) => (
                  <li 
                    key={index} 
                    className={cn(
                      "p-4 rounded-lg border",
                      getNotificationStyles(notification.severity)
                    )}
                  >
                    <div className="flex items-start space-x-3">
                      <span className="text-xl">{getNotificationIcon(notification.severity)}</span>
                      <div className="flex-1">
                        <p className="font-medium">{notification.message}</p>
                        <p className="text-xs mt-1 opacity-75">
                          {new Date(notification.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-center py-4">No notifications</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={() => handleNavigation('rooms')} 
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center space-x-2"
            >
              <span>➕</span>
              <span>Add Room</span>
            </button>
            <button 
              onClick={() => handleNavigation('users')} 
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center space-x-2"
            >
              <span>👤</span>
              <span>Add Staff</span>
            </button>
            <button 
              onClick={() => handleNavigation('reports')} 
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center space-x-2"
            >
              <span>📊</span>
              <span>View Reports</span>
            </button>
            <button 
              onClick={() => handleNavigation('settings')} 
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center space-x-2"
            >
              <span>⚙️</span>
              <span>Settings</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper Components
const StatCard: React.FC<{
  title: string;
  value: number;
  icon: string;
  color: string;
  prefix?: string;
  suffix?: string;
  onClick?: () => void;
}> = ({ title, value, icon, color, prefix = '', suffix = '', onClick }) => (
  <div 
    className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300 border-l-4 cursor-pointer"
    style={{ borderLeftColor: color }}
    onClick={onClick}
  >
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-sm font-medium text-gray-600 mb-2">{title}</h3>
        <p className="text-2xl font-bold text-gray-800">
          {prefix}{value.toLocaleString()}{suffix}
        </p>
      </div>
      <div className="text-3xl" style={{ color }}>
        {icon}
      </div>
    </div>
  </div>
);

const StatItem: React.FC<{ label: string; value: number; prefix?: string; suffix?: string }> = 
  ({ label, value, prefix = '', suffix = '' }) => (
    <div className="flex justify-between items-center">
      <span className="text-gray-600">{label}:</span>
      <span className="font-semibold text-gray-900">
        {prefix}{value.toLocaleString()}{suffix}
      </span>
    </div>
  );

export default AdminDashboard;