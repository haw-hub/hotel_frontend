export interface ProfileUpdateRequest {
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  email?: string; // Optional as it might not be changeable
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface PaymentMethod {
  id: number;
  type: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL';
  lastFourDigits: string;
  cardHolderName: string;
  expiryDate: string;
  isDefault: boolean;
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