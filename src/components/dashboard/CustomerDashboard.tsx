import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import dashboardService from '../../services/dashboard.service';
import type { DashboardResponse, CustomerStats } from '../../types/dashboard.types';
import StatCard from '../common/StatCard';
import { cn } from '../../utils/cn';

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await dashboardService.getCustomerDashboard();
      setDashboardData(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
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
  
  if (!dashboardData) return null;

  const stats = dashboardData.stats as CustomerStats;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Dashboard</h1>
        <p className="text-gray-600 mb-8">Welcome back, {dashboardData.fullName}!</p>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div 
            className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-blue-600"
            onClick={() => navigate('/customer/new-booking')}
          >
            <div className="text-3xl mb-3">📅</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Book a Room</h3>
            <p className="text-gray-600 text-sm">Find available rooms and make a reservation</p>
          </div>

          <div 
            className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-green-600"
            onClick={() => navigate('/customer/bookings')}
          >
            <div className="text-3xl mb-3">📋</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">My Bookings</h3>
            <p className="text-gray-600 text-sm">View and manage your bookings</p>
          </div>

          <div 
            className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-purple-600"
            onClick={() => navigate('/customer/profile')}
          >
            <div className="text-3xl mb-3">👤</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">My Profile</h3>
            <p className="text-gray-600 text-sm">Update your personal information</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Bookings" 
            value={stats.totalBookings} 
            icon="📅" 
            color="#667eea"
            onClick={() => navigate('/customer/bookings')}
          />
          <StatCard 
            title="Upcoming Bookings" 
            value={stats.upcomingBookings} 
            icon="🔜" 
            color="#2196F3"
            onClick={() => navigate('/customer/bookings?tab=upcoming')}
          />
          <StatCard 
            title="Past Stays" 
            value={stats.pastStays} 
            icon="🏨" 
            color="#4CAF50"
            onClick={() => navigate('/customer/bookings?tab=past')}
          />
          <StatCard 
            title="Total Spent" 
            value={stats.totalSpent || 0} 
            icon="💰" 
            prefix="$"
            color="#9C27B0"
          />
        </div>

        {/* Dashboard Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Bookings</h2>
            {dashboardData.recentActivities && dashboardData.recentActivities.length > 0 ? (
              <div className="space-y-3">
                {dashboardData.recentActivities.slice(0, 3).map((booking: any, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b last:border-0">
                    <span className="text-sm text-gray-600">
                      {new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}
                    </span>
                    <span className={cn(
                      "px-2 py-1 text-xs rounded-full",
                      booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                      booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    )}>
                      {booking.status}
                    </span>
                  </div>
                ))}
                <button 
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium mt-4 inline-flex items-center"
                  onClick={() => navigate('/customer/bookings')}
                >
                  View All Bookings
                  <span className="ml-1">→</span>
                </button>
              </div>
            ) : (
              <p className="text-gray-500">No recent bookings</p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Tips</h2>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2 text-gray-600">
                <span className="text-green-500">✓</span>
                <span>Check-in time is 2:00 PM</span>
              </li>
              <li className="flex items-start space-x-2 text-gray-600">
                <span className="text-green-500">✓</span>
                <span>Check-out time is 11:00 AM</span>
              </li>
              <li className="flex items-start space-x-2 text-gray-600">
                <span className="text-green-500">✓</span>
                <span>Free cancellation up to 24 hours before check-in</span>
              </li>
              <li className="flex items-start space-x-2 text-gray-600">
                <span className="text-green-500">✓</span>
                <span>Contact hotel for special requests</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;