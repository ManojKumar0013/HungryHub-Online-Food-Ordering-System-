import React, { useState, useEffect } from 'react';
import {
  UserRole,
  Restaurant,
  FoodItem,
  CartItem,
  Order,
  OrderStatus,
  Review,
  Coupon,
  UserProfile,
  FoodVariant,
  Topping,
} from './types';
import * as api from './api';

// Components
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HeroSection } from './components/customer/HeroSection';
import { CategoryChips } from './components/customer/CategoryChips';
import { RestaurantCard } from './components/customer/RestaurantCard';
import { FoodCard } from './components/customer/FoodCard';
import { FoodDetailsModal } from './components/customer/FoodDetailsModal';
import { CartDrawer } from './components/customer/CartDrawer';
import { CheckoutModal } from './components/customer/CheckoutModal';
import { OrderTrackingModal } from './components/customer/OrderTrackingModal';
import { RestaurantDetailView } from './components/customer/RestaurantDetailView';
import { UserProfileView } from './components/customer/UserProfileView';
import { RestaurantsView } from './components/customer/RestaurantsView';
import { OrdersView } from './components/customer/OrdersView';

import { StaffDashboard } from './components/staff/StaffDashboard';
import { DriverDashboard } from './components/driver/DriverDashboard';
const AdminDashboard = React.lazy(async () => ({default:(await import('./components/admin/AdminDashboard')).AdminDashboard}));

import { AuthModal } from './components/common/AuthModal';
import { ToastContainer, ToastMessage } from './components/common/Toast';

import { Star, ShieldCheck, Database, X, Tag, ShieldAlert, KeyRound, UserPlus } from 'lucide-react';

const allLocations = 'All locations';

