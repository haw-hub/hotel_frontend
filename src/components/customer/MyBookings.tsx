import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import bookingService from '../../services/booking.service';
import paymentService from '../../services/payment.service';
import type { Booking } from '../../types/booking.types';
import { cn } from '../../utils/cn';

const MyBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'past'>('all');
  const [processingId, setProcessingId] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadBookings();
  }, [activeTab]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError('');
      let data;
      switch (activeTab) {
        case 'upcoming':
          data = await bookingService.getUpcomingBookings();
          break;
        case 'past':
          data = await bookingService.getPastBookings();
          break;
        default:
          data = await bookingService.getMyBookings();
      }
      setBookings(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load bookings');
      console.error('Load bookings error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (id: number) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      setProcessingId(id);
      setError('');
      await bookingService.cancelBooking(id);
      setSuccess('Booking cancelled successfully');
      loadBookings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to cancel booking');
      console.error('Cancel booking error:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleProcessPayment = async (booking: Booking) => {
    try {
      setProcessingId(booking.id);
      setError('');
      
      const paymentData = {
        bookingId: booking.id,
        amount: booking.totalAmount,
        paymentMethod: 'CREDIT_CARD' as const,
        cardDetails: {
          cardNumber: '4111111111111111',
          expiryDate: '12/25',
          cvv: '123',
          cardHolderName: booking.user?.firstName + ' ' + booking.user?.lastName || 'Customer'
        }
      };
      
      await paymentService.processPayment(paymentData);
      setSuccess('Payment successful! Booking confirmed.');
      loadBookings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Payment failed');
      console.error('Payment error:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'CHECKED_IN': return 'bg-blue-100 text-blue-800';
      case 'CHECKED_OUT': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusStyles = (status: string) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-600">Loading your bookings...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">My Bookings</h2>
        <button 
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center space-x-2"
          onClick={() => navigate('/customer/new-booking')}
        >
          <span>+</span>
          <span>New Booking</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'all', label: 'All Bookings' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'past', label: 'Past Stays' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "py-4 px-1 border-b-2 font-medium text-sm transition-colors",
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <div className="text-6xl mb-4">📅</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
          <p className="text-gray-600 mb-6">Ready to plan your next stay?</p>
          <button 
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            onClick={() => navigate('/customer/new-booking')}
          >
            Book a Room Now
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-500">
                      #{booking.bookingNumber}
                    </span>
                    <span className={cn(
                      "px-2 py-1 text-xs font-semibold rounded-full",
                      getStatusStyles(booking.status)
                    )}>
                      {booking.status}
                    </span>
                  </div>
                  <span className={cn(
                    "px-2 py-1 text-xs font-semibold rounded-full",
                    getPaymentStatusStyles(booking.paymentStatus)
                  )}>
                    Payment: {booking.paymentStatus}
                  </span>
                </div>
                
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Room {booking.room?.roomNumber} - {booking.room?.roomType}
                  </h3>
                  {booking.room?.amenities && (
                    <p className="text-sm text-gray-600 mt-1">
                      {booking.room.amenities.slice(0, 3).join(' • ')}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg mb-4">
                  <div className="text-center">
                    <div className="text-sm text-gray-600">Check-in</div>
                    <div className="font-semibold text-gray-900">
                      {formatDate(booking.checkIn)}
                    </div>
                  </div>
                  <div className="text-2xl text-gray-400">→</div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600">Check-out</div>
                    <div className="font-semibold text-gray-900">
                      {formatDate(booking.checkOut)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">👥 {booking.totalGuests} Guests</span>
                    {booking.specialRequests && (
                      <span className="text-sm text-gray-500">📝 {booking.specialRequests}</span>
                    )}
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    Total: ${booking.totalAmount.toFixed(2)}
                  </div>
                </div>
                
                <div className="flex justify-end space-x-2">
                  <button 
                    className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
                    onClick={() => navigate(`/customer/booking/${booking.id}`)}
                    disabled={processingId === booking.id}
                  >
                    View Details
                  </button>
                  
                  {booking.status === 'PENDING' && booking.paymentStatus === 'PENDING' && (
                    <button 
                      className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                      onClick={() => handleProcessPayment(booking)}
                      disabled={processingId === booking.id}
                    >
                      {processingId === booking.id ? 'Processing...' : 'Pay Now'}
                    </button>
                  )}
                  
                  {booking.status === 'PENDING' && (
                    <button 
                      className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                      onClick={() => handleCancelBooking(booking.id)}
                      disabled={processingId === booking.id}
                    >
                      Cancel
                    </button>
                  )}
                  
                  {booking.status === 'CHECKED_OUT' && (
                    <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                      Write Review
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;