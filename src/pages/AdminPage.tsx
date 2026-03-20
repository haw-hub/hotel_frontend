import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import RoomManagement from '../components/admin/RoomManagement';
import UserManagement from '../components/admin/UserManagement';
import BookingManagement from '../components/admin/BookingManagement';
import Reports from '../components/admin/Reports';
import Settings from '../components/admin/Settings';
import Navbar from '../components/common/Navbar';

const AdminPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Sync tab with URL parameter
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['dashboard', 'users', 'rooms', 'bookings', 'reports', 'settings'].includes(tab)) {
      setActiveTab(tab);
    } else {
      setActiveTab('dashboard');
    }
  }, [searchParams]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'users':
        return <UserManagement />;
      case 'rooms':
        return <RoomManagement />;
      case 'bookings':
        return <BookingManagement />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="admin-page">
      <Navbar />
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <nav className="admin-nav">
            <button 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => window.location.href = '/admin?tab=dashboard'}
            >
              📊 Dashboard
            </button>
            <button 
              className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => window.location.href = '/admin?tab=users'}
            >
              👥 Users
            </button>
            <button 
              className={`nav-item ${activeTab === 'rooms' ? 'active' : ''}`}
              onClick={() => window.location.href = '/admin?tab=rooms'}
            >
              🏨 Rooms
            </button>
            <button 
              className={`nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => window.location.href = '/admin?tab=bookings'}
            >
              📅 Bookings
            </button>
            <button 
              className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
              onClick={() => window.location.href = '/admin?tab=reports'}
            >
              📈 Reports
            </button>
            <button 
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => window.location.href = '/admin?tab=settings'}
            >
              ⚙️ Settings
            </button>
          </nav>
        </aside>
        <main className="admin-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminPage;