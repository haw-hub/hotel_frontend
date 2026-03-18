import api from './axios.config';
import type{ Room } from '../types/booking.types'; // Import Room from booking.types
import type{ RoomRequest, RoomFilters } from '../types/room.types';
import type{ PageResponse } from '../types/admin.types';

class RoomService {
  async getAllRooms(filters: RoomFilters = {}): Promise<PageResponse<Room>> {
    const params = new URLSearchParams();
    if (filters.roomType) params.append('roomType', filters.roomType);
    if (filters.status) params.append('status', filters.status);
    if (filters.page !== undefined) params.append('page', filters.page.toString());
    if (filters.size !== undefined) params.append('size', filters.size.toString());

    const response = await api.get(`/admin/rooms?${params.toString()}`);
    return response.data;
  }

  async getRoomById(id: number): Promise<Room> {
    const response = await api.get(`/admin/rooms/${id}`);
    return response.data;
  }

  async createRoom(roomData: RoomRequest): Promise<Room> {
    const response = await api.post('/admin/rooms', roomData);
    return response.data;
  }

  async updateRoom(id: number, roomData: RoomRequest): Promise<Room> {
    const response = await api.put(`/admin/rooms/${id}`, roomData);
    return response.data;
  }

  async updateRoomStatus(id: number, status: string): Promise<Room> {
    const response = await api.put(`/admin/rooms/${id}/status?status=${status}`);
    return response.data;
  }

  async deleteRoom(id: number): Promise<void> {
    await api.delete(`/admin/rooms/${id}`);
  }

  async getAvailableRooms(checkIn: string, checkOut: string): Promise<Room[]> {
    const response = await api.get(`/admin/rooms/available?checkIn=${checkIn}&checkOut=${checkOut}`);
    return response.data;
  }

  async getRoomsByType(roomType: string): Promise<Room[]> {
    const response = await api.get(`/admin/rooms/type/${roomType}`);
    return response.data;
  }

  async getRoomsByStatus(status: string): Promise<Room[]> {
    const response = await api.get(`/admin/rooms/status/${status}`);
    return response.data;
  }

  async getRoomsByCapacity(guests: number): Promise<Room[]> {
    const response = await api.get(`/admin/rooms/capacity/${guests}`);
    return response.data;
  }
}

export default new RoomService();