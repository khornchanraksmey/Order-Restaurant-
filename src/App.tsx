import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import OffersPage from './pages/OffersPage';
import DeliveryPage from './pages/DeliveryPage';
import BlogPage from './pages/BlogPage';
import AuthModal from './components/AuthModal';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { CartItem } from './types';

type Page = 'home' | 'menu' | 'cart' | 'checkout' | 'orders' | 'profile' | 'admin' | 'about' | 'contact' | 'offers' | 'delivery' | 'blog';

function AppContent() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (item: CartItem) => {
    const existingItem = cart.find(
      (cartItem) =>
        cartItem.dish.id === item.dish.id &&
        JSON.stringify(cartItem.customizations) === JSON.stringify(item.customizations)
    );

    if (existingItem) {
      setCart(
        cart.map((cartItem) =>
          cartItem.id === existingItem.id
            ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
            : cartItem
        )
      );
    } else {
      setCart([...cart, { ...item, id: crypto.randomUUID() }]);
    }
  };

  const updateCartItem = (id: string, quantity: number) => {
    if (quantity === 0) {
      setCart(cart.filter((item) => item.id !== id));
    } else {
      setCart(cart.map((item) => (item.id === id ? { ...item, quantity } : item)));
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'menu':
        return <MenuPage onAddToCart={addToCart} />;
      case 'cart':
        return (
          <CartPage
            cart={cart}
            onUpdateItem={updateCartItem}
            onRemoveItem={removeFromCart}
            onNavigate={setCurrentPage}
          />
        );
      case 'checkout':
        return <CheckoutPage cart={cart} onOrderComplete={clearCart} onNavigate={setCurrentPage} />;
      case 'orders':
        return user ? <OrdersPage /> : <div className="text-center p-8">Please log in to view orders</div>;
      case 'profile':
        return user ? <ProfilePage /> : <div className="text-center p-8">Please log in to view profile</div>;
      case 'admin':
        return user ? <AdminPage /> : <div className="text-center p-8">Please log in as admin</div>;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'offers':
        return <OffersPage />;
      case 'delivery':
        return <DeliveryPage />;
      case 'blog':
        return <BlogPage />;
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onAuthClick={() => setShowAuthModal(true)}
      />
      <main className="flex-grow">
        {renderPage()}
      </main>
      <Footer />
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
