import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOwnerAuth } from '../../context/OwnerAuthContext';
import { ownerRestaurantService, ownerMenuService, ownerOrderService } from '../../services/ownerApi';
import { 
  Store, 
  LogOut, 
  Plus, 
  Trash2,
  UtensilsCrossed,
  X,
  ShoppingBag,
  CheckCircle,
  DollarSign,
  TrendingUp,
  Package,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function OwnerDashboard() {
  const { owner, logout, restaurantIds, addRestaurantId } = useOwnerAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [restaurants, setRestaurants] = useState([]);
  const [menus, setMenus] = useState({});
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    restaurantStats: {}
  });
  
  // Modal states
  const [showRestaurantModal, setShowRestaurantModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  
  // Form states
  const [restaurantForm, setRestaurantForm] = useState({
    name: '',
    address: ''
  });
  
  const [menuForm, setMenuForm] = useState({
    name: '',
    price: '',
    available: true
  });

  useEffect(() => {
    fetchRestaurants();
    fetchOrders();
    
    // Debug logging
    console.log('=== OWNER DASHBOARD DEBUG ===');
    console.log('Owner Restaurant IDs:', restaurantIds);
    console.log('Stored Restaurant IDs:', localStorage.getItem('ownerRestaurantIds'));
  }, []);

  useEffect(() => {
    // Debug logging when orders change
    console.log('=== ORDERS DEBUG ===');
    console.log('Total orders fetched:', orders.length);
    console.log('Orders:', orders);
    console.log('Restaurant IDs to filter by:', restaurantIds);
  }, [orders, restaurantIds]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const response = await ownerRestaurantService.getOwnerRestaurants();
      setRestaurants(response.data);
    } catch (error) {
      toast.error('Failed to fetch restaurants');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMenus = async (restaurantId) => {
    try {
      const response = await ownerMenuService.getByRestaurant(restaurantId);
      setMenus(prev => ({ ...prev, [restaurantId]: response.data }));
    } catch (error) {
      toast.error('Failed to fetch menus');
      console.error(error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await ownerOrderService.getOwnerOrders();
      setOrders(response.data);
      calculateAnalytics(response.data);
    } catch (error) {
      toast.error('Failed to fetch orders');
      console.error(error);
    }
  };

  const calculateAnalytics = (ordersData) => {
    // Calculate total orders and revenue
    const totalOrders = ordersData.length;
    const totalRevenue = ordersData
      .filter(order => order.paymentStatus === 'COMPLETED')
      .reduce((sum, order) => sum + parseFloat(order.totalAmount || 0), 0);

    // Calculate per-restaurant statistics
    const restaurantStats = {};
    
    ordersData.forEach(order => {
      const restaurantId = order.restaurantId;
      
      if (!restaurantStats[restaurantId]) {
        restaurantStats[restaurantId] = {
          totalOrders: 0,
          completedOrders: 0,
          pendingOrders: 0,
          totalRevenue: 0,
          restaurantId: restaurantId
        };
      }
      
      restaurantStats[restaurantId].totalOrders++;
      
      if (order.orderStatus === 'PENDING') {
        restaurantStats[restaurantId].pendingOrders++;
      }
      
      if (order.paymentStatus === 'COMPLETED') {
        restaurantStats[restaurantId].completedOrders++;
        restaurantStats[restaurantId].totalRevenue += parseFloat(order.totalAmount || 0);
      }
    });

    setAnalytics({
      totalOrders,
      totalRevenue,
      restaurantStats
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/owner/login');
  };

  // Restaurant CRUD
  const handleAddRestaurant = async (e) => {
    e.preventDefault();
    try {
      // Generate random image ID for Unsplash
      const randomImageId = Math.floor(Math.random() * 1000);
      const restaurantData = {
        ...restaurantForm,
        imageUrl: `https://source.unsplash.com/800x600/?restaurant,food&sig=${randomImageId}`
      };
      
      const response = await ownerRestaurantService.create(restaurantData);
      const newRestaurantId = response.data.id;
      
      console.log('=== RESTAURANT CREATED ===');
      console.log('New restaurant ID:', newRestaurantId);
      
      // Add restaurant ID to owner's list
      addRestaurantId(newRestaurantId);
      
      toast.success('Restaurant added successfully!');
      setShowRestaurantModal(false);
      setRestaurantForm({ name: '', address: '' });
      
      // Refresh restaurants list
      fetchRestaurants();
      
      // Refresh orders to update analytics
      fetchOrders();
    } catch (error) {
      toast.error('Failed to add restaurant');
      console.error(error);
    }
  };

  const handleDeleteRestaurant = async (id) => {
    if (!window.confirm('Are you sure you want to delete this restaurant?')) return;
    
    try {
      await ownerRestaurantService.delete(id);
      toast.success('Restaurant deleted successfully!');
      fetchRestaurants();
    } catch (error) {
      toast.error('Failed to delete restaurant');
      console.error(error);
    }
  };

  const handleToggleRestaurant = async (id, currentStatus) => {
    try {
      if (currentStatus) {
        await ownerRestaurantService.disable(id);
        toast.success('Restaurant disabled successfully!');
      } else {
        await ownerRestaurantService.enable(id);
        toast.success('Restaurant enabled successfully!');
      }
      fetchRestaurants();
      fetchOrders(); // Refresh analytics
    } catch (error) {
      toast.error(`Failed to ${currentStatus ? 'disable' : 'enable'} restaurant`);
      console.error(error);
    }
  };

  // Menu CRUD
  const handleAddMenu = async (e) => {
    e.preventDefault();
    if (!selectedRestaurant) return;
    
    try {
      await ownerMenuService.addItem(selectedRestaurant.id, menuForm);
      toast.success('Menu item added successfully!');
      setShowMenuModal(false);
      setMenuForm({ name: '', price: '', available: true });
      fetchMenus(selectedRestaurant.id);
    } catch (error) {
      toast.error('Failed to add menu item');
      console.error(error);
    }
  };

  const handleDeleteMenu = async (menuItemId, restaurantId) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    
    try {
      await ownerMenuService.deleteItem(menuItemId);
      toast.success('Menu item deleted successfully!');
      fetchMenus(restaurantId);
    } catch (error) {
      toast.error('Failed to delete menu item');
      console.error(error);
    }
  };

  const handleToggleMenuItem = async (menuItemId, currentStatus, restaurantId) => {
    try {
      if (currentStatus) {
        await ownerMenuService.disableItem(menuItemId);
        toast.success('Menu item disabled successfully!');
      } else {
        await ownerMenuService.enableItem(menuItemId);
        toast.success('Menu item enabled successfully!');
      }
      fetchMenus(restaurantId);
    } catch (error) {
      toast.error(`Failed to ${currentStatus ? 'disable' : 'enable'} menu item`);
      console.error(error);
    }
  };

  // Order Management
  const handleConfirmOrder = async (orderId) => {
    try {
      await ownerOrderService.confirmOrder(orderId);
      toast.success('Order confirmed successfully!');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to confirm order');
      console.error(error);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    
    try {
      await ownerOrderService.cancelOrder(orderId);
      toast.success('Order cancelled successfully!');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to cancel order');
      console.error(error);
    }
  };

  const openMenuModal = (restaurant) => {
    setSelectedRestaurant(restaurant);
    if (!menus[restaurant.id]) {
      fetchMenus(restaurant.id);
    }
    setShowMenuModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
      {/* Enhanced Header with Gradient and Strong Shadow */}
      <header className="bg-gradient-to-r from-purple-600 to-purple-700 border-b border-purple-800/20" style={{ boxShadow: '0 12px 30px -6px rgba(168, 85, 247, 0.3), 0 5px 15px -3px rgba(168, 85, 247, 0.2)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-2xl" style={{ boxShadow: '0 8px 20px -4px rgba(0, 0, 0, 0.2), 0 3px 10px -2px rgba(0, 0, 0, 0.15)' }}>
                <Store className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Restaurant Owner Dashboard</h1>
                <p className="text-purple-100 font-medium">Welcome, {owner?.fullName || 'Owner'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all duration-300 border border-white/30 shadow-lg hover:shadow-xl font-semibold"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs with Enhanced Shadow */}
        <div className="bg-white rounded-2xl mb-8 border border-gray-100" style={{ boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.08)' }}>
          <div className="border-b border-gray-100">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`py-5 px-1 border-b-3 font-semibold text-base transition-all duration-300 ${
                  activeTab === 'dashboard'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Dashboard</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('restaurants')}
                className={`py-5 px-1 border-b-3 font-semibold text-base transition-all duration-300 ${
                  activeTab === 'restaurants'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Store className="h-5 w-5" />
                  <span>My Restaurants</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`py-5 px-1 border-b-3 font-semibold text-base transition-all duration-300 ${
                  activeTab === 'orders'
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="h-5 w-5" />
                  <span>Orders</span>
                  {orders.filter(o => o.orderStatus === 'PENDING').length > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {orders.filter(o => o.orderStatus === 'PENDING').length}
                    </span>
                  )}
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total Orders Card */}
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white animate-fade-in-up" style={{ boxShadow: '0 12px 30px -6px rgba(59, 130, 246, 0.4), 0 5px 15px -3px rgba(59, 130, 246, 0.3)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                    <Package className="h-8 w-8" />
                  </div>
                  <TrendingUp className="h-6 w-6 opacity-80" />
                </div>
                <h3 className="text-3xl font-bold mb-1">{analytics.totalOrders}</h3>
                <p className="text-blue-100 font-medium">Total Orders</p>
              </div>

              {/* Total Revenue Card */}
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white animate-fade-in-up" style={{ animationDelay: '0.1s', animationFillMode: 'both', boxShadow: '0 12px 30px -6px rgba(34, 197, 94, 0.4), 0 5px 15px -3px rgba(34, 197, 94, 0.3)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                    <DollarSign className="h-8 w-8" />
                  </div>
                  <TrendingUp className="h-6 w-6 opacity-80" />
                </div>
                <h3 className="text-3xl font-bold mb-1">${analytics.totalRevenue.toFixed(2)}</h3>
                <p className="text-green-100 font-medium">Total Revenue</p>
              </div>

              {/* My Restaurants Card */}
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white animate-fade-in-up" style={{ animationDelay: '0.2s', animationFillMode: 'both', boxShadow: '0 12px 30px -6px rgba(168, 85, 247, 0.4), 0 5px 15px -3px rgba(168, 85, 247, 0.3)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                    <Store className="h-8 w-8" />
                  </div>
                  <TrendingUp className="h-6 w-6 opacity-80" />
                </div>
                <h3 className="text-3xl font-bold mb-1">{restaurants.length}</h3>
                <p className="text-purple-100 font-medium">My Restaurants</p>
              </div>
            </div>

            {/* Restaurant Performance Table */}
            <div className="bg-white rounded-2xl p-8 border border-gray-100" style={{ boxShadow: '0 12px 30px -6px rgba(0, 0, 0, 0.15), 0 5px 15px -3px rgba(0, 0, 0, 0.1)' }}>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Restaurant Performance</h2>
              
              {restaurants.length === 0 ? (
                <div className="text-center py-12 bg-purple-50 rounded-2xl">
                  <Store className="h-16 w-16 text-purple-300 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">No restaurants yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-gray-200">
                        <th className="text-left py-4 px-4 font-bold text-gray-700">Restaurant</th>
                        <th className="text-center py-4 px-4 font-bold text-gray-700">Total Orders</th>
                        <th className="text-center py-4 px-4 font-bold text-gray-700">Completed</th>
                        <th className="text-center py-4 px-4 font-bold text-gray-700">Pending</th>
                        <th className="text-right py-4 px-4 font-bold text-gray-700">Revenue</th>
                        <th className="text-center py-4 px-4 font-bold text-gray-700">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {restaurants.map((restaurant, index) => {
                        const stats = analytics.restaurantStats[restaurant.id] || {
                          totalOrders: 0,
                          completedOrders: 0,
                          pendingOrders: 0,
                          totalRevenue: 0
                        };
                        
                        return (
                          <tr 
                            key={restaurant.id} 
                            className="border-b border-gray-100 hover:bg-purple-50 transition-colors animate-fade-in-up"
                            style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'both' }}
                          >
                            <td className="py-4 px-4">
                              <div>
                                <p className="font-semibold text-gray-900">{restaurant.name}</p>
                                <p className="text-sm text-gray-500">{restaurant.address}</p>
                              </div>
                            </td>
                            <td className="text-center py-4 px-4">
                              <span className="inline-flex items-center justify-center w-10 h-10 bg-blue-100 text-blue-800 rounded-full font-bold">
                                {stats.totalOrders}
                              </span>
                            </td>
                            <td className="text-center py-4 px-4">
                              <span className="inline-flex items-center justify-center w-10 h-10 bg-green-100 text-green-800 rounded-full font-bold">
                                {stats.completedOrders}
                              </span>
                            </td>
                            <td className="text-center py-4 px-4">
                              <span className="inline-flex items-center justify-center w-10 h-10 bg-yellow-100 text-yellow-800 rounded-full font-bold">
                                {stats.pendingOrders}
                              </span>
                            </td>
                            <td className="text-right py-4 px-4">
                              <span className="text-lg font-bold text-green-600">
                                ${stats.totalRevenue.toFixed(2)}
                              </span>
                            </td>
                            <td className="text-center py-4 px-4">
                              <span className={`px-3 py-1.5 text-xs font-bold rounded-full ${
                                restaurant.active 
                                  ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300' 
                                  : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border border-gray-300'
                              }`}>
                                {restaurant.active ? '● Active' : '○ Inactive'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Restaurants Tab */}
        {activeTab === 'restaurants' && (
          <div className="bg-white rounded-2xl p-8 border border-gray-100" style={{ boxShadow: '0 12px 30px -6px rgba(0, 0, 0, 0.15), 0 5px 15px -3px rgba(0, 0, 0, 0.1)' }}>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">My Restaurants</h2>
              <button
                onClick={() => setShowRestaurantModal(true)}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold"
              >
                <Plus className="h-5 w-5" />
                <span>Add Restaurant</span>
              </button>
            </div>

            {loading ? (
              <div className="text-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 border-t-purple-600 mx-auto"></div>
                <p className="mt-4 text-gray-600 font-medium">Loading restaurants...</p>
              </div>
            ) : restaurants.length === 0 ? (
              <div className="text-center py-20 bg-purple-50 rounded-2xl">
                <Store className="h-20 w-20 text-purple-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg font-medium">No restaurants yet. Add your first restaurant!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {restaurants.map((restaurant, index) => (
                  <div 
                    key={restaurant.id} 
                    className="border-2 border-gray-100 rounded-2xl p-6 transition-all duration-300 transform hover:-translate-y-1 bg-gradient-to-br from-white to-purple-50/30 animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'both', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.08)' }}
                    onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 20px 40px -10px rgba(168, 85, 247, 0.25), 0 8px 20px -5px rgba(168, 85, 247, 0.15)'}
                    onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.08)'}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-gray-900 mb-2">{restaurant.name}</h3>
                        <p className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-purple-500 mt-0.5">📍</span>
                          {restaurant.address}
                        </p>
                      </div>
                      <span className={`px-3 py-1.5 text-xs font-bold rounded-full shadow-sm ${
                        restaurant.active 
                          ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300' 
                          : 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border border-red-300'
                      }`}>
                        {restaurant.active ? '● Active' : '○ Inactive'}
                      </span>
                    </div>
                    <div className="flex space-x-2 mt-6">
                      <button
                        onClick={() => openMenuModal(restaurant)}
                        className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 rounded-xl hover:from-blue-100 hover:to-blue-200 transition-all duration-300 font-semibold shadow-sm hover:shadow-md"
                      >
                        <UtensilsCrossed className="h-4 w-4" />
                        <span className="text-sm">Menus</span>
                      </button>
                      <button
                        onClick={() => handleToggleRestaurant(restaurant.id, restaurant.active)}
                        className={`px-4 py-3 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md font-semibold ${
                          restaurant.active
                            ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 text-yellow-700 hover:from-yellow-100 hover:to-yellow-200'
                            : 'bg-gradient-to-r from-green-50 to-green-100 text-green-700 hover:from-green-100 hover:to-green-200'
                        }`}
                        title={restaurant.active ? 'Disable Restaurant' : 'Enable Restaurant'}
                      >
                        {restaurant.active ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => handleDeleteRestaurant(restaurant.id)}
                        className="px-4 py-3 bg-gradient-to-r from-red-50 to-red-100 text-red-700 rounded-xl hover:from-red-100 hover:to-red-200 transition-all duration-300 shadow-sm hover:shadow-md"
                        title="Delete Restaurant"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="bg-white rounded-2xl p-8 border border-gray-100" style={{ boxShadow: '0 12px 30px -6px rgba(0, 0, 0, 0.15), 0 5px 15px -3px rgba(0, 0, 0, 0.1)' }}>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Manage Orders</h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full font-semibold">
                    {orders.filter(o => o.orderStatus === 'PENDING').length} Pending
                  </span>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full font-semibold">
                    {orders.filter(o => o.orderStatus === 'CONFIRMED').length} Confirmed
                  </span>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 border-t-purple-600 mx-auto"></div>
                <p className="mt-4 text-gray-600 font-medium">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-20 bg-purple-50 rounded-2xl">
                <ShoppingBag className="h-20 w-20 text-purple-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg font-medium">No orders yet!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order, index) => (
                  <div 
                    key={order.id} 
                    className="border-2 border-gray-100 rounded-2xl p-6 transition-all duration-300 bg-white animate-fade-in-up hover:shadow-lg"
                    style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'both' }}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-xl text-gray-900">Order #{order.id}</h3>
                          <span className={`px-3 py-1.5 text-xs font-bold rounded-full ${
                            order.orderStatus === 'PENDING' 
                              ? 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border border-yellow-300' 
                              : order.orderStatus === 'CONFIRMED'
                              ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300'
                              : order.orderStatus === 'CANCELLED'
                              ? 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border border-red-300'
                              : 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 border border-blue-300'
                          }`}>
                            {order.orderStatus}
                          </span>
                          <span className={`px-3 py-1.5 text-xs font-bold rounded-full ${
                            order.paymentStatus === 'PENDING' 
                              ? 'bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800 border border-orange-300' 
                              : order.paymentStatus === 'COMPLETED'
                              ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300'
                              : 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border border-red-300'
                          }`}>
                            Payment: {order.paymentStatus}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mt-3">
                          <div>
                            <span className="font-semibold">Customer ID:</span> {order.customerId}
                          </div>
                          <div>
                            <span className="font-semibold">Restaurant ID:</span> {order.restaurantId}
                          </div>
                          <div className="col-span-2">
                            <span className="font-semibold">Delivery Address:</span> {order.deliveryAddress}
                          </div>
                          {order.specialInstructions && (
                            <div className="col-span-2">
                              <span className="font-semibold">Special Instructions:</span> {order.specialInstructions}
                            </div>
                          )}
                          <div>
                            <span className="font-semibold">Created:</span> {new Date(order.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-purple-600">${order.totalAmount}</div>
                        <div className="text-sm text-gray-500">{order.items?.length || 0} items</div>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <h4 className="font-semibold text-sm text-gray-700 mb-2">Order Items:</h4>
                      <div className="space-y-2">
                        {order.items?.map((item) => (
                          <div key={item.id} className="flex justify-between text-sm bg-gray-50 p-2 rounded-lg">
                            <span>{item.menuItemName} x {item.quantity}</span>
                            <span className="font-semibold">${item.subtotal}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 mt-6">
                      {order.orderStatus === 'PENDING' && (
                        <button
                          onClick={() => handleConfirmOrder(order.id)}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 font-semibold shadow-md hover:shadow-lg"
                        >
                          <CheckCircle className="h-5 w-5" />
                          Confirm Order
                        </button>
                      )}
                      {(order.orderStatus === 'PENDING' || order.orderStatus === 'CONFIRMED') && (
                        <button
                          onClick={() => handleCancelOrder(order.id)}
                          className="px-4 py-3 bg-gradient-to-r from-red-50 to-red-100 text-red-700 rounded-xl hover:from-red-100 hover:to-red-200 transition-all duration-300 shadow-sm hover:shadow-md font-semibold"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Restaurant Modal */}
      {showRestaurantModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-8 animate-fade-in-up border border-gray-100" style={{ boxShadow: '0 30px 60px -15px rgba(0, 0, 0, 0.3), 0 12px 24px -6px rgba(0, 0, 0, 0.2)' }}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Add New Restaurant</h3>
              <button 
                onClick={() => setShowRestaurantModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleAddRestaurant} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Restaurant Name
                </label>
                <input
                  type="text"
                  required
                  value={restaurantForm.name}
                  onChange={(e) => setRestaurantForm({ ...restaurantForm, name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all duration-300 bg-white hover:border-gray-300"
                  placeholder="Enter restaurant name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Address
                </label>
                <input
                  type="text"
                  required
                  value={restaurantForm.address}
                  onChange={(e) => setRestaurantForm({ ...restaurantForm, address: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all duration-300 bg-white hover:border-gray-300"
                  placeholder="Enter address"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRestaurantModal(false)}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
                >
                  Add Restaurant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Menu Management Modal */}
      {showMenuModal && selectedRestaurant && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-8 max-h-[90vh] overflow-y-auto animate-fade-in-up border border-gray-100" style={{ boxShadow: '0 30px 60px -15px rgba(0, 0, 0, 0.3), 0 12px 24px -6px rgba(0, 0, 0, 0.2)' }}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Manage Menu - {selectedRestaurant.name}</h3>
              <button 
                onClick={() => setShowMenuModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Add Menu Form */}
            <form onSubmit={handleAddMenu} className="mb-8 p-6 bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border-2 border-purple-100">
              <h4 className="font-bold text-lg mb-4 text-gray-900">Add New Menu Item</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Item Name
                  </label>
                  <input
                    type="text"
                    required
                    value={menuForm.name}
                    onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all duration-300 bg-white hover:border-gray-300"
                    placeholder="e.g., Margherita Pizza"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500 outline-none transition-all duration-300 bg-white hover:border-gray-300"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center bg-white p-4 rounded-xl border-2 border-gray-200">
                <input
                  type="checkbox"
                  id="available"
                  checked={menuForm.available}
                  onChange={(e) => setMenuForm({ ...menuForm, available: e.target.checked })}
                  className="h-5 w-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
                />
                <label htmlFor="available" className="ml-3 text-sm font-semibold text-gray-700">
                  Available for order
                </label>
              </div>
              <button
                type="submit"
                className="mt-6 w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
              >
                Add Menu Item
              </button>
            </form>

            {/* Menu Items List */}
            <div>
              <h4 className="font-bold text-lg mb-4 text-gray-900">Current Menu Items</h4>
              {menus[selectedRestaurant.id]?.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl">
                  <UtensilsCrossed className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">No menu items yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {menus[selectedRestaurant.id]?.map((item, index) => (
                    <div 
                      key={item.id} 
                      className="flex justify-between items-center p-5 border-2 border-gray-100 rounded-xl hover:shadow-md transition-all duration-300 bg-white animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.03}s`, animationFillMode: 'both' }}
                    >
                      <div className="flex-1">
                        <h5 className="font-bold text-gray-900 text-lg">{item.name}</h5>
                        <p className="text-purple-600 font-bold text-lg mt-1">${parseFloat(item.price).toFixed(2)}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1.5 text-xs font-bold rounded-full shadow-sm ${
                          item.available 
                            ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300' 
                            : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border border-gray-300'
                        }`}>
                          {item.available ? '● Available' : '○ Unavailable'}
                        </span>
                        <button
                          onClick={() => handleToggleMenuItem(item.id, item.available, selectedRestaurant.id)}
                          className={`p-3 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md ${
                            item.available
                              ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 text-yellow-700 hover:from-yellow-100 hover:to-yellow-200'
                              : 'bg-gradient-to-r from-green-50 to-green-100 text-green-700 hover:from-green-100 hover:to-green-200'
                          }`}
                          title={item.available ? 'Disable Menu Item' : 'Enable Menu Item'}
                        >
                          {item.available ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                        </button>
                        <button
                          onClick={() => handleDeleteMenu(item.id, selectedRestaurant.id)}
                          className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md"
                          title="Delete Menu Item"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
