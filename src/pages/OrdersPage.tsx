import { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, Truck, MapPin, RotateCcw, Star } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Order } from '../types';
import ReviewModal from '../components/ReviewModal';

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      loadOrders();

      const subscription = supabase
        .channel('orders')
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'orders',
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            loadOrders();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const loadOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select(`
        *,
        address:addresses(*),
        items:order_items(*, dish:dishes(*))
      `)
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false });

    if (data) {
      setOrders(data as any);
    }
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'preparing':
        return 'bg-purple-100 text-purple-800';
      case 'out_for_delivery':
        return 'bg-orange-100 text-orange-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={20} />;
      case 'confirmed':
        return <CheckCircle size={20} />;
      case 'preparing':
        return <Package size={20} />;
      case 'out_for_delivery':
        return <Truck size={20} />;
      case 'delivered':
        return <CheckCircle size={20} />;
      default:
        return <Clock size={20} />;
    }
  };

  const getStatusSteps = (currentStatus: string) => {
    const steps = [
      { status: 'pending', label: 'Order Placed' },
      { status: 'confirmed', label: 'Confirmed' },
      { status: 'preparing', label: 'Preparing' },
      { status: 'out_for_delivery', label: 'Out for Delivery' },
      { status: 'delivered', label: 'Delivered' },
    ];

    const currentIndex = steps.findIndex((s) => s.status === currentStatus);

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: index === currentIndex,
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#27AE60] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package size={64} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No orders yet</h2>
          <p className="text-gray-600">Start ordering delicious food!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">My Orders</h1>

        <div className="space-y-6">
          {orders.map((order, index) => (
            <div
              key={order.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden animate-fadeIn"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">
                      Order #{order.id.slice(0, 8)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full font-medium text-sm flex items-center space-x-2 ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {getStatusIcon(order.status)}
                    <span className="capitalize">{order.status.replace('_', ' ')}</span>
                  </span>
                </div>

                {order.status !== 'cancelled' && order.status !== 'delivered' && (
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-4">
                      {getStatusSteps(order.status).map((step, idx) => (
                        <div key={step.status} className="flex-1 relative">
                          <div
                            className={`flex flex-col items-center ${
                              idx < getStatusSteps(order.status).length - 1 ? 'after:absolute after:top-4 after:left-1/2 after:w-full after:h-0.5 after:-z-10' : ''
                            } ${step.completed ? 'after:bg-[#27AE60]' : 'after:bg-gray-300'}`}
                          >
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 transition-all ${
                                step.completed
                                  ? 'bg-[#27AE60] text-white'
                                  : 'bg-gray-300 text-gray-600'
                              } ${step.active ? 'ring-4 ring-[#27AE60]/20 scale-110' : ''}`}
                            >
                              {step.completed ? <CheckCircle size={16} /> : <Clock size={16} />}
                            </div>
                            <p className="text-xs text-center text-gray-600 hidden sm:block">
                              {step.label}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {order.address && (
                  <div className="flex items-start space-x-2 mb-4 text-sm text-gray-600">
                    <MapPin size={16} className="mt-0.5 flex-shrink-0" />
                    <span>
                      {order.address.street_address}, {order.address.city}, {order.address.state}
                    </span>
                  </div>
                )}

                <div className="border-t pt-4">
                  <div className="space-y-3 mb-4">
                    {order.items?.map((item) => (
                      <div key={item.id} className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                          <img
                            src={item.dish?.image_url}
                            alt={item.dish?.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-medium text-gray-800">
                              {item.quantity}x {item.dish?.name}
                            </p>
                            {Object.keys(item.customizations).length > 0 && (
                              <p className="text-xs text-gray-500">Customized</p>
                            )}
                          </div>
                        </div>
                        <span className="font-semibold text-gray-800">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t">
                    <div>
                      <p className="text-2xl font-bold text-gray-800">${order.total.toFixed(2)}</p>
                      <p className="text-sm text-gray-600">{order.payment_method}</p>
                    </div>
                    <div className="flex space-x-2">
                      {order.status === 'delivered' && (
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="flex items-center space-x-2 px-4 py-2 bg-[#5DADE2] text-white rounded-lg hover:bg-[#4A9CD6] transition-colors"
                        >
                          <Star size={18} />
                          <span>Review</span>
                        </button>
                      )}
                      <button className="flex items-center space-x-2 px-4 py-2 bg-[#27AE60] text-white rounded-lg hover:bg-[#229954] transition-colors">
                        <RotateCcw size={18} />
                        <span>Reorder</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedOrder && (
        <ReviewModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onReviewSubmit={() => {
            setSelectedOrder(null);
            loadOrders();
          }}
        />
      )}
    </div>
  );
}
