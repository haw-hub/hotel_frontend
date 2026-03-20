import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import bookingService from '../../services/booking.service';
import paymentService from '../../services/payment.service';
import type { Room, Guest } from '../../types/booking.types';
import { cn } from '../../utils/cn';

const NewBooking = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [searchParams, setSearchParams] = useState({
    checkIn: '',
    checkOut: '',
    guests: 2
  });

  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const [guests, setGuests] = useState<Omit<Guest, 'id'>[]>([
    { firstName: '', lastName: '', email: '', phone: '' }
  ]);

  const [paymentMethod, setPaymentMethod] = useState<'CREDIT_CARD' | 'DEBIT_CARD'>('CREDIT_CARD');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolderName: ''
  });

  const [specialRequests, setSpecialRequests] = useState('');
  const [createdBookingId, setCreatedBookingId] = useState<number | null>(null);

  useEffect(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    setSearchParams({
      checkIn: today.toISOString().split('T')[0],
      checkOut: tomorrow.toISOString().split('T')[0],
      guests: 2
    });
  }, []);

  const handleSearchRooms = async () => {
    try {
      setLoading(true);
      setError('');
      const rooms = await bookingService.getAvailableRooms(
        searchParams.checkIn,
        searchParams.checkOut
      );
      setAvailableRooms(rooms);
      setStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to search rooms');
      console.error('Search rooms error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGuest = () => {
    if (guests.length < searchParams.guests) {
      setGuests([...guests, { firstName: '', lastName: '', email: '', phone: '' }]);
    }
  };

  const handleGuestChange = (index: number, field: keyof Omit<Guest, 'id'>, value: string) => {
    const updatedGuests = [...guests];
    updatedGuests[index] = { ...updatedGuests[index], [field]: value };
    setGuests(updatedGuests);
  };

  const handleSubmitBooking = async () => {
    if (!selectedRoom) return;

    try {
      setLoading(true);
      setError('');
      
      const bookingData = {
        roomId: selectedRoom.id,
        checkIn: searchParams.checkIn,
        checkOut: searchParams.checkOut,
        totalGuests: searchParams.guests,
        specialRequests,
        guests: guests.map(g => ({
          firstName: g.firstName,
          lastName: g.lastName,
          email: g.email,
          phone: g.phone
        }))
      };

      const booking = await bookingService.createBooking(bookingData);
      setCreatedBookingId(booking.id);
      setSuccess('Booking created successfully! Proceed to payment.');
      setStep(4);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create booking');
      console.error('Create booking error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessPayment = async () => {
    if (!createdBookingId || !selectedRoom) return;

    try {
      setLoading(true);
      setError('');

      const paymentData = {
        bookingId: createdBookingId,
        amount: calculateTotal(),
        paymentMethod,
        cardDetails: {
          cardNumber: cardDetails.cardNumber.replace(/\s/g, ''),
          expiryDate: cardDetails.expiryDate,
          cvv: cardDetails.cvv,
          cardHolderName: cardDetails.cardHolderName
        }
      };

      await paymentService.processPayment(paymentData);
      setSuccess('Payment successful! Booking confirmed.');
      setTimeout(() => {
        navigate('/customer/bookings');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Payment failed');
      console.error('Payment error:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    if (!selectedRoom) return 0;
    const checkIn = new Date(searchParams.checkIn);
    const checkOut = new Date(searchParams.checkOut);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24));
    return selectedRoom.pricePerNight * nights;
  };

  const formatCardNumber = (value: string) => {
    return value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
  };

  const steps = [
    { number: 1, label: 'Select Dates' },
    { number: 2, label: 'Choose Room' },
    { number: 3, label: 'Guest Details' },
    { number: 4, label: 'Payment' }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((s) => (
            <div key={s.number} className="flex items-center">
              <div className="flex items-center">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center font-semibold",
                  step >= s.number 
                    ? "bg-blue-600 text-white" 
                    : "bg-gray-200 text-gray-600"
                )}>
                  {s.number}
                </div>
                <span className={cn(
                  "ml-2 text-sm font-medium hidden sm:block",
                  step >= s.number ? "text-blue-600" : "text-gray-500"
                )}>
                  {s.label}
                </span>
              </div>
              {s.number < 4 && (
                <div className={cn(
                  "w-12 sm:w-24 h-1 mx-2 rounded",
                  step > s.number ? "bg-blue-600" : "bg-gray-200"
                )} />
              )}
            </div>
          ))}
        </div>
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

      {/* Step 1: Date Selection */}
      {step === 1 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">When are you planning to stay?</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Check-in Date
                </label>
                <input
                  type="date"
                  value={searchParams.checkIn}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSearchParams({...searchParams, checkIn: e.target.value})}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Check-out Date
                </label>
                <input
                  type="date"
                  value={searchParams.checkOut}
                  min={searchParams.checkIn}
                  onChange={(e) => setSearchParams({...searchParams, checkOut: e.target.value})}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Guests
              </label>
              <select
                value={searchParams.guests}
                onChange={(e) => setSearchParams({...searchParams, guests: parseInt(e.target.value)})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {[1,2,3,4,5,6].map(num => (
                  <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <button 
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              onClick={() => navigate('/customer/dashboard')}
            >
              Cancel
            </button>
            <button 
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              onClick={handleSearchRooms}
              disabled={loading || !searchParams.checkIn || !searchParams.checkOut}
            >
              {loading ? 'Searching...' : 'Search Available Rooms'}
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Room Selection */}
      {step === 2 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Select Your Room</h2>
          
          {availableRooms.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">No rooms available for selected dates.</p>
              <button 
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                onClick={() => setStep(1)}
              >
                Try Different Dates
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                {availableRooms.map(room => (
                  <div 
                    key={room.id} 
                    className={cn(
                      "border rounded-lg p-4 cursor-pointer transition-all",
                      selectedRoom?.id === room.id 
                        ? "border-blue-600 bg-blue-50 shadow-md" 
                        : "border-gray-200 hover:border-blue-300 hover:shadow"
                    )}
                    onClick={() => setSelectedRoom(room)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className="text-4xl bg-gray-100 p-3 rounded-lg">🏨</div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              Room {room.roomNumber}
                            </h3>
                            <p className="text-sm text-gray-600">{room.roomType}</p>
                          </div>
                          {selectedRoom?.id === room.id && (
                            <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-2">👥 Up to {room.capacity} guests</p>
                        {room.amenities && (
                          <p className="text-sm text-gray-500 mt-1">{room.amenities.slice(0, 3).join(' • ')}</p>
                        )}
                        <p className="text-lg font-bold text-gray-900 mt-2">
                          ${room.pricePerNight} <span className="text-sm font-normal text-gray-600">/ night</span>
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end space-x-4">
                <button 
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  onClick={() => setStep(1)}
                >
                  Back
                </button>
                <button 
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                  onClick={() => setStep(3)}
                  disabled={!selectedRoom}
                >
                  Continue to Guest Details
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Step 3: Guest Details */}
      {step === 3 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Guest Details</h2>
          
          <div className="space-y-6">
            {guests.map((guest, index) => (
              <div key={index} className="border-t pt-4 first:border-t-0 first:pt-0">
                <h3 className="font-medium text-gray-900 mb-4">Guest {index + 1}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name *
                    </label>
                    <input
                      value={guest.firstName}
                      onChange={(e) => handleGuestChange(index, 'firstName', e.target.value)}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name *
                    </label>
                    <input
                      value={guest.lastName}
                      onChange={(e) => handleGuestChange(index, 'lastName', e.target.value)}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={guest.email}
                      onChange={(e) => handleGuestChange(index, 'email', e.target.value)}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      value={guest.phone}
                      onChange={(e) => handleGuestChange(index, 'phone', e.target.value)}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            ))}

            {guests.length < searchParams.guests && (
              <button 
                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 transition"
                onClick={handleAddGuest}
              >
                + Add Another Guest
              </button>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Requests (Optional)
              </label>
              <textarea
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Any special requests? (e.g., late check-in, dietary requirements)"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <button 
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              onClick={() => setStep(2)}
            >
              Back
            </button>
            <button 
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              onClick={handleSubmitBooking}
              disabled={guests.some(g => !g.firstName || !g.lastName || !g.email || !g.phone) || loading}
            >
              {loading ? 'Creating Booking...' : 'Continue to Payment'}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Payment */}
      {step === 4 && selectedRoom && (
        <div className="space-y-6">
          {/* Booking Summary */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Booking Summary</h2>
            
            <div className="space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Room:</span>
                <span className="font-medium text-gray-900">
                  {selectedRoom.roomNumber} - {selectedRoom.roomType}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Check-in:</span>
                <span className="font-medium text-gray-900">
                  {new Date(searchParams.checkIn).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Check-out:</span>
                <span className="font-medium text-gray-900">
                  {new Date(searchParams.checkOut).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Nights:</span>
                <span className="font-medium text-gray-900">
                  {Math.ceil((new Date(searchParams.checkOut).getTime() - new Date(searchParams.checkIn).getTime()) / (1000 * 3600 * 24))}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Guests:</span>
                <span className="font-medium text-gray-900">{searchParams.guests}</span>
              </div>
              <div className="border-t pt-3 mt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Amount:</span>
                  <span className="text-blue-600">${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as 'CREDIT_CARD' | 'DEBIT_CARD')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="DEBIT_CARD">Debit Card</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Card Number
                </label>
                <input
                  type="text"
                  maxLength={19}
                  value={cardDetails.cardNumber}
                  onChange={(e) => setCardDetails({
                    ...cardDetails, 
                    cardNumber: formatCardNumber(e.target.value.replace(/\D/g, ''))
                  })}
                  placeholder="1234 5678 9012 3456"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expiry Date
                  </label>
                  <input
                    type="text"
                    maxLength={5}
                    value={cardDetails.expiryDate}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, '');
                      if (value.length >= 2) {
                        value = value.slice(0,2) + '/' + value.slice(2,4);
                      }
                      setCardDetails({...cardDetails, expiryDate: value});
                    }}
                    placeholder="MM/YY"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CVV
                  </label>
                  <input
                    type="password"
                    maxLength={3}
                    value={cardDetails.cvv}
                    onChange={(e) => setCardDetails({
                      ...cardDetails, 
                      cvv: e.target.value.replace(/\D/g, '')
                    })}
                    placeholder="123"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Card Holder Name
                </label>
                <input
                  value={cardDetails.cardHolderName}
                  onChange={(e) => setCardDetails({...cardDetails, cardHolderName: e.target.value})}
                  placeholder="As shown on card"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button 
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition disabled:opacity-50"
              onClick={() => setStep(3)}
              disabled={loading}
            >
              Back
            </button>
            <button 
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              onClick={handleProcessPayment}
              disabled={loading || !cardDetails.cardNumber || !cardDetails.expiryDate || !cardDetails.cvv || !cardDetails.cardHolderName}
            >
              {loading ? 'Processing...' : `Pay $${calculateTotal().toFixed(2)}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewBooking;