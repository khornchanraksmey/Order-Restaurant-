import { useState } from 'react';
import { Trash2, Plus, Minus, ShoppingBag, Tag } from 'lucide-react';
import { CartItem } from '../types';
import { supabase } from '../lib/supabase';

interface CartPageProps {
  cart: CartItem[];
  onUpdateItem: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onNavigate: (page: string) => void;
}

export default function CartPage({ cart, onUpdateItem, onRemoveItem, onNavigate }: CartPageProps) {
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [promoError, setPromoError] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const deliveryFee = subtotal > 30 ? 0 : 5;
  const total = subtotal + tax + deliveryFee - discount;

  const applyPromoCode = async () => {
    setPromoError('');
    setDiscount(0);

    const { data, error } = await supabase
      .from('promotions')
      .select('*')
      .eq('code', promoCode.toUpperCase())
      .eq('is_active', true)
      .gt('valid_until', new Date().toISOString())
      .maybeSingle();

    if (error || !data) {
      setPromoError('Invalid or expired promo code');
      return;
    }

    if (subtotal < data.min_order_amount) {
      setPromoError(`Minimum order amount is $${data.min_order_amount}`);
      return;
    }

    const discountAmount =
      data.discount_type === 'percentage'
        ? subtotal * (data.discount_value / 100)
        : data.discount_value;

    setDiscount(discountAmount);
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some delicious items to get started!</p>
          <button
            onClick={() => onNavigate('menu')}
            className="bg-[#27AE60] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#229954] transition-colors"
          >
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Shopping Cart</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item, index) => (
              <div
                key={item.id}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all animate-fadeIn"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex gap-6">
                  <img
                    src={item.dish.image_url}
                    alt={item.dish.name}
                    className="w-32 h-32 object-cover rounded-lg"
                  />

                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-800">{item.dish.name}</h3>
                        <p className="text-gray-600 text-sm mt-1">{item.dish.description}</p>
                      </div>
                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    {Object.keys(item.customizations).length > 0 && (
                      <div className="mt-3 mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Customizations:</p>
                        <div className="space-y-1">
                          {Object.entries(item.customizations).map(([key, value]) => (
                            <p key={key} className="text-sm text-gray-600">
                              <span className="font-medium">{key}:</span>{' '}
                              {Array.isArray(value) ? value.join(', ') : value}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => onUpdateItem(item.id, item.quantity - 1)}
                          className="bg-gray-200 hover:bg-gray-300 p-2 rounded-lg transition-colors"
                        >
                          <Minus size={18} />
                        </button>
                        <span className="text-xl font-semibold w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateItem(item.id, item.quantity + 1)}
                          className="bg-[#27AE60] hover:bg-[#229954] text-white p-2 rounded-lg transition-colors"
                        >
                          <Plus size={18} />
                        </button>
                      </div>
                      <span className="text-2xl font-bold text-[#27AE60]">
                        ${(item.dish.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-lg sticky top-24">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax (8%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#27AE60] font-semibold">
                    <span>Discount</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                {subtotal < 30 && (
                  <p className="text-sm text-[#5DADE2]">
                    Add ${(30 - subtotal).toFixed(2)} more for free delivery!
                  </p>
                )}
              </div>

              <div className="border-t pt-4 mb-6">
                <div className="flex items-center space-x-2 mb-3">
                  <Tag className="text-[#5DADE2]" size={20} />
                  <span className="font-medium text-gray-700">Have a promo code?</span>
                </div>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60] focus:border-transparent"
                  />
                  <button
                    onClick={applyPromoCode}
                    className="px-4 py-2 bg-[#5DADE2] text-white rounded-lg hover:bg-[#4A9CD6] transition-colors font-medium"
                  >
                    Apply
                  </button>
                </div>
                {promoError && (
                  <p className="text-red-500 text-sm mt-2">{promoError}</p>
                )}
              </div>

              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between text-xl font-bold text-gray-800">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => onNavigate('checkout')}
                className="w-full bg-[#27AE60] text-white py-4 rounded-lg text-lg font-semibold hover:bg-[#229954] transition-colors transform hover:scale-[1.02]"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
