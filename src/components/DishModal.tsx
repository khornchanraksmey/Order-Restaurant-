import { useState } from 'react';
import { X, Plus, Minus, Star, Clock } from 'lucide-react';
import { Dish, CartItem } from '../types';

interface DishModalProps {
  dish: Dish;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export default function DishModal({ dish, onClose, onAddToCart }: DishModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [customizations, setCustomizations] = useState<Record<string, string | string[]>>({});

  const handleCustomizationChange = (optionName: string, value: string, type: string) => {
    if (type === 'multi-select') {
      const current = (customizations[optionName] as string[]) || [];
      if (current.includes(value)) {
        setCustomizations({
          ...customizations,
          [optionName]: current.filter((v) => v !== value),
        });
      } else {
        setCustomizations({
          ...customizations,
          [optionName]: [...current, value],
        });
      }
    } else {
      setCustomizations({
        ...customizations,
        [optionName]: value,
      });
    }
  };

  const handleAddToCart = () => {
    onAddToCart({
      id: crypto.randomUUID(),
      dish,
      quantity,
      customizations,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
        <div className="relative h-64">
          <img
            src={dish.image_url}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-white text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={24} />
          </button>
          <div className="absolute bottom-4 left-4 bg-white px-3 py-1 rounded-full flex items-center space-x-1 shadow-lg">
            <Star className="text-yellow-500 fill-yellow-500" size={16} />
            <span className="font-semibold">{dish.average_rating.toFixed(1)}</span>
            <span className="text-gray-500 text-sm">({dish.total_reviews} reviews)</span>
          </div>
        </div>

        <div className="p-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">{dish.name}</h2>
          <p className="text-gray-600 mb-4">{dish.description}</p>

          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center text-gray-600">
              <Clock size={20} className="mr-2" />
              <span>{dish.prep_time} minutes</span>
            </div>
            <span className="text-3xl font-bold text-[#27AE60]">${dish.price.toFixed(2)}</span>
          </div>

          {dish.dietary_tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {dish.dietary_tags.map((tag) => (
                <span
                  key={tag}
                  className="text-sm px-3 py-1 bg-[#27AE60]/10 text-[#27AE60] rounded-full font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {dish.customization_options.length > 0 && (
            <div className="border-t pt-6 mb-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-800">Customize Your Order</h3>
              {dish.customization_options.map((option) => (
                <div key={option.name} className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    {option.name}
                  </label>
                  {option.type === 'select' ? (
                    <select
                      onChange={(e) => handleCustomizationChange(option.name, e.target.value, option.type)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60] focus:border-transparent"
                    >
                      <option value="">Select an option</option>
                      {option.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="space-y-2">
                      {option.options.map((opt) => (
                        <label key={opt} className="flex items-center space-x-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={((customizations[option.name] as string[]) || []).includes(opt)}
                            onChange={() => handleCustomizationChange(option.name, opt, option.type)}
                            className="w-5 h-5 text-[#27AE60] border-gray-300 rounded focus:ring-[#27AE60]"
                          />
                          <span className="text-gray-700">{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-6">
              <span className="text-lg font-medium text-gray-700">Quantity</span>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="bg-gray-200 hover:bg-gray-300 p-2 rounded-lg transition-colors"
                >
                  <Minus size={20} />
                </button>
                <span className="text-2xl font-semibold w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="bg-[#27AE60] hover:bg-[#229954] text-white p-2 rounded-lg transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              className="w-full bg-[#27AE60] text-white py-4 rounded-lg text-lg font-semibold hover:bg-[#229954] transition-colors transform hover:scale-[1.02]"
            >
              Add to Cart - ${(dish.price * quantity).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
