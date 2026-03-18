import type{Room } from './booking.types';

export type RoomType = 'SINGLE' | 'DOUBLE' | 'SUITE' | 'DELUXE';
export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'CLEANING';

export interface RoomRequest {
  roomNumber: string;
  roomType: RoomType;
  pricePerNight: number;
  capacity: number;
  floor: number;
  amenities: string[];
  status?: RoomStatus;
  description?: string;
}

export interface RoomFilters {
  roomType?: RoomType;
  status?: RoomStatus;
  page?: number;
  size?: number;
}

export interface RoomResponse extends Room {}