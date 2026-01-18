import { useState, useEffect } from 'react';
import { CreditCard, MapPin, Calendar, MessageSquare, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { CartItem, Address } from '../types';

interface CheckoutPageProps {
  cart: CartItem[];
  onOrderComplete: () => void;
  onNavigate: (page: string) => void;
}

export default function CheckoutPage({ cart, onOrderComplete, onNavigate }: CheckoutPageProps) {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: '',
    street_address: '',
    city: '',
    state: '',
    zip_code: '',
  });

  useEffect(() => {
    if (user) {
      loadAddresses();
    }
  }, [user]);

  const loadAddresses = async () => {
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user?.id)
      .order('is_default', { ascending: false });

    if (data) {
      setAddresses(data);
      if (data.length > 0) {
        setSelectedAddress(data[0].id);
      }
    }
  };

  const saveAddress = async () => {
    if (!user) return;

    const { error } = await supabase.from('addresses').insert({
      user_id: user.id,
      ...newAddress,
      is_default: addresses.length === 0,
    });

    if (!error) {
      await loadAddresses();
      setShowAddAddress(false);
      setNewAddress({
        label: '',
        street_address: '',
        city: '',
        state: '',
        zip_code: '',
      });
    }
  };

  const placeOrder = async () => {
    if (!user || !selectedAddress) return;

    setLoading(true);

    const subtotal = cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
    const tax = subtotal * 0.08;
    const deliveryFee = subtotal > 30 ? 0 : 5;
    const total = subtotal + tax + deliveryFee;

    let scheduledDelivery = null;
    if (scheduledDate && scheduledTime) {
      scheduledDelivery = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        address_id: selectedAddress,
        status: 'pending',
        subtotal,
        tax,
        delivery_fee: deliveryFee,
        discount: 0,
        total,
        payment_method: paymentMethod,
        scheduled_delivery: scheduledDelivery,
        special_instructions: specialInstructions || null,
      })
      .select()
      .single();

    if (orderError || !order) {
      alert('Failed to place order');
      setLoading(false);
      return;
    }

    const orderItems = cart.map((item) => ({
      order_id: order.id,
      dish_id: item.dish.id,
      quantity: item.quantity,
      price: item.dish.price,
      customizations: item.customizations,
    }));

    await supabase.from('order_items').insert(orderItems);

    await supabase
      .from('profiles')
      .update({ total_orders: (user as any).total_orders + 1 })
      .eq('id', user.id);

    setLoading(false);
    setOrderSuccess(true);

    setTimeout(() => {
      onOrderComplete();
      onNavigate('orders');
    }, 2000);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Please log in to checkout</h2>
          <button
            onClick={() => onNavigate('home')}
            className="bg-[#27AE60] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#229954] transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center animate-fadeIn">
          <CheckCircle size={80} className="mx-auto text-[#27AE60] mb-4 animate-bounce" />
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Order Placed Successfully!</h2>
          <p className="text-gray-600">Redirecting to your orders...</p>
        </div>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const deliveryFee = subtotal > 30 ? 0 : 5;
  const total = subtotal + tax + deliveryFee;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center space-x-3 mb-6">
                <MapPin className="text-[#27AE60]" size={24} />
                <h2 className="text-2xl font-bold text-gray-800">Delivery Address</h2>
              </div>

              {addresses.map((address) => (
                <label
                  key={address.id}
                  className={`block p-4 mb-3 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedAddress === address.id
                      ? 'border-[#27AE60] bg-[#27AE60]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    value={address.id}
                    checked={selectedAddress === address.id}
                    onChange={(e) => setSelectedAddress(e.target.value)}
                    className="sr-only"
                  />
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800">{address.label}</p>
                      <p className="text-gray-600 text-sm mt-1">
                        {address.street_address}, {address.city}, {address.state} {address.zip_code}
                      </p>
                    </div>
                    {address.is_default && (
                      <span className="text-xs bg-[#27AE60] text-white px-2 py-1 rounded">Default</span>
                    )}
                  </div>
                </label>
              ))}

              {!showAddAddress ? (
                <button
                  onClick={() => setShowAddAddress(true)}
                  className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-[#27AE60] hover:text-[#27AE60] transition-colors"
                >
                  + Add New Address
                </button>
              ) : (
                <div className="p-4 border-2 border-[#27AE60] rounded-lg">
                  <h3 className="font-semibold mb-4 text-gray-800">New Address</h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Label (e.g., Home, Work)"
                      value={newAddress.label}
                      onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                    />
                    <input
                      type="text"
                      placeholder="Street Address"
                      value={newAddress.street_address}
                      onChange={(e) => setNewAddress({ ...newAddress, street_address: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="City"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                      />
                      <input
                        type="text"
                        placeholder="State"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="ZIP Code"
                      value={newAddress.zip_code}
                      onChange={(e) => setNewAddress({ ...newAddress, zip_code: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                    />
                    <div className="flex space-x-2">
                      <button
                        onClick={saveAddress}
                        className="flex-1 bg-[#27AE60] text-white py-2 rounded-lg hover:bg-[#229954] transition-colors"
                      >
                        Save Address
                      </button>
                      <button
                        onClick={() => setShowAddAddress(false)}
                        className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center space-x-3 mb-6">
                <CreditCard className="text-[#27AE60]" size={24} />
                <h2 className="text-2xl font-bold text-gray-800">Payment Method</h2>
              </div>

              <div className="space-y-3">
                {['card', 'mobile-wallet', 'gift-card', 'cash'].map((method) => (
                  <label
                    key={method}
                    className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      paymentMethod === method
                        ? 'border-[#27AE60] bg-[#27AE60]/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="sr-only"
                    />
                    <span className="font-medium text-gray-800 capitalize">
                      {method.replace('-', ' ')}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center space-x-3 mb-6">
                <Calendar className="text-[#27AE60]" size={24} />
                <h2 className="text-2xl font-bold text-gray-800">Delivery Schedule (Optional)</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center space-x-3 mb-4">
                <MessageSquare className="text-[#27AE60]" size={24} />
                <h2 className="text-2xl font-bold text-gray-800">Special Instructions</h2>
              </div>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Any special requests for your order?"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
              />
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-lg sticky top-24">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.quantity}x {item.dish.name}
                    </span>
                    <span className="font-semibold">${(item.dish.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
              </div>

              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between text-xl font-bold text-gray-800">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={placeOrder}
                disabled={loading || !selectedAddress}
                className="w-full bg-[#27AE60] text-white py-4 rounded-lg text-lg font-semibold hover:bg-[#229954] transition-colors disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02]"
              >
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
