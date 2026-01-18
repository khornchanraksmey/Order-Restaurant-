import { ShoppingCart, User, LogOut, Home, UtensilsCrossed, Package, UserCircle, Shield, Menu, X, Info, Mail, Zap, Truck, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: any) => void;
  cartCount: number;
  onAuthClick: () => void;
}

export default function Navbar({ currentPage, onNavigate, cartCount, onAuthClick }: NavbarProps) {
  const { user, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-[#27AE60] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <button
              onClick={() => handleNavClick('home')}
              className="text-2xl font-bold hover:scale-105 transition-transform"
            >
              <UtensilsCrossed className="inline-block mr-2 mb-1" size={28} />
              FoodHub
            </button>

            <div className="hidden lg:flex space-x-1">
              <NavButton
                icon={<Home size={18} />}
                label="Home"
                active={currentPage === 'home'}
                onClick={() => handleNavClick('home')}
              />
              <NavButton
                icon={<UtensilsCrossed size={18} />}
                label="Menu"
                active={currentPage === 'menu'}
                onClick={() => handleNavClick('menu')}
              />
              <NavButton
                icon={<Zap size={18} />}
                label="Offers"
                active={currentPage === 'offers'}
                onClick={() => handleNavClick('offers')}
              />
              <NavButton
                icon={<Info size={18} />}
                label="About"
                active={currentPage === 'about'}
                onClick={() => handleNavClick('about')}
              />
              <NavButton
                icon={<Truck size={18} />}
                label="Delivery"
                active={currentPage === 'delivery'}
                onClick={() => handleNavClick('delivery')}
              />
              <NavButton
                icon={<Mail size={18} />}
                label="Contact"
                active={currentPage === 'contact'}
                onClick={() => handleNavClick('contact')}
              />
              <NavButton
                icon={<BookOpen size={18} />}
                label="Blog"
                active={currentPage === 'blog'}
                onClick={() => handleNavClick('blog')}
              />
              {user && (
                <>
                  <NavButton
                    icon={<Package size={18} />}
                    label="Orders"
                    active={currentPage === 'orders'}
                    onClick={() => handleNavClick('orders')}
                  />
                  <NavButton
                    icon={<UserCircle size={18} />}
                    label="Profile"
                    active={currentPage === 'profile'}
                    onClick={() => handleNavClick('profile')}
                  />
                  <NavButton
                    icon={<Shield size={18} />}
                    label="Admin"
                    active={currentPage === 'admin'}
                    onClick={() => handleNavClick('admin')}
                  />
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => handleNavClick('cart')}
              className="relative p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ShoppingCart size={24} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#5DADE2] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="hidden sm:flex items-center space-x-3">
                <span className="text-sm">
                  {user.email}
                </span>
                <button
                  onClick={signOut}
                  className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onAuthClick}
                className="hidden sm:flex items-center space-x-2 bg-white text-[#27AE60] hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors font-semibold"
              >
                <User size={18} />
                <span>Login</span>
              </button>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden pb-4 space-y-2 animate-slideDown">
            <MobileNavButton label="Home" icon={<Home size={18} />} onClick={() => handleNavClick('home')} />
            <MobileNavButton label="Menu" icon={<UtensilsCrossed size={18} />} onClick={() => handleNavClick('menu')} />
            <MobileNavButton label="Offers" icon={<Zap size={18} />} onClick={() => handleNavClick('offers')} />
            <MobileNavButton label="About" icon={<Info size={18} />} onClick={() => handleNavClick('about')} />
            <MobileNavButton label="Delivery" icon={<Truck size={18} />} onClick={() => handleNavClick('delivery')} />
            <MobileNavButton label="Contact" icon={<Mail size={18} />} onClick={() => handleNavClick('contact')} />
            <MobileNavButton label="Blog" icon={<BookOpen size={18} />} onClick={() => handleNavClick('blog')} />
            {user && (
              <>
                <MobileNavButton label="Orders" icon={<Package size={18} />} onClick={() => handleNavClick('orders')} />
                <MobileNavButton label="Profile" icon={<UserCircle size={18} />} onClick={() => handleNavClick('profile')} />
              </>
            )}
            {!user && (
              <button
                onClick={() => {
                  onAuthClick();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center space-x-2 bg-white text-[#27AE60] hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors font-semibold"
              >
                <User size={18} />
                <span>Login</span>
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

function NavButton({ icon, label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all whitespace-nowrap ${
        active
          ? 'bg-white text-[#27AE60] font-semibold'
          : 'hover:bg-white/10'
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
    </button>
  );
}

function MobileNavButton({ icon, label, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center space-x-2 px-4 py-2 hover:bg-white/10 rounded-lg transition-colors text-left"
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
