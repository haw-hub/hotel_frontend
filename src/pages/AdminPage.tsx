import React, { useState } from 'react';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import RoomManagement from '../components/admin/RoomManagement';
// Import other components as you create them
// import UserManagement from '../components/admin/UserManagement';
// import BookingManagement from '../components/admin/BookingManagement';
// import Reports from '../components/admin/Reports';
// import Settings from '../components/admin/Settings';
import Navbar from '../components/common/Navbar';

const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'rooms':
        return <RoomManagement />;
      // case 'users':
      //   return <UserManagement />;
      // case 'bookings':
      //   return <BookingManagement />;
      // case 'reports':
      //   return <Reports />;
      // case 'settings':
      //   return <Settings />;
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
              onClick={() => setActiveTab('dashboard')}
            >
              📊 Dashboard
            </button>
            <button 
              className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              👥 Users
            </button>
            <button 
              className={`nav-item ${activeTab === 'rooms' ? 'active' : ''}`}
              onClick={() => setActiveTab('rooms')}
            >
              🏨 Rooms
            </button>
            <button 
              className={`nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              📅 Bookings
            </button>
            <button 
              className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
              onClick={() => setActiveTab('reports')}
            >
              📈 Reports
            </button>
            <button 
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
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