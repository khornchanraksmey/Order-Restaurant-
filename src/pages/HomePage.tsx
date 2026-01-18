import { useState, useEffect } from 'react';
import { Clock, Star, Tag, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Category, Dish, Promotion } from '../types';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredDishes, setFeaturedDishes] = useState<Dish[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [categoriesRes, dishesRes, promotionsRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase
        .from('dishes')
        .select('*')
        .eq('is_available', true)
        .gte('average_rating', 4)
        .limit(6),
      supabase
        .from('promotions')
        .select('*')
        .eq('is_active', true)
        .gt('valid_until', new Date().toISOString())
        .limit(3),
    ]);

    if (categoriesRes.data) setCategories(categoriesRes.data);
    if (dishesRes.data) setFeaturedDishes(dishesRes.data);
    if (promotionsRes.data) setPromotions(promotionsRes.data);
  };

  return (
    <div className="min-h-screen">
      <section className="relative h-[500px] bg-gradient-to-br from-[#27AE60] to-[#229954] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <img
            src="https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg"
            alt="Food background"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
          <div className="max-w-2xl animate-fadeIn">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-slideUp">
              Delicious Food,
              <br />
              Delivered Fast
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white/90 animate-slideUp" style={{ animationDelay: '0.1s' }}>
              Order from your favorite restaurants and get fresh, hot food delivered right to your door.
            </p>
            <button
              onClick={() => onNavigate('menu')}
              className="bg-white text-[#27AE60] px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg animate-slideUp"
              style={{ animationDelay: '0.2s' }}
            >
              Order Now
            </button>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-gray-50 to-transparent"></div>
      </section>

      {promotions.length > 0 && (
        <section className="py-12 bg-[#5DADE2]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center mb-8">
              <Tag className="text-[#5DADE2] mr-2" size={28} />
              <h2 className="text-3xl font-bold text-gray-800">Active Promotions</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {promotions.map((promo, index) => (
                <div
                  key={promo.id}
                  className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 animate-fadeIn"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="bg-[#5DADE2] text-white px-4 py-2 rounded-lg inline-block mb-4 font-bold">
                    {promo.code}
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-800">{promo.description}</h3>
                  <p className="text-gray-600">
                    {promo.discount_type === 'percentage'
                      ? `${promo.discount_value}% off`
                      : `$${promo.discount_value} off`}
                    {promo.min_order_amount > 0 && ` on orders over $${promo.min_order_amount}`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Browse by Category
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category, index) => (
              <button
                key={category.id}
                onClick={() => onNavigate('menu')}
                className="group animate-fadeIn"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="aspect-square rounded-2xl overflow-hidden mb-3 shadow-lg group-hover:shadow-xl transition-all transform group-hover:scale-105">
                  <img
                    src={category.image_url}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <h3 className="font-semibold text-gray-800 group-hover:text-[#27AE60] transition-colors">
                  {category.name}
                </h3>
              </button>
            ))}
          </div>
        </div>
      </section>

      {featuredDishes.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center mb-12">
              <TrendingUp className="text-[#27AE60] mr-2" size={28} />
              <h2 className="text-3xl font-bold text-gray-800">Featured Dishes</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredDishes.map((dish, index) => (
                <div
                  key={dish.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-2 animate-fadeIn"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={dish.image_url}
                      alt={dish.name}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full flex items-center space-x-1 shadow-lg">
                      <Star className="text-yellow-500 fill-yellow-500" size={16} />
                      <span className="font-semibold">{dish.average_rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-semibold mb-2 text-gray-800">{dish.name}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{dish.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-gray-500 text-sm">
                        <Clock size={16} className="mr-1" />
                        <span>{dish.prep_time} min</span>
                      </div>
                      <span className="text-2xl font-bold text-[#27AE60]">${dish.price.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-10">
              <button
                onClick={() => onNavigate('menu')}
                className="bg-[#27AE60] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#229954] transition-colors transform hover:scale-105"
              >
                View Full Menu
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
