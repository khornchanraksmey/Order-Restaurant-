import { useState } from 'react';
import { X, Star } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Order } from '../types';

interface ReviewModalProps {
  order: Order;
  onClose: () => void;
  onReviewSubmit: () => void;
}

export default function ReviewModal({ order, onClose, onReviewSubmit }: ReviewModalProps) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Record<string, { rating: number; comment: string }>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleRatingChange = (dishId: string, rating: number) => {
    setReviews({
      ...reviews,
      [dishId]: {
        rating,
        comment: reviews[dishId]?.comment || '',
      },
    });
  };

  const handleCommentChange = (dishId: string, comment: string) => {
    setReviews({
      ...reviews,
      [dishId]: {
        rating: reviews[dishId]?.rating || 0,
        comment,
      },
    });
  };

  const handleSubmit = async () => {
    if (!user) return;

    setSubmitting(true);

    const reviewsToInsert = Object.entries(reviews)
      .filter(([_, review]) => review.rating > 0)
      .map(([dishId, review]) => ({
        user_id: user.id,
        dish_id: dishId,
        order_id: order.id,
        rating: review.rating,
        comment: review.comment || null,
      }));

    if (reviewsToInsert.length > 0) {
      await supabase.from('reviews').insert(reviewsToInsert);
    }

    setSubmitting(false);
    onReviewSubmit();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
        <div className="p-6 border-b sticky top-0 bg-white z-10">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Rate Your Order</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          <p className="text-gray-600 text-sm mt-1">
            Help others by sharing your experience
          </p>
        </div>

        <div className="p-6 space-y-6">
          {order.items?.map((item) => (
            <div key={item.id} className="border rounded-xl p-4">
              <div className="flex items-start space-x-4 mb-4">
                <img
                  src={item.dish?.image_url}
                  alt={item.dish?.name}
                  className="w-20 h-20 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800 mb-1">{item.dish?.name}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{item.dish?.description}</p>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Rating
                </label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => handleRatingChange(item.dish_id, rating)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        size={32}
                        className={
                          rating <= (reviews[item.dish_id]?.rating || 0)
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-300'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Review (Optional)
                </label>
                <textarea
                  value={reviews[item.dish_id]?.comment || ''}
                  onChange={(e) => handleCommentChange(item.dish_id, e.target.value)}
                  placeholder="Share your thoughts about this dish..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60] focus:border-transparent"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 border-t bg-gray-50">
          <button
            onClick={handleSubmit}
            disabled={submitting || Object.keys(reviews).length === 0}
            className="w-full bg-[#27AE60] text-white py-3 rounded-lg font-semibold hover:bg-[#229954] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Submitting...' : 'Submit Reviews'}
          </button>
        </div>
      </div>
    </div>
  );
}
