import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../utils/cn';

const Navbar = () => {
  const { user, logout, userRole } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Add scroll effect to change navbar style when scrolled
  useState(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  });

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getRoleBadgeColor = (role: string) => {
    switch(role) {
      case 'ADMIN':
        return '#ff4757';
      case 'STAFF':
        return '#2196f3';
      case 'CUSTOMER':
        return '#4caf50';
      default:
        return '#9c27b0';
    }
  };

  return (
    <nav className={cn(
      "sticky top-0 z-50 w-full transition-all duration-300",
      scrolled 
        ? "bg-white/95 backdrop-blur-md shadow-lg" 
        : "bg-white shadow-md"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <div 
            onClick={() => navigate('/dashboard')}
            className="text-xl font-bold text-gray-800 cursor-pointer hover:text-blue-600 transition-colors"
          >
            Hotel Management System
          </div>

          {/* Mobile menu button */}
          <button 
            className="md:hidden text-gray-600 hover:text-gray-900 focus:outline-none"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg 
              className="w-6 h-6" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Desktop and Mobile Menu */}
          <div className={cn(
            "md:flex md:items-center md:space-x-6",
            mobileMenuOpen 
              ? "absolute top-16 left-0 right-0 bg-white shadow-lg md:shadow-none p-4 md:p-0 border-t md:border-0" 
              : "hidden md:flex"
          )}>
            <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
              {/* User Info */}
              <div className="flex items-center space-x-3 w-full md:w-auto">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                  {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                </div>
                <div className="flex-1 md:flex-none">
                  <span className="text-gray-700 font-medium">
                    {user?.firstName} {user?.lastName}
                  </span>
                </div>
                <span 
                  className="px-2 py-1 text-xs font-semibold text-white rounded-full ml-auto md:ml-0"
                  style={{ backgroundColor: getRoleBadgeColor(userRole || '') }}
                >
                  {userRole}
                </span>
              </div>

              {/* Logout Button */}
              <button 
                onClick={handleLogout}
                className="w-full md:w-auto px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-300 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Optional: Progress bar for scroll position */}
      {scrolled && (
        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gray-200">
          <div 
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${(window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100}%` }}
          />
        </div>
      )}
    </nav>
  );
};

export default Navbar;