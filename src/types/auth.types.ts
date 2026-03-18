export type UserType = 'ADMIN' | 'STAFF' | 'CUSTOMER';

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  userType: UserType;
  active: boolean;
}

export interface AuthResponse {
  id: number;
  token: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: UserType;
  active: boolean;
  message: string;
  phone: string;      
  address: string;   
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  userType?: UserType;
}