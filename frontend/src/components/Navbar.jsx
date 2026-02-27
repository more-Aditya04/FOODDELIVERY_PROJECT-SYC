import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu, X, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const cartCount = getCartCount();

  return (
    <nav className="bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100" style={{ boxShadow: '0 8px 24px -6px rgba(0, 0, 0, 0.12), 0 4px 12px -3px rgba(0, 0, 0, 0.08)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-2 rounded-xl group-hover:scale-105 transition-all duration-300" style={{ boxShadow: '0 8px 20px -4px rgba(255, 107, 53, 0.4), 0 3px 10px -2px rgba(255, 107, 53, 0.3)' }}>
              <UtensilsCrossed className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-orange-500 to-orange-600 text-transparent bg-clip-text">FoodDelivery</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-orange-500 transition-all duration-300 font-medium relative group">
              Home
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 group-hover:w-full transition-all duration-300"></span>
            </Link>
            <Link to="/restaurants" className="text-gray-700 hover:text-orange-500 transition-all duration-300 font-medium relative group">
              Restaurants
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 group-hover:w-full transition-all duration-300"></span>
            </Link>
            {isAuthenticated() && (
              <Link to="/orders" className="text-gray-700 hover:text-orange-500 transition-all duration-300 font-medium relative group">
                My Orders
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 group-hover:w-full transition-all duration-300"></span>
              </Link>
            )}
          </div>

          {/* Right side buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {/* {isAuthenticated() && <NotificationBell />} */}
            
            <Link to="/cart" className="relative p-2 text-gray-700 hover:text-orange-500 transition-all duration-300 hover:bg-orange-50 rounded-xl">
              <ShoppingCart className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse" style={{ boxShadow: '0 6px 16px -3px rgba(255, 107, 53, 0.5), 0 2px 8px -1px rgba(255, 107, 53, 0.4)' }}>
                  {cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated() ? (
              <div className="flex items-center space-x-4">
                <Link to="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-orange-500 transition-all duration-300 px-3 py-2 rounded-xl hover:bg-orange-50 font-medium">
                  <User className="h-5 w-5" />
                  <span>{user?.fullName?.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-gray-700 hover:text-red-500 transition-all duration-300 p-2 rounded-xl hover:bg-red-50"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-gray-700 hover:text-orange-500 transition-all duration-300 font-medium px-4 py-2 rounded-xl hover:bg-orange-50">
                  Login
                </Link>
                <Link to="/signup" className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-2 px-6 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5" style={{ boxShadow: '0 8px 20px -4px rgba(255, 107, 53, 0.4), 0 3px 10px -2px rgba(255, 107, 53, 0.3)' }} onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 16px 32px -6px rgba(255, 107, 53, 0.5), 0 6px 16px -3px rgba(255, 107, 53, 0.4)'} onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 8px 20px -4px rgba(255, 107, 53, 0.4), 0 3px 10px -2px rgba(255, 107, 53, 0.3)'}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
            <Link to="/cart" className="relative p-2 text-gray-700 hover:text-orange-500 transition-colors">
              <ShoppingCart className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse" style={{ boxShadow: '0 6px 16px -3px rgba(255, 107, 53, 0.5), 0 2px 8px -1px rgba(255, 107, 53, 0.4)' }}>
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700 hover:text-orange-500 transition-colors p-2 hover:bg-orange-50 rounded-lg"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 animate-fade-in bg-white/95 backdrop-blur-md">
            <div className="flex flex-col space-y-2">
              <Link
                to="/"
                className="text-gray-700 hover:text-orange-500 hover:bg-orange-50 px-4 py-3 rounded-xl transition-all duration-300 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/restaurants"
                className="text-gray-700 hover:text-orange-500 hover:bg-orange-50 px-4 py-3 rounded-xl transition-all duration-300 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Restaurants
              </Link>
              {isAuthenticated() && (
                <Link
                  to="/orders"
                  className="text-gray-700 hover:text-orange-500 hover:bg-orange-50 px-4 py-3 rounded-xl transition-all duration-300 font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Orders
                </Link>
              )}
              {isAuthenticated() ? (
                <>
                  <Link
                    to="/profile"
                    className="text-gray-700 hover:text-orange-500 hover:bg-orange-50 px-4 py-3 rounded-xl transition-all duration-300 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="text-left text-red-500 hover:bg-red-50 px-4 py-3 rounded-xl transition-all duration-300 font-medium"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-gray-700 hover:text-orange-500 hover:bg-orange-50 px-4 py-3 rounded-xl transition-all duration-300 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-3 rounded-xl font-semibold text-center"
                    onClick={() => setIsMenuOpen(false)}
                    style={{ boxShadow: '0 8px 20px -4px rgba(255, 107, 53, 0.4), 0 3px 10px -2px rgba(255, 107, 53, 0.3)' }}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
