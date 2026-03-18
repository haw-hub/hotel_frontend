import type{ User } from './auth.types';

export type UserType = 'ADMIN' | 'STAFF' | 'CUSTOMER';

export interface UserUpdateRequest {
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  userType?: UserType;
}

export interface CreateStaffRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
}

export interface UserFilters {
  userType?: UserType;
  active?: boolean;
  page?: number;
  size?: number;
}

export interface UserResponse extends User {}