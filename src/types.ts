export interface Category {
  id: string;
  name: string;
  description: string;
  image_url: string;
  sort_order: number;
}

export interface Dish {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  prep_time: number;
  dietary_tags: string[];
  customization_options: CustomizationOption[];
  average_rating: number;
  total_reviews: number;
}

export interface CustomizationOption {
  name: string;
  type: 'select' | 'multi-select';
  options: string[];
}

export interface CartItem {
  id: string;
  dish: Dish;
  quantity: number;
  customizations: Record<string, string | string[]>;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  street_address: string;
  city: string;
  state: string;
  zip_code: string;
  is_default: boolean;
}

export interface Order {
  id: string;
  user_id: string;
  address_id: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  subtotal: number;
  tax: number;
  delivery_fee: number;
  discount: number;
  total: number;
  payment_method: string;
  promo_code?: string;
  scheduled_delivery?: string;
  special_instructions?: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  address?: Address;
}

export interface OrderItem {
  id: string;
  order_id: string;
  dish_id: string;
  quantity: number;
  price: number;
  customizations: Record<string, string | string[]>;
  dish?: Dish;
}

export interface Review {
  id: string;
  user_id: string;
  dish_id: string;
  order_id: string;
  rating: number;
  comment: string;
  created_at: string;
  profiles?: {
    full_name: string;
  };
}

export interface Promotion {
  id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_uses?: number;
  uses_count: number;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
}
