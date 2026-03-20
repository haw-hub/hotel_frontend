export interface Booking {
  cancelledAt: any;
  cancellationReason: any;
  user: any;
  id: number;
  bookingNumber: string;
  checkIn: string;
  checkOut: string;
  totalGuests: number;
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PAID' | 'REFUNDED';
  specialRequests?: string;
  createdAt: string;
  room: Room;
  guests: Guest[];
}

export interface Room {
  id: number;
  roomNumber: string;
  roomType: 'SINGLE' | 'DOUBLE' | 'SUITE' | 'DELUXE';
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  status: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'CLEANING';
  floor: number;
  description?: string;
}

export interface Guest {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address?: string;
  idProofType?: string;
  idProofNumber?: string;
  dateOfBirth?: string;
  nationality?: string;
}

export interface BookingRequest {
  roomId: number;
  checkIn: string;
  checkOut: string;
  totalGuests: number;
  specialRequests?: string;
  guests: Omit<Guest, 'id'>[];
}

export interface PaymentRequest {
  bookingId: number;
  amount: number;
  paymentMethod: 'CREDIT_CARD' | 'DEBIT_CARD' | 'CASH' | 'UPI';
  cardDetails?: {
    cardNumber: string;
    expiryDate: string;
    cvv: string;
    cardHolderName: string;
  };
}