export default function App() {
  // Theme & App State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentRole, setCurrentRole] = useState<UserRole>('customer');

  const [activeCustomerTab, setActiveCustomerTab] = useState<string>('home');
  const [isLoading, setIsLoading] = useState(true);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [failedCollections, setFailedCollections] = useState<string[]>([]);

  // Data Collections — now loaded from the Postgres-backed API instead of mockData.ts
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; icon: string }[]>([
    { id: 'cat-all', name: 'All', icon: 'Utensils' },
  ]);
  const [favorites, setFavorites] = useState<string[]>([]);

  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Customers for Admin Table
  const [customersList, setCustomersList] = useState<UserProfile[]>([]);

  // Filters & Selected State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [chosenLocation, setChosenLocation] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);

  // Cart (kept purely client-side until checkout — see database/schema.sql notes on CART/CART_ITEM)
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Modals
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedFoodForDetails, setSelectedFoodForDetails] = useState<FoodItem | null>(null);
  const [selectedOrderForTracking, setSelectedOrderForTracking] = useState<Order | null>(null);


  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `t-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // ------------------------------------------------------------------
  // Initial data load from the API (replaces the old INITIAL_* imports)
  // ------------------------------------------------------------------
  useEffect(() => {
    let active = true;
    setFailedCollections([]);
    async function load<T>(name: string, request: Promise<T>, apply: (data: T) => void) {
      try {
        const data = await request;
        if (active) apply(data);
      } catch {
        if (active) setFailedCollections(previous => [...previous, name]);
      }
    }
    void Promise.all([
      load('restaurants', api.getRestaurants(), setRestaurants),
      load('dishes', api.getFoodItems(), setFoodItems),
    ]).then(() => { if (active) setIsLoading(false); });
    void load('offers', api.getCoupons(), setCoupons);
    void load('categories', api.getCategories(), data => {
      if (data.length) setCategories(data);
    });
    void load('reviews', api.getReviews(), setReviews);
    return () => { active = false; };
  }, [catalogAttempt]);

  function enter(profile:UserProfile) {
    setCurrentRole(profile.role);
    setUserProfile(profile);
    setUser(profile);
    setIsAuthOpen(false);
    if (profile.role === 'customer' && sessionStorage.getItem('hungryhub:checkout:' + profile.id)) setIsCheckoutOpen(true);
  }
  function logout() {
    localStorage.removeItem('hungryhub_token');
    setCurrentRole('customer'); setUserProfile(null); setUser(null);
    setOrders([]); setCustomersList([]); setActiveCustomerTab('home');
    setSelectedOrderForTracking(null); setIsCheckoutOpen(false); setIsCartOpen(false);
    setCartItems([]); setAppliedCoupon(null); setFavorites([]);
  }
  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('hungryhub_token');
    if (token) api.getProfile().then(profile => {
      if (active && localStorage.getItem('hungryhub_token') === token) enter(profile);
    }).catch(err=>addToast(err.message,'error'));
    const syncAccount = (event:StorageEvent) => {
      if (event.key==='hungryhub_token') window.location.reload();
    };
    window.addEventListener('storage',syncAccount);
    window.addEventListener('hungryhub:logout',logout);
    return () => {active=false;window.removeEventListener('storage',syncAccount);window.removeEventListener('hungryhub:logout',logout);};
  }, []);
  useEffect(() => {
    if (!userProfile) return;
    let active = true;
    let timer:ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const data = await api.getOrders();
        if (active) setOrders(data);
      } catch (err) {
        if (active) addToast(err instanceof Error ? err.message : 'Orders could not load.','error');
      } finally {
        if (active) timer=setTimeout(refresh,12000);
      }
    }
    refresh();
    if (userProfile.role === 'admin') api.getCustomers().then(data=>{if(active)setCustomersList(data);}).catch(err=>addToast(err.message,'error'));
    return () => {active=false;clearTimeout(timer);};
  },[userProfile]);

  // Theme effect for full screen body and html
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.backgroundColor = '#000000';
      document.body.style.backgroundColor = '#000000';
      document.body.style.color = '#FFFFFF';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.backgroundColor = '#FFFFFF';
      document.body.style.backgroundColor = '#FFFFFF';
      document.body.style.color = '#000000';
    }
  }, [isDarkMode]);

  const userProfileObj: UserProfile =
    userProfile || {
      id: 'guest',
      name: user?.name || 'Guest',
      email: user?.email || '',
      phone: '',
      role: currentRole,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      walletBalance: 0,
      addresses: [],
    };

  // Favorite toggle (kept purely client-side — not part of the DB schema)
  const toggleFavorite = (foodId: string) => {
    if (favorites.includes(foodId)) {
      setFavorites(favorites.filter((f) => f !== foodId));
      addToast('Removed from favorites', 'info');
    } else {
      setFavorites([...favorites, foodId]);
      addToast('Added to favorites!', 'success');
    }
  };

  function canAdd(food:FoodItem) {
    if (!food.isAvailable || !restaurants.find(r=>r.id === food.restaurantId)?.isOpen) {
      addToast('This dish is currently unavailable.','error'); return false;
    }
    if (cartItems.length && cartItems[0].food.restaurantId !== food.restaurantId) {
      addToast('Finish or empty your cart before ordering from another restaurant.','info'); return false;
    }
    return true;
  }
  // Add to Cart Simple
  const handleAddToCartSimple = (food: FoodItem) => {
    if (!canAdd(food)) return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.food.id === food.id && !item.selectedVariant && !item.selectedToppings?.length && !item.specialInstructions);
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id
            ? { ...item, quantity: item.quantity + 1, itemTotal: (item.quantity + 1) * food.price }
            : item
        );
      }
      return [
        ...prev,
        {
          id: `ci-${Date.now()}`,
          food,
          quantity: 1,
          itemTotal: food.price,
        },
      ];
    });
    addToast(`Added "${food.name}" to cart!`);
  };

  // Add to Cart Customized
  const handleAddToCartCustomized = (
    food: FoodItem,
    quantity: number,
    selectedVariant?: FoodVariant,
    selectedToppings?: Topping[],
    specialInstructions?: string
  ) => {
    if (!canAdd(food)) return;
    let unitPrice = food.price;
    if (selectedVariant) unitPrice += selectedVariant.priceExtra;
    if (selectedToppings) unitPrice += selectedToppings.reduce((sum, t) => sum + t.price, 0);

    const newItem: CartItem = {
      id: `ci-cust-${Date.now()}`,
      food,
      quantity,
      selectedVariant,
      selectedToppings,
      specialInstructions,
      itemTotal: unitPrice * quantity,
    };

    setCartItems((prev) => [...prev, newItem]);
    addToast(`Added ${quantity}x "${food.name}" to cart!`);
  };

  // Cart quantity adjustments
  const handleUpdateCartQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            const singleUnitPrice = item.itemTotal / item.quantity;
            return {
              ...item,
              quantity: newQty,
              itemTotal: singleUnitPrice * newQty,
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    addToast('Item removed from cart', 'info');
  };

  const handlePlaceOrder = (order:Order) => {
    setOrders(prev=>[order,...prev.filter(o=>o.id !== order.id)]);
    setCartItems([]); setAppliedCoupon(null);
  };
  // Staff order status change — persists via PATCH /api/orders/:id/status
  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const updated = await api.updateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      addToast(`Order ${orderId} updated to "${newStatus}"`, 'info');
    } catch (err) {
      console.error(err);
      addToast(err instanceof Error ? err.message : 'Could not update order status', 'error');
    }
  };

  // Reorder past order
  const handleReorder = (ord: Order) => {
    const newCartItems:CartItem[] = [];
    for (const item of ord.items) {
      const food=foodItems.find(f=>f.id===item.food.id);
      if (!food || !canAdd(food)) return;
      const variant=food.variants?.find(v=>v.name===item.selectedVariant?.name);
      const toppings=(food.toppings||[]).filter(t=>item.selectedToppings?.some(old=>old.id===t.id));
      if ((item.selectedVariant && !variant) || toppings.length !== (item.selectedToppings?.length || 0)) {
        addToast('Options for this dish changed. Select it again from the menu.','info'); return;
      }
      newCartItems.push({...item,id:crypto.randomUUID(),food,selectedVariant:variant,selectedToppings:toppings,
        itemTotal:(food.price+(variant?.priceExtra||0)+toppings.reduce((sum,t)=>sum+t.price,0))*item.quantity});
    }
    setCartItems(prev=>[...prev,...newCartItems]);
    setIsCartOpen(true);
    addToast(`Added ${ord.items.length} items from ${ord.restaurantName} to your cart! 🛒`, 'success');
  };

  // Driver OTP-verified delivery completion — persists via PATCH /api/orders/:id/complete-delivery
  const handleCompleteDeliveryWithOtp = async (orderId: string, otpInput: string): Promise<boolean> => {
    try {
      const result = await api.completeDeliveryWithOtp(orderId, otpInput);
      if (result.success && result.order) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? result.order! : o)));
        addToast(`Order ${orderId} successfully delivered! 🚴`, 'success');
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Staff menu management — persists via PATCH/POST/DELETE on /api/food-items
  const handleToggleFoodAvailability = async (foodId: string) => {
    try {
      const { isAvailable } = await api.toggleFoodAvailability(foodId);
      setFoodItems((prev) => prev.map((f) => (f.id === foodId ? { ...f, isAvailable } : f)));
      addToast('Food availability updated', 'info');
    } catch (err) {
      console.error(err);
      addToast('Could not update availability', 'error');
    }
  };

  const handleAddFoodItem = async (newFood: FoodItem) => {
    try {
      const created = await api.addFoodItem({ ...newFood, restaurantId: newFood.restaurantId });
      setFoodItems((prev) => [created, ...prev]);
      addToast(`Dish "${created.name}" added to menu!`, 'success');
    } catch (err) {
      console.error(err);
      addToast('Could not add the dish', 'error');
    }
  };

  const handleDeleteFoodItem = async (foodId: string) => {
    try {
      await api.deleteFoodItem(foodId);
      setFoodItems((prev) => prev.filter((f) => f.id !== foodId));
      addToast('Dish deleted from menu', 'info');
    } catch (err) {
      console.error(err);
      addToast('Could not delete the dish', 'error');
    }
  };

  // Filtered lists
  const cities = [...new Set<string>(restaurants.map(r => r.city?.trim()).filter((city): city is string => !!city))];
  const defaultLocation = restaurants.every(r => r.city?.trim()) && cities.includes('Hyderabad')
    ? 'Hyderabad' : allLocations;
  const selectedLocation = chosenLocation && (chosenLocation === allLocations || cities.includes(chosenLocation))
    ? chosenLocation : defaultLocation;
  const localizedRestaurants = selectedLocation === allLocations
    ? restaurants
    : restaurants.filter(r => r.city?.trim() === selectedLocation);
  const cartRestaurant = restaurants.find(r=>r.id === cartItems[0]?.food.restaurantId);
  const filteredFoodList = foodItems.filter((f) => {
    if (!localizedRestaurants.some(r=>r.id === f.restaurantId)) return false;
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.restaurantName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || f.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });



  const filteredRestaurants = localizedRestaurants.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cuisine.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
      r.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
        <div className="text-center space-y-3">
          <Database className="w-8 h-8 text-[#FF6B00] animate-pulse mx-auto" />
          <p className="text-sm font-bold text-zinc-500">Loading HungryHub from PostgreSQL…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
      {/* Main Navbar */}
      <Navbar
        currentRole={currentRole}
        cartCount={cartItems.reduce((sum, i) => sum + i.quantity, 0)}
        onOpenCart={() => {
          if(userProfile && sessionStorage.getItem('hungryhub:checkout:'+userProfile.id)) setIsCheckoutOpen(true);
          else setIsCartOpen(true);
        }}
        onOpenAuth={(mode) => {
          setAuthModalMode(mode || 'login');
          setIsAuthOpen(true);
        }}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        locations={[{ name: allLocations, count: restaurants.length }, ...cities.sort().map(name => ({
          name, count: restaurants.filter(r => r.city?.trim() === name).length,
        }))]}
        selectedLocation={selectedLocation}
        onSelectLocation={value=>{setChosenLocation(value);setSelectedRestaurant(null);setSelectedCategory('All');setSearchQuery('');}}
        user={user}
        onLogout={logout}
        activeCustomerTab={activeCustomerTab}
        setActiveCustomerTab={(tab) => {
          if (!userProfile && ['orders','profile'].includes(tab)) {setAuthModalMode('login');setIsAuthOpen(true);return;}
          setActiveCustomerTab(tab);
          setSelectedRestaurant(null);
        }}
      />

      {/* Main Content Area based on Module Role */}
      <main className="flex-1 pb-16">
        {failedCollections.length > 0 && (
          <div role="status" className="max-w-7xl mx-auto px-4 py-3 text-sm">
            Couldn’t load {failedCollections.join(', ')}.{' '}
            <button className="font-semibold underline" onClick={() => setCatalogAttempt(attempt => attempt + 1)}>
              Retry
            </button>
          </div>
        )}
        {/* MODULE 1: CUSTOMER MODULE */}
        {currentRole === 'customer' && (
          <>
            {selectedRestaurant ? (
              <RestaurantDetailView
                restaurant={selectedRestaurant}
                foodItems={foodItems.filter((f) => f.restaurantId === selectedRestaurant.id)}
                onAddToCart={handleAddToCartSimple}
                onOpenFoodDetails={(f) => setSelectedFoodForDetails(f)}
                onBack={() => setSelectedRestaurant(null)}
                reviews={reviews.filter(r=>r.restaurantId === selectedRestaurant.id)}
                onAddReview={async (rating,comment) => {
                  if (!userProfile) {setAuthModalMode('login');setIsAuthOpen(true);return false;}
                  try {
                    const saved = await api.addReview({restaurantId:selectedRestaurant.id,rating,comment,userName:userProfile.name});
                    setReviews(prev=>[saved,...prev]);return true;
                  } catch (err) {addToast(err instanceof Error ? err.message : 'Review could not be saved.','error');return false;}
                }}
                favorites={favorites}
                onToggleFavoriteFood={toggleFavorite}
              />
            ) : activeCustomerTab === 'restaurants' ? (
              <RestaurantsView
                restaurants={localizedRestaurants}
                selectedLocation={selectedLocation}
                onSelectRestaurant={(rest) => setSelectedRestaurant(rest)}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
              />
            ) : activeCustomerTab === 'orders' ? (
              <OrdersView
                orders={orders}
                onOpenOrderTracking={(ord) => setSelectedOrderForTracking(ord)}
                onReorder={handleReorder}
              />
            ) : activeCustomerTab === 'profile' ? (
              <UserProfileView
                user={userProfileObj}
                orders={orders}
                onOpenOrderTracking={(ord) => setSelectedOrderForTracking(ord)}
                favoritesList={favorites}
                onReorder={handleReorder}
              />
            ) : activeCustomerTab === 'offers' ? (
              /* Offers Page */
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="text-center max-w-xl mx-auto mb-8">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B00]/10 text-[#FF6B00] font-bold text-xs mb-2">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Exclusive Discounts & Coupons</span>
                  </div>
                  <h2 className="font-display font-bold text-3xl text-zinc-900 dark:text-zinc-100">
                    Gourmet Food Promo Codes
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {coupons.map((c) => (
                    <div
                      key={c.code}
                      className="p-6 rounded-3xl bg-white dark:bg-black border-2 border-dashed border-[#FF6B00]/40 shadow-lg space-y-3 relative overflow-hidden"
                    >
                      <span className="font-mono font-bold text-lg text-[#FF6B00]">{c.code}</span>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300">{c.description}</p>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase">
                        Min Order: ₹{c.minOrder} • Max Savings: ₹{c.maxDiscount}
                      </p>
                      <button
                        onClick={() => {
                          setAppliedCoupon(c);
                          setIsCartOpen(true);
                          addToast(`Applied coupon ${c.code}!`, 'success');
                        }}
                        className="w-full py-2.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-md transition-all"
                      >
                        Apply Coupon to Cart
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Main Home Browse View */
              <div>
                <HeroSection
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedLocation={selectedLocation}
                  onFindFood={() => {
                    const el = document.getElementById('food-section');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                />

                <CategoryChips
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                />

                {/* Popular Restaurants Section */}
                <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto my-12">
                  <div className="flex items-end justify-between mb-6">
                    <div>
                      <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-900 dark:text-zinc-100">
                        {selectedLocation === allLocations ? 'Popular Restaurants' : 'Popular Near You'}
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                        {selectedLocation === allLocations ? 'Browse kitchens across all cities.' : 'Restaurants in ' + selectedLocation + '.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {!filteredRestaurants.length && !failedCollections.includes('restaurants') && (
                      <p className="text-sm text-zinc-500">No restaurants match this location and search.</p>
                    )}
                    {filteredRestaurants.map((rest) => (
                      <RestaurantCard
                        key={rest.id}
                        restaurant={rest}
                        onClick={() => setSelectedRestaurant(rest)}
                        isFavorite={favorites.includes(rest.id)}
                        onToggleFavorite={(e) => {
                          e.stopPropagation();
                          toggleFavorite(rest.id);
                        }}
                      />
                    ))}
                  </div>
                </section>

                {/* Trending Food Grid */}
                <section id="food-section" className="bg-zinc-50 dark:bg-black py-12 my-12 transition-colors">
                  <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
                    <div className="flex items-end justify-between">
                      <div>
                        <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-900 dark:text-zinc-100">
                          Explore the menu
                        </h2>
                        <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                          Choose a dish to see its ingredients, options and price.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {!filteredFoodList.length && !failedCollections.includes('restaurants') && !failedCollections.includes('dishes') && (
                        <p className="text-sm text-zinc-500">No dishes match these filters.</p>
                      )}
                      {filteredFoodList.map((food) => (
                        <FoodCard
                          key={food.id}
                          food={food}
                          onAddToCart={handleAddToCartSimple}
                          onOpenDetails={(f) => setSelectedFoodForDetails(f)}
                          isFavorite={favorites.includes(food.id)}
                          onToggleFavorite={(e) => {
                            e.stopPropagation();
                            toggleFavorite(food.id);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            )}
          </>
        )}

        {/* MODULE 2: KITCHEN & STAFF MODULE */}
        {currentRole === 'staff' && (userProfile?.role === 'staff') && (
          <StaffDashboard
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            restaurantId={userProfile.restaurantId!}
            foodItems={foodItems.filter(f=>f.restaurantId===userProfile.restaurantId)}
            onToggleFoodAvailability={handleToggleFoodAvailability}
            onAddFoodItem={handleAddFoodItem}
            onDeleteFoodItem={handleDeleteFoodItem}
          />
        )}

        {/* MODULE 3: DELIVERY PARTNER MODULE */}
        {currentRole === 'driver' && (userProfile?.role === 'driver') && (
          <DriverDashboard
            orders={orders}
            onCompleteDeliveryWithOtp={handleCompleteDeliveryWithOtp}
            cities={cities} profile={userProfile}
          />
        )}

        {/* MODULE 4: ADMINISTRATOR MODULE */}
        {currentRole === 'admin' && (userProfile?.role === 'admin') && (
          <React.Suspense fallback={<p>Loading administration…</p>}><AdminDashboard
            orders={orders}
            restaurants={restaurants}
            foodItems={foodItems}
            customers={customersList}
            onDeleteCustomer={id=>setCustomersList(prev=>prev.filter(c=>c.id!==id))}
            onAddRestaurant={async (r) => {
              try {
                const created = await api.addRestaurant(r);
                setRestaurants((prev) => [created, ...prev]);
                addToast('Restaurant registered successfully', 'success');
              } catch (err) {
                console.error(err);
                addToast('Could not register restaurant', 'error');
              }
            }}
          /></React.Suspense>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* All Dialogs & Modals */}
      {isAuthOpen && <AuthModal initialMode={authModalMode} onClose={()=>setIsAuthOpen(false)} onSuccess={enter}/>}
      <FoodDetailsModal
        food={selectedFoodForDetails}
        onClose={() => setSelectedFoodForDetails(null)}
        onAddToCartCustomized={handleAddToCartCustomized}
        isFavorite={selectedFoodForDetails ? favorites.includes(selectedFoodForDetails.id) : false}
        onToggleFavorite={() => selectedFoodForDetails && toggleFavorite(selectedFoodForDetails.id)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          if (userProfile?.role === 'customer') setIsCheckoutOpen(true);
          else {setAuthModalMode('login');setIsAuthOpen(true);}
        }}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
        freeDelivery={!!cartRestaurant?.isFreeDelivery}
        availableCoupons={coupons}
      />

      {isCheckoutOpen && userProfile?.role === 'customer' && <CheckoutModal
        restaurant={cartRestaurant} user={userProfile} cartItems={cartItems} appliedCoupon={appliedCoupon}
        onClose={()=>setIsCheckoutOpen(false)} onPlaced={handlePlaceOrder}
        onTrack={order=>{setIsCheckoutOpen(false);setSelectedOrderForTracking(order);}}
      />}
      <OrderTrackingModal order={orders.find(o=>o.id===selectedOrderForTracking?.id) || selectedOrderForTracking}
        onClose={()=>setSelectedOrderForTracking(null)} />
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
