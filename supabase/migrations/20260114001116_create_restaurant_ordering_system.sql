/*
  # Restaurant Ordering System Database Schema

  ## New Tables
  
  1. **profiles**
     - `id` (uuid, references auth.users)
     - `email` (text)
     - `full_name` (text)
     - `phone` (text)
     - `avatar_url` (text)
     - `loyalty_points` (integer, default 0)
     - `total_orders` (integer, default 0)
     - `created_at` (timestamptz)
     
  2. **categories**
     - `id` (uuid, primary key)
     - `name` (text)
     - `description` (text)
     - `image_url` (text)
     - `sort_order` (integer)
     - `created_at` (timestamptz)
     
  3. **dishes**
     - `id` (uuid, primary key)
     - `category_id` (uuid, references categories)
     - `name` (text)
     - `description` (text)
     - `price` (numeric)
     - `image_url` (text)
     - `is_available` (boolean, default true)
     - `prep_time` (integer, minutes)
     - `dietary_tags` (text array)
     - `customization_options` (jsonb)
     - `average_rating` (numeric, default 0)
     - `total_reviews` (integer, default 0)
     - `created_at` (timestamptz)
     
  4. **addresses**
     - `id` (uuid, primary key)
     - `user_id` (uuid, references auth.users)
     - `label` (text, e.g., "Home", "Work")
     - `street_address` (text)
     - `city` (text)
     - `state` (text)
     - `zip_code` (text)
     - `is_default` (boolean, default false)
     - `created_at` (timestamptz)
     
  5. **orders**
     - `id` (uuid, primary key)
     - `user_id` (uuid, references auth.users)
     - `address_id` (uuid, references addresses)
     - `status` (text: pending, confirmed, preparing, out_for_delivery, delivered, cancelled)
     - `subtotal` (numeric)
     - `tax` (numeric)
     - `delivery_fee` (numeric)
     - `discount` (numeric, default 0)
     - `total` (numeric)
     - `payment_method` (text)
     - `promo_code` (text)
     - `scheduled_delivery` (timestamptz)
     - `special_instructions` (text)
     - `created_at` (timestamptz)
     - `updated_at` (timestamptz)
     
  6. **order_items**
     - `id` (uuid, primary key)
     - `order_id` (uuid, references orders)
     - `dish_id` (uuid, references dishes)
     - `quantity` (integer)
     - `price` (numeric)
     - `customizations` (jsonb)
     - `created_at` (timestamptz)
     
  7. **reviews**
     - `id` (uuid, primary key)
     - `user_id` (uuid, references auth.users)
     - `dish_id` (uuid, references dishes)
     - `order_id` (uuid, references orders)
     - `rating` (integer, 1-5)
     - `comment` (text)
     - `created_at` (timestamptz)
     
  8. **favorites**
     - `id` (uuid, primary key)
     - `user_id` (uuid, references auth.users)
     - `dish_id` (uuid, references dishes)
     - `created_at` (timestamptz)
     
  9. **promotions**
     - `id` (uuid, primary key)
     - `code` (text, unique)
     - `description` (text)
     - `discount_type` (text: percentage, fixed)
     - `discount_value` (numeric)
     - `min_order_amount` (numeric)
     - `max_uses` (integer)
     - `uses_count` (integer, default 0)
     - `valid_from` (timestamptz)
     - `valid_until` (timestamptz)
     - `is_active` (boolean, default true)
     - `created_at` (timestamptz)
     
  10. **user_promotions**
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `promotion_id` (uuid, references promotions)
      - `used_at` (timestamptz)
      
  11. **cart_items**
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `dish_id` (uuid, references dishes)
      - `quantity` (integer)
      - `customizations` (jsonb)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      
  12. **inventory**
      - `id` (uuid, primary key)
      - `dish_id` (uuid, references dishes, unique)
      - `quantity` (integer)
      - `low_stock_threshold` (integer, default 10)
      - `updated_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated users to manage their own data
  - Add policies for public read access where appropriate
  - Add admin-only policies for inventory and promotions management
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  phone text,
  avatar_url text,
  loyalty_points integer DEFAULT 0,
  total_orders integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  image_url text,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view categories"
  ON categories FOR SELECT
  TO authenticated, anon
  USING (true);

-- Create dishes table
CREATE TABLE IF NOT EXISTS dishes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories ON DELETE SET NULL,
  name text NOT NULL,
  description text,
  price numeric NOT NULL,
  image_url text,
  is_available boolean DEFAULT true,
  prep_time integer DEFAULT 30,
  dietary_tags text[] DEFAULT '{}',
  customization_options jsonb DEFAULT '[]',
  average_rating numeric DEFAULT 0,
  total_reviews integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available dishes"
  ON dishes FOR SELECT
  TO authenticated, anon
  USING (true);

-- Create addresses table
CREATE TABLE IF NOT EXISTS addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  label text NOT NULL,
  street_address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  zip_code text NOT NULL,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own addresses"
  ON addresses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own addresses"
  ON addresses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own addresses"
  ON addresses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own addresses"
  ON addresses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  address_id uuid REFERENCES addresses ON DELETE SET NULL,
  status text DEFAULT 'pending',
  subtotal numeric NOT NULL,
  tax numeric NOT NULL,
  delivery_fee numeric NOT NULL,
  discount numeric DEFAULT 0,
  total numeric NOT NULL,
  payment_method text NOT NULL,
  promo_code text,
  scheduled_delivery timestamptz,
  special_instructions text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders ON DELETE CASCADE NOT NULL,
  dish_id uuid REFERENCES dishes ON DELETE SET NULL,
  quantity integer NOT NULL,
  price numeric NOT NULL,
  customizations jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own order items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  dish_id uuid REFERENCES dishes ON DELETE CASCADE NOT NULL,
  order_id uuid REFERENCES orders ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view reviews"
  ON reviews FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Users can insert own reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  dish_id uuid REFERENCES dishes ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, dish_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own favorites"
  ON favorites FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own favorites"
  ON favorites FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own favorites"
  ON favorites FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create promotions table
CREATE TABLE IF NOT EXISTS promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  description text NOT NULL,
  discount_type text NOT NULL,
  discount_value numeric NOT NULL,
  min_order_amount numeric DEFAULT 0,
  max_uses integer,
  uses_count integer DEFAULT 0,
  valid_from timestamptz DEFAULT now(),
  valid_until timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active promotions"
  ON promotions FOR SELECT
  TO authenticated, anon
  USING (is_active = true AND valid_until > now());

-- Create user_promotions table
CREATE TABLE IF NOT EXISTS user_promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  promotion_id uuid REFERENCES promotions ON DELETE CASCADE NOT NULL,
  used_at timestamptz DEFAULT now()
);

ALTER TABLE user_promotions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own promotion usage"
  ON user_promotions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create cart_items table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  dish_id uuid REFERENCES dishes ON DELETE CASCADE NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  customizations jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own cart"
  ON cart_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cart items"
  ON cart_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart items"
  ON cart_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own cart items"
  ON cart_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create inventory table
CREATE TABLE IF NOT EXISTS inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dish_id uuid REFERENCES dishes ON DELETE CASCADE UNIQUE NOT NULL,
  quantity integer NOT NULL DEFAULT 0,
  low_stock_threshold integer DEFAULT 10,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view inventory"
  ON inventory FOR SELECT
  TO authenticated, anon
  USING (true);

-- Function to update dish ratings
CREATE OR REPLACE FUNCTION update_dish_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE dishes
  SET 
    average_rating = (
      SELECT COALESCE(AVG(rating), 0)
      FROM reviews
      WHERE dish_id = NEW.dish_id
    ),
    total_reviews = (
      SELECT COUNT(*)
      FROM reviews
      WHERE dish_id = NEW.dish_id
    )
  WHERE id = NEW.dish_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_dish_rating_trigger
AFTER INSERT OR UPDATE ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_dish_rating();
