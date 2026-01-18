import { useState, useEffect } from 'react';
import { Zap, Tag, Gift, TrendingDown, Percent, DollarSign, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Promotion } from '../types';

export default function OffersPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    loadPromotions();
  }, []);

  const loadPromotions = async () => {
    const { data } = await supabase
      .from('promotions')
      .select('*')
      .order('valid_until', { ascending: false });

    if (data) {
      setPromotions(data);
    }
  };

  const activePromotions = promotions.filter((p) => p.is_active && new Date(p.valid_until) > new Date());
  const allPromotions = promotions;

  const displayPromotions = activeTab === 'active' ? activePromotions : allPromotions;

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-br from-[#5DADE2] to-[#4A9CD6] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fadeIn">
          <Zap size={48} className="mx-auto mb-4" />
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Special Offers & Promotions</h1>
          <p className="text-xl text-white/90">Save big on your favorite meals. Limited time offers!</p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center space-x-4 mb-8">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'active'
                  ? 'bg-[#5DADE2] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Active Offers ({activePromotions.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'all'
                  ? 'bg-[#5DADE2] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Offers ({allPromotions.length})
            </button>
          </div>

          {displayPromotions.length === 0 ? (
            <div className="text-center py-12">
              <Tag size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 text-lg">No promotions available at the moment</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayPromotions.map((promo, index) => (
                <div
                  key={promo.id}
                  className="relative bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-2 animate-fadeIn"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="bg-gradient-to-br from-[#5DADE2] to-[#27AE60] text-white p-8">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        {promo.discount_type === 'percentage' ? (
                          <Percent size={28} />
                        ) : (
                          <DollarSign size={28} />
                        )}
                        <span className="text-4xl font-bold">
                          {promo.discount_value}
                        </span>
                        {promo.discount_type === 'percentage' && <span className="text-2xl">%</span>}
                      </div>
                      <Gift size={24} />
                    </div>
                    <p className="text-lg font-semibold">{promo.description}</p>
                  </div>

                  <div className="p-6">
                    <div className="mb-4">
                      <div className="bg-[#5DADE2]/10 text-[#5DADE2] px-4 py-2 rounded-lg inline-block font-bold text-lg mb-4">
                        {promo.code}
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-start space-x-3">
                        <TrendingDown className="text-[#27AE60] flex-shrink-0 mt-1" size={18} />
                        <div>
                          <p className="text-sm font-medium text-gray-700">Discount Type</p>
                          <p className="text-gray-600 capitalize">
                            {promo.discount_type === 'percentage' ? 'Percentage Off' : 'Fixed Amount'}
                          </p>
                        </div>
                      </div>

                      {promo.min_order_amount > 0 && (
                        <div className="flex items-start space-x-3">
                          <Tag className="text-[#5DADE2] flex-shrink-0 mt-1" size={18} />
                          <div>
                            <p className="text-sm font-medium text-gray-700">Minimum Order</p>
                            <p className="text-gray-600">${promo.min_order_amount}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-start space-x-3">
                        <Calendar className="text-orange-500 flex-shrink-0 mt-1" size={18} />
                        <div>
                          <p className="text-sm font-medium text-gray-700">Valid Until</p>
                          <p className="text-gray-600">
                            {new Date(promo.valid_until).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {promo.max_uses && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600">
                          Limited Uses: {promo.uses_count} / {promo.max_uses}
                        </p>
                      </div>
                    )}

                    <button
                      className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                        promo.is_active && new Date(promo.valid_until) > new Date()
                          ? 'bg-[#27AE60] text-white hover:bg-[#229954]'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                      disabled={!promo.is_active || new Date(promo.valid_until) < new Date()}
                    >
                      {promo.is_active && new Date(promo.valid_until) > new Date()
                        ? 'Copy Code'
                        : 'Expired'}
                    </button>
                  </div>

                  {!promo.is_active || new Date(promo.valid_until) < new Date() ? (
                    <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                      Expired
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Loyalty Program</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: '🎯',
                title: 'Earn Points',
                description: 'Earn 1 point for every $1 you spend on orders',
              },
              {
                icon: '🎁',
                title: 'Redeem Rewards',
                description: 'Collect 100 points to get $10 off your next order',
              },
              {
                icon: '⭐',
                title: 'VIP Benefits',
                description: 'Get exclusive deals and early access to new offers',
              },
            ].map((item, index) => (
              <div
                key={index}
                className="text-center p-8 bg-gray-50 rounded-2xl hover:shadow-lg transition-shadow animate-fadeIn"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="text-5xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-[#27AE60]/10 to-[#5DADE2]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Subscribe to Our Newsletter</h2>
          <p className="text-gray-600 text-lg mb-8">Get exclusive deals and updates delivered to your inbox</p>
          <div className="flex gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-6 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60] focus:border-transparent"
            />
            <button className="bg-[#27AE60] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#229954] transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
