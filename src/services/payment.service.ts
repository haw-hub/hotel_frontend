import api from './axios.config';
import type{ PaymentRequest, PaymentMethod } from '../types/profile.types';

class PaymentService {
  // Process payment for booking
  async processPayment(paymentData: PaymentRequest): Promise<any> {
    const response = await api.post('/payments/process', paymentData);
    return response.data;
  }

  // Get payment history
  async getPaymentHistory(): Promise<any[]> {
    const response = await api.get('/payments/history');
    return response.data;
  }

  // Save payment method
  async savePaymentMethod(methodData: Omit<PaymentMethod, 'id'>): Promise<PaymentMethod> {
    const response = await api.post('/payments/methods', methodData);
    return response.data;
  }

  // Get saved payment methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    const response = await api.get('/payments/methods');
    return response.data;
  }

  // Delete payment method
  async deletePaymentMethod(id: number): Promise<void> {
    await api.delete(`/payments/methods/${id}`);
  }

  // Set default payment method
  async setDefaultPaymentMethod(id: number): Promise<void> {
    await api.put(`/payments/methods/${id}/default`);
  }
}

export default new PaymentService();