import { useState, useEffect } from 'react';
import { BarChart3, Package, Users, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AdminPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalUsers: 0,
    avgOrderValue: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [topDishes, setTopDishes] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const [ordersRes, usersRes, inventoryRes] = await Promise.all([
      supabase
        .from('orders')
        .select('*, items:order_items(*, dish:dishes(*)), address:addresses(*)'),
      supabase.from('profiles').select('*', { count: 'exact' }),
      supabase
        .from('inventory')
        .select('*, dish:dishes(*)')
        .lt('quantity', 20),
    ]);

    if (ordersRes.data) {
      const orders = ordersRes.data;
      const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
      const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

      setStats({
        totalOrders: orders.length,
        totalRevenue,
        totalUsers: usersRes.count || 0,
        avgOrderValue,
      });

      setRecentOrders(orders.slice(0, 10));

      const dishCounts: Record<string, { dish: any; count: number }> = {};
      orders.forEach((order) => {
        order.items?.forEach((item: any) => {
          if (item.dish) {
            if (!dishCounts[item.dish_id]) {
              dishCounts[item.dish_id] = { dish: item.dish, count: 0 };
            }
            dishCounts[item.dish_id].count += item.quantity;
          }
        });
      });

      const topDishesArray = Object.values(dishCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setTopDishes(topDishesArray);
    }

    if (inventoryRes.data) {
      setLowStockItems(inventoryRes.data);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    await supabase
      .from('orders')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId);

    await loadDashboardData();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<DollarSign size={24} />}
            title="Total Revenue"
            value={`$${stats.totalRevenue.toFixed(2)}`}
            color="bg-[#27AE60]"
          />
          <StatCard
            icon={<Package size={24} />}
            title="Total Orders"
            value={stats.totalOrders}
            color="bg-[#5DADE2]"
          />
          <StatCard
            icon={<Users size={24} />}
            title="Total Users"
            value={stats.totalUsers}
            color="bg-purple-500"
          />
          <StatCard
            icon={<TrendingUp size={24} />}
            title="Avg Order Value"
            value={`$${stats.avgOrderValue.toFixed(2)}`}
            color="bg-orange-500"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <Package className="text-[#27AE60]" size={24} />
                <h2 className="text-2xl font-bold text-gray-800">Recent Orders</h2>
              </div>

              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="border rounded-xl p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-gray-800">
                          Order #{order.id.slice(0, 8)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(order.created_at).toLocaleString()}
                        </p>
                      </div>
                      <span className="text-lg font-bold text-[#27AE60]">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        {order.items?.length} items • {order.address?.city}
                      </div>
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#27AE60]"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="preparing">Preparing</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <BarChart3 className="text-[#27AE60]" size={24} />
                <h2 className="text-2xl font-bold text-gray-800">Top Selling Dishes</h2>
              </div>

              <div className="space-y-4">
                {topDishes.map((item, index) => (
                  <div key={item.dish.id} className="flex items-center space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-[#27AE60] text-white rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <img
                      src={item.dish.image_url}
                      alt={item.dish.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{item.dish.name}</p>
                      <p className="text-sm text-gray-600">{item.count} orders</p>
                    </div>
                    <span className="text-lg font-bold text-[#27AE60]">
                      ${item.dish.price.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              <div className="flex items-center space-x-3 mb-6">
                <AlertCircle className="text-orange-500" size={24} />
                <h2 className="text-xl font-bold text-gray-800">Low Stock Alert</h2>
              </div>

              {lowStockItems.length === 0 ? (
                <p className="text-gray-600 text-center py-8">All items are well stocked!</p>
              ) : (
                <div className="space-y-4">
                  {lowStockItems.map((item) => (
                    <div
                      key={item.id}
                      className="border border-orange-200 bg-orange-50 rounded-lg p-4"
                    >
                      <div className="flex items-start space-x-3">
                        <img
                          src={item.dish?.image_url}
                          alt={item.dish?.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800 text-sm">
                            {item.dish?.name}
                          </p>
                          <p className="text-sm text-orange-600 font-medium">
                            Only {item.quantity} left
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold text-gray-800 mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  <button className="w-full bg-[#27AE60] text-white py-2 rounded-lg hover:bg-[#229954] transition-colors text-sm">
                    Add New Dish
                  </button>
                  <button className="w-full bg-[#5DADE2] text-white py-2 rounded-lg hover:bg-[#4A9CD6] transition-colors text-sm">
                    Update Inventory
                  </button>
                  <button className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors text-sm">
                    View All Reports
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, color }: any) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`${color} text-white p-3 rounded-xl`}>{icon}</div>
      </div>
      <p className="text-gray-600 text-sm mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
