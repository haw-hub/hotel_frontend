import api from './axios.config';
import type{ Booking, BookingRequest, Room } from '../types/booking.types';

class BookingService {
  // Get all bookings for current customer
  async getMyBookings(): Promise<Booking[]> {
    const response = await api.get('/bookings/my-bookings');
    return response.data;
  }

  // Get upcoming bookings
  async getUpcomingBookings(): Promise<Booking[]> {
    const response = await api.get('/bookings/upcoming');
    return response.data;
  }

  // Get past bookings
  async getPastBookings(): Promise<Booking[]> {
    const response = await api.get('/bookings/past');
    return response.data;
  }

  // Get single booking details
  async getBookingById(id: number): Promise<Booking> {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  }

  // Create new booking
  async createBooking(bookingData: BookingRequest): Promise<Booking> {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  }

  // Cancel booking
  async cancelBooking(id: number): Promise<void> {
    await api.put(`/bookings/${id}/cancel`);
  }

  // Get available rooms for dates
  async getAvailableRooms(checkIn: string, checkOut: string): Promise<Room[]> {
    const response = await api.get('/rooms/available', {
      params: { checkIn, checkOut }
    });
    return response.data;
  }

  // Get room details
  async getRoomById(id: number): Promise<Room> {
    const response = await api.get(`/rooms/${id}`);
    return response.data;
  }

  // Download booking invoice
  async downloadInvoice(id: number): Promise<Blob> {
    const response = await api.get(`/bookings/${id}/invoice`, {
      responseType: 'blob'
    });
    return response.data;
  }
}

export default new BookingService();