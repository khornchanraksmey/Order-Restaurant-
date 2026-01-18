import { useState, useEffect } from 'react';
import { Search, Star, Clock, Heart, SlidersHorizontal } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Dish, Category, CartItem } from '../types';
import DishModal from '../components/DishModal';

interface MenuPageProps {
  onAddToCart: (item: CartItem) => void;
}

export default function MenuPage({ onAddToCart }: MenuPageProps) {
  const { user } = useAuth();
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [filteredDishes, setFilteredDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);
  const [dietaryFilter, setDietaryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('popular');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    loadData();
    if (user) loadFavorites();
  }, [user]);

  useEffect(() => {
    filterDishes();
  }, [dishes, searchQuery, selectedCategory, priceRange, dietaryFilter, sortBy]);

  const loadData = async () => {
    const [dishesRes, categoriesRes] = await Promise.all([
      supabase.from('dishes').select('*').eq('is_available', true),
      supabase.from('categories').select('*').order('sort_order'),
    ]);

    if (dishesRes.data) setDishes(dishesRes.data);
    if (categoriesRes.data) setCategories(categoriesRes.data);
  };

  const loadFavorites = async () => {
    const { data } = await supabase
      .from('favorites')
      .select('dish_id')
      .eq('user_id', user?.id);

    if (data) setFavorites(data.map((f) => f.dish_id));
  };

  const toggleFavorite = async (dishId: string) => {
    if (!user) return;

    if (favorites.includes(dishId)) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('dish_id', dishId);
      setFavorites(favorites.filter((id) => id !== dishId));
    } else {
      await supabase
        .from('favorites')
        .insert({ user_id: user.id, dish_id: dishId });
      setFavorites([...favorites, dishId]);
    }
  };

  const filterDishes = () => {
    let result = [...dishes];

    if (searchQuery) {
      result = result.filter(
        (dish) =>
          dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          dish.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      result = result.filter((dish) => dish.category_id === selectedCategory);
    }

    result = result.filter(
      (dish) => dish.price >= priceRange[0] && dish.price <= priceRange[1]
    );

    if (dietaryFilter !== 'all') {
      result = result.filter((dish) =>
        dish.dietary_tags.includes(dietaryFilter)
      );
    }

    switch (sortBy) {
      case 'popular':
        result.sort((a, b) => b.average_rating - a.average_rating);
        break;
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'prep-time':
        result.sort((a, b) => a.prep_time - b.prep_time);
        break;
    }

    setFilteredDishes(result);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Our Menu</h1>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search dishes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60] focus:border-transparent"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <SlidersHorizontal size={20} />
              <span>Filters</span>
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 p-6 bg-white rounded-lg shadow-lg animate-slideDown">
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dietary Preference
                  </label>
                  <select
                    value={dietaryFilter}
                    onChange={(e) => setDietaryFilter(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                  >
                    <option value="all">All</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="gluten-free">Gluten Free</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="prep-time">Fastest Prep Time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range: ${priceRange[0]} - ${priceRange[1]}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-6 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
              selectedCategory === 'all'
                ? 'bg-[#27AE60] text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-6 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
                selectedCategory === category.id
                  ? 'bg-[#27AE60] text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="mb-4 text-gray-600">
          Showing {filteredDishes.length} {filteredDishes.length === 1 ? 'dish' : 'dishes'}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map((dish, index) => (
            <div
              key={dish.id}
              className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 animate-fadeIn"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="relative h-48 overflow-hidden group cursor-pointer" onClick={() => setSelectedDish(dish)}>
                <img
                  src={dish.image_url}
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full flex items-center space-x-1 shadow-lg">
                  <Star className="text-yellow-500 fill-yellow-500" size={16} />
                  <span className="font-semibold">{dish.average_rating.toFixed(1)}</span>
                  <span className="text-gray-500 text-sm">({dish.total_reviews})</span>
                </div>
                {user && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(dish.id);
                    }}
                    className="absolute top-3 left-3 bg-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform"
                  >
                    <Heart
                      size={20}
                      className={favorites.includes(dish.id) ? 'text-red-500 fill-red-500' : 'text-gray-400'}
                    />
                  </button>
                )}
              </div>

              <div className="p-5">
                <h3 className="text-xl font-semibold mb-2 text-gray-800">{dish.name}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{dish.description}</p>

                {dish.dietary_tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {dish.dietary_tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-1 bg-[#27AE60]/10 text-[#27AE60] rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-gray-500 text-sm">
                    <Clock size={16} className="mr-1" />
                    <span>{dish.prep_time} min</span>
                  </div>
                  <span className="text-2xl font-bold text-[#27AE60]">${dish.price.toFixed(2)}</span>
                </div>

                <button
                  onClick={() => setSelectedDish(dish)}
                  className="w-full bg-[#27AE60] text-white py-2 rounded-lg font-semibold hover:bg-[#229954] transition-colors"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredDishes.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">No dishes found matching your criteria</p>
          </div>
        )}
      </div>

      {selectedDish && (
        <DishModal
          dish={selectedDish}
          onClose={() => setSelectedDish(null)}
          onAddToCart={onAddToCart}
        />
      )}
    </div>
  );
}
