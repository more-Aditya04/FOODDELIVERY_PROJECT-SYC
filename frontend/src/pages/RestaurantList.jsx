import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Clock, MapPin } from 'lucide-react';
import { restaurantService } from '../services/api';
import Loading from '../components/Loading';
import toast from 'react-hot-toast';

export default function RestaurantList() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    try {
      const response = await restaurantService.getAll();
      setRestaurants(response.data);
    } catch (error) {
      console.error('Failed to load restaurants:', error);
      toast.error('Failed to load restaurants');
    } finally {
      setLoading(false);
    }
  };

  const filteredRestaurants = restaurants.filter((restaurant) =>
    restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    restaurant.address?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Enhanced Header with Gradient and Strong Shadow */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600" style={{ boxShadow: '0 12px 30px -6px rgba(255, 107, 53, 0.3), 0 5px 15px -3px rgba(255, 107, 53, 0.2)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold text-white mb-6 animate-fade-in-up">Discover Restaurants</h1>
          
          {/* Enhanced Search Bar */}
          <div className="relative max-w-2xl animate-fade-in-up" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-orange-500" />
            <input
              type="text"
              placeholder="Search restaurants by name or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-12 py-4 border-2 border-transparent rounded-2xl focus:ring-4 focus:ring-orange-200 focus:border-white outline-none transition-all duration-300 bg-white text-gray-900 placeholder-gray-400 font-medium"
              style={{ boxShadow: '0 12px 30px -6px rgba(0, 0, 0, 0.2), 0 5px 15px -3px rgba(0, 0, 0, 0.15)' }}
              onFocus={(e) => e.currentTarget.style.boxShadow = '0 20px 40px -8px rgba(255, 107, 53, 0.3), 0 8px 20px -4px rgba(255, 107, 53, 0.2)'}
              onBlur={(e) => e.currentTarget.style.boxShadow = '0 12px 30px -6px rgba(0, 0, 0, 0.2), 0 5px 15px -3px rgba(0, 0, 0, 0.15)'}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Restaurant Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <Loading message="Loading restaurants..." />
        ) : filteredRestaurants.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
            <div className="text-7xl mb-6 animate-bounce">🔍</div>
            <p className="text-gray-500 text-xl font-medium">
              {searchQuery ? 'No restaurants found matching your search.' : 'No restaurants available at the moment.'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="mt-6 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <p className="text-gray-600 text-lg font-medium">
                <span className="text-orange-600 font-bold text-2xl">{filteredRestaurants.length}</span> restaurant{filteredRestaurants.length !== 1 ? 's' : ''} found
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-orange-500 hover:text-orange-600 font-medium flex items-center gap-2 transition-colors"
                >
                  Clear Search ✕
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredRestaurants.map((restaurant, index) => (
                <Link
                  key={restaurant.id}
                  to={`/restaurants/${restaurant.id}`}
                  className="group block animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'both' }}
                >
                  <div className="bg-white rounded-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden border border-gray-100" style={{ boxShadow: '0 12px 30px -6px rgba(0, 0, 0, 0.15), 0 5px 15px -3px rgba(0, 0, 0, 0.1)' }} onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 30px 60px -15px rgba(0, 0, 0, 0.25), 0 12px 24px -6px rgba(0, 0, 0, 0.18)'} onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 12px 30px -6px rgba(0, 0, 0, 0.15), 0 5px 15px -3px rgba(0, 0, 0, 0.1)'}>
                    {/* Restaurant Image with Gradient Overlay */}
                    <div className="relative h-56 bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 flex items-center justify-center overflow-hidden">
                      {restaurant.imageUrl ? (
                        <>
                          <img 
                            src={restaurant.imageUrl} 
                            alt={restaurant.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextElementSibling.style.display = 'flex';
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent group-hover:from-black/40 transition-all duration-300"></div>
                          <span className="absolute text-7xl z-10 hidden group-hover:scale-110 transition-transform duration-300">🍽️</span>
                        </>
                      ) : (
                        <>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                          <span className="text-7xl relative z-10 group-hover:scale-110 transition-transform duration-300">🍽️</span>
                        </>
                      )}
                      
                      {/* Status Badge */}
                      <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg backdrop-blur-sm font-semibold text-sm ${
                        restaurant.active 
                          ? 'bg-green-500/90 text-white' 
                          : 'bg-gray-500/90 text-white'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${restaurant.active ? 'bg-white animate-pulse' : 'bg-gray-300'}`}></span>
                        {restaurant.active ? 'Open Now' : 'Closed'}
                      </div>
                      
                      {/* Rating Badge with Enhanced Shadow */}
                      <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1" style={{ boxShadow: '0 8px 20px -4px rgba(0, 0, 0, 0.25), 0 3px 10px -2px rgba(0, 0, 0, 0.15)' }}>
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                        <span className="font-bold text-gray-900 text-sm">4.5</span>
                      </div>
                    </div>
                    
                    {/* Restaurant Info */}
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-500 transition-colors mb-3 line-clamp-1">
                        {restaurant.name}
                      </h3>
                      <div className="flex items-start text-gray-500 mb-4">
                        <MapPin className="h-4 w-4 mr-2 mt-1 flex-shrink-0 text-orange-500" />
                        <span className="text-sm line-clamp-2">{restaurant.address || 'Address not available'}</span>
                      </div>
                      
                      {/* Footer with Delivery Time */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="bg-orange-50 p-2 rounded-lg">
                            <Clock className="h-4 w-4 text-orange-500" />
                          </div>
                          <span className="font-semibold">25-35 min</span>
                        </div>
                        <div className="text-orange-500 font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                          View Menu
                          <span className="text-lg">→</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
