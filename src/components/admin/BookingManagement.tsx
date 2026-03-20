import React, { useState, useEffect } from 'react';
import adminService from '../../services/admin.service';
import type { Booking } from '../../types/booking.types';
import { cn } from '../../utils/cn';

type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED';

const BookingManagement: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    fromDate: '',
    toDate: '',
    page: 0,
    size: 10
  });
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  useEffect(() => {
    loadBookings();
  }, [filters.page, filters.status, filters.fromDate, filters.toDate]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError('');
      
      const apiFilters: any = {
        page: filters.page,
        size: filters.size
      };
      
      if (filters.status) apiFilters.status = filters.status;
      if (filters.fromDate) apiFilters.fromDate = filters.fromDate;
      if (filters.toDate) apiFilters.toDate = filters.toDate;
      
      const response = await adminService.getAllBookings(apiFilters);
      setBookings(response.content);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load bookings');
      console.error('Load bookings error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters({ ...filters, [key]: value, page: 0 });
  };

  const handlePageChange = (newPage: number) => {
    setFilters({ ...filters, page: newPage });
  };

  const handleViewDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    if (!window.confirm(`Are you sure you want to update booking status to ${status}?`)) {
      return;
    }

    try {
      setProcessingId(id);
      setError('');
      await adminService.updateBookingStatus(id, status);
      setSuccess(`Booking status updated to ${status} successfully!`);
      loadBookings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update booking status');
      console.error('Update status error:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleCheckIn = async (id: number) => {
    if (!window.confirm('Process check-in for this booking?')) {
      return;
    }

    try {
      setProcessingId(id);
      setError('');
      await adminService.processCheckIn(id);
      setSuccess('Check-in processed successfully!');
      loadBookings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to process check-in');
      console.error('Check-in error:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleCheckOut = async (id: number) => {
    if (!window.confirm('Process check-out for this booking?')) {
      return;
    }

    try {
      setProcessingId(id);
      setError('');
      await adminService.processCheckOut(id);
      setSuccess('Check-out processed successfully!');
      loadBookings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to process check-out');
      console.error('Check-out error:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'CHECKED_IN': return 'bg-blue-100 text-blue-800';
      case 'CHECKED_OUT': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'REFUNDED': return 'bg-blue-100 text-blue-800';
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

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && bookings.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-600">Loading bookings...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Booking Management</h2>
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

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6 p-4 bg-white rounded-lg shadow-sm items-center">
        <select 
          value={filters.status} 
          onChange={(e) => handleFilterChange('status', e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CHECKED_IN">Checked In</option>
          <option value="CHECKED_OUT">Checked Out</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <div className="flex items-center space-x-2">
          <input
            type="date"
            value={filters.fromDate}
            onChange={(e) => handleFilterChange('fromDate', e.target.value)}
            placeholder="From Date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-gray-500">to</span>
          <input
            type="date"
            value={filters.toDate}
            onChange={(e) => handleFilterChange('toDate', e.target.value)}
            placeholder="To Date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button 
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          onClick={() => {
            setFilters({
              status: '',
              fromDate: '',
              toDate: '',
              page: 0,
              size: 10
            });
          }}
        >
          Clear Filters
        </button>

        <span className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg ml-auto">
          Total: {totalElements} bookings
        </span>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check In</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check Out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guests</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-gray-500">
                    No bookings found
                  </td>
                </tr>
              ) : (
                bookings.map(booking => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {booking.bookingNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {booking.user?.firstName} {booking.user?.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{booking.user?.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">Room {booking.room?.roomNumber}</div>
                      <div className="text-sm text-gray-500">{booking.room?.roomType}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatDate(booking.checkIn)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatDate(booking.checkOut)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {booking.totalGuests}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${booking.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={cn(
                        "px-2 py-1 text-xs font-semibold rounded-full",
                        getStatusBadgeClass(booking.status)
                      )}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={cn(
                        "px-2 py-1 text-xs font-semibold rounded-full",
                        getPaymentStatusBadgeClass(booking.paymentStatus)
                      )}>
                        {booking.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex space-x-2">
                        <button 
                          className="p-1 hover:bg-gray-100 rounded transition"
                          onClick={() => handleViewDetails(booking)} 
                          title="View Details"
                        >
                          👁️
                        </button>
                        
                        {booking.status === 'PENDING' && (
                          <>
                            <button 
                              className="p-1 hover:bg-gray-100 rounded transition text-green-600"
                              onClick={() => handleUpdateStatus(booking.id, 'CONFIRMED')}
                              disabled={processingId === booking.id}
                              title="Confirm Booking"
                            >
                              ✅
                            </button>
                            <button 
                              className="p-1 hover:bg-gray-100 rounded transition text-red-600"
                              onClick={() => handleUpdateStatus(booking.id, 'CANCELLED')}
                              disabled={processingId === booking.id}
                              title="Cancel Booking"
                            >
                              ❌
                            </button>
                          </>
                        )}
                        
                        {booking.status === 'CONFIRMED' && (
                          <button 
                            className="p-1 hover:bg-gray-100 rounded transition text-green-600"
                            onClick={() => handleCheckIn(booking.id)}
                            disabled={processingId === booking.id}
                            title="Check In"
                          >
                            🔑
                          </button>
                        )}
                        
                        {booking.status === 'CHECKED_IN' && (
                          <button 
                            className="p-1 hover:bg-gray-100 rounded transition text-orange-600"
                            onClick={() => handleCheckOut(booking.id)}
                            disabled={processingId === booking.id}
                            title="Check Out"
                          >
                            🚪
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4 mt-6">
          <button 
            disabled={filters.page === 0}
            onClick={() => handlePageChange(filters.page - 1)}
            className={cn(
              "px-4 py-2 rounded-lg transition",
              filters.page === 0 
                ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            )}
          >
            Previous
          </button>
          <span className="text-gray-700">
            Page {filters.page + 1} of {totalPages}
          </span>
          <button 
            disabled={filters.page >= totalPages - 1}
            onClick={() => handlePageChange(filters.page + 1)}
            className={cn(
              "px-4 py-2 rounded-lg transition",
              filters.page >= totalPages - 1
                ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            )}
          >
            Next
          </button>
        </div>
      )}

      {/* Booking Details Modal */}
      {showDetailsModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Booking Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Booking Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3 pb-2 border-b">Booking Information</h4>
                  <div className="space-y-2">
                    <p className="text-sm"><span className="font-medium text-gray-700">Booking #:</span> {selectedBooking.bookingNumber}</p>
                    <p className="text-sm">
                      <span className="font-medium text-gray-700">Status:</span>{' '}
                      <span className={cn(
                        "px-2 py-1 text-xs font-semibold rounded-full ml-2",
                        getStatusBadgeClass(selectedBooking.status)
                      )}>
                        {selectedBooking.status}
                      </span>
                    </p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Created:</span> {formatDateTime(selectedBooking.createdAt)}</p>
                    {selectedBooking.cancelledAt && (
                      <p className="text-sm"><span className="font-medium text-gray-700">Cancelled:</span> {formatDateTime(selectedBooking.cancelledAt)}</p>
                    )}
                    {selectedBooking.cancellationReason && (
                      <p className="text-sm"><span className="font-medium text-gray-700">Reason:</span> {selectedBooking.cancellationReason}</p>
                    )}
                  </div>
                </div>

                {/* Customer Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3 pb-2 border-b">Customer Information</h4>
                  <div className="space-y-2">
                    <p className="text-sm"><span className="font-medium text-gray-700">Name:</span> {selectedBooking.user?.firstName} {selectedBooking.user?.lastName}</p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Email:</span> {selectedBooking.user?.email}</p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Phone:</span> {selectedBooking.user?.phone || 'N/A'}</p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Username:</span> {selectedBooking.user?.username}</p>
                  </div>
                </div>

                {/* Room Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3 pb-2 border-b">Room Information</h4>
                  <div className="space-y-2">
                    <p className="text-sm"><span className="font-medium text-gray-700">Room:</span> {selectedBooking.room?.roomNumber}</p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Type:</span> {selectedBooking.room?.roomType}</p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Price/Night:</span> ${selectedBooking.room?.pricePerNight}</p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Capacity:</span> {selectedBooking.room?.capacity} guests</p>
                  </div>
                </div>

                {/* Stay Details */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3 pb-2 border-b">Stay Details</h4>
                  <div className="space-y-2">
                    <p className="text-sm"><span className="font-medium text-gray-700">Check In:</span> {formatDate(selectedBooking.checkIn)}</p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Check Out:</span> {formatDate(selectedBooking.checkOut)}</p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Nights:</span> {
                      Math.ceil((new Date(selectedBooking.checkOut).getTime() - new Date(selectedBooking.checkIn).getTime()) / (1000 * 3600 * 24))
                    }</p>
                    <p className="text-sm"><span className="font-medium text-gray-700">Guests:</span> {selectedBooking.totalGuests}</p>
                    {selectedBooking.specialRequests && (
                      <p className="text-sm"><span className="font-medium text-gray-700">Special Requests:</span> {selectedBooking.specialRequests}</p>
                    )}
                  </div>
                </div>

                {/* Payment Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3 pb-2 border-b">Payment Information</h4>
                  <div className="space-y-2">
                    <p className="text-sm"><span className="font-medium text-gray-700">Total Amount:</span> ${selectedBooking.totalAmount.toFixed(2)}</p>
                    <p className="text-sm">
                      <span className="font-medium text-gray-700">Payment Status:</span>{' '}
                      <span className={cn(
                        "px-2 py-1 text-xs font-semibold rounded-full ml-2",
                        getPaymentStatusBadgeClass(selectedBooking.paymentStatus)
                      )}>
                        {selectedBooking.paymentStatus}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Guests */}
                <div className="bg-gray-50 rounded-lg p-4 md:col-span-2">
                  <h4 className="font-medium text-gray-900 mb-3 pb-2 border-b">Guests</h4>
                  {selectedBooking.guests && selectedBooking.guests.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {selectedBooking.guests.map((guest, index) => (
                            <tr key={index}>
                              <td className="px-4 py-2 text-sm text-gray-900">{guest.firstName} {guest.lastName}</td>
                              <td className="px-4 py-2 text-sm text-gray-600">{guest.email}</td>
                              <td className="px-4 py-2 text-sm text-gray-600">{guest.phone}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No guest details available</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <button 
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  onClick={() => {
                    setShowDetailsModal(false);
                    setSelectedBooking(null);
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingManagement;