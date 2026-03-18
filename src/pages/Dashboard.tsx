import { useAuth } from '../contexts/AuthContext';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import StaffDashboard from '../components/dashboard/StaffDashboard';
import CustomerDashboard from '../components/dashboard/CustomerDashboard';
import Navbar from '../components/common/Navbar';

const Dashboard = () => {
  const { userRole } = useAuth();

  const renderDashboard = () => {
    switch (userRole) {
      case 'ADMIN':
        return <AdminDashboard />;
      case 'STAFF':
        return <StaffDashboard />;
      case 'CUSTOMER':
        return <CustomerDashboard />;
      default:
        return <CustomerDashboard />;
    }
  };

  return (
    <>
      <Navbar />
      {renderDashboard()}
    </>
  );
};

export default Dashboard;