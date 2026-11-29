// Thin fetch wrapper around the HungryHub backend (Express + PostgreSQL).
// Every function here returns data already shaped to match types.ts,
// so components don't need to change how they consume it.

import {
  Restaurant, FoodItem, Order, UserProfile, Address, Coupon, Review, CartItem, UserRole,
} from './types';

const BASE_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/$/, '');

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('hungryhub_token');
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const checkoutRoute = path === '/orders/verify' || path === '/orders/checkout' || path.startsWith('/orders/checkout/');
  if (checkoutRoute && !res.headers.get('content-type')?.includes('application/json') &&
      (res.status === 404 || res.ok)) {
    throw new Error('The HungryHub checkout API is unavailable on this server. Please try again after the backend update.');
  }
  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith('/auth/login') && token === localStorage.getItem('hungryhub_token')) {
      localStorage.removeItem('hungryhub_token');
      window.dispatchEvent(new Event('hungryhub:logout'));
    }
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request to ${path} failed with ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---------- Auth ----------
interface AuthSession { token: string; user: UserProfile; recoveryCode?: string }

export const recoveryOptions = () => request<{ email: boolean }>('/auth/recovery-options');

export function requestResetCode(email: string) {
  return request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
}
export function resetPassword(email: string, code: string, password: string) {
  return request<void>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ email, code, password }) });
}

export async function login(email: string, password: string, role?: UserRole): Promise<AuthSession> {
  const data = await request<AuthSession>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, role, includeRecoveryCode: true }),
  });
  if (role && data.user.role !== role) throw new Error('Select the portal for this account.');
  localStorage.setItem('hungryhub_token', data.token);
  return data;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
  invitation?: string;
  serviceCity?: string;
  team?: string;
  stationId?: string;
  designation?: string;
  restaurantId?: number;
  vehicleType?: string;
  vehicleNumber?: string;
  securityToken?: string;
  addressLine?: string;
  city?: string;
  zipCode?: string;
}

export async function register(input: RegisterInput): Promise<AuthSession> {
  const data = await request<AuthSession>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ ...input, includeRecoveryCode: true }),
  });
  localStorage.setItem('hungryhub_token', data.token);
  return data;
}

// ---------- Restaurants ----------
export const getRestaurants = () => request<Restaurant[]>('/restaurants');
export const addRestaurant = (restaurant: Omit<Restaurant, 'id'>) =>
  request<Restaurant>('/restaurants', { method: 'POST', body: JSON.stringify(restaurant) });

// ---------- Food Items ----------
export const getFoodItems = (restaurantId?: string) =>
  request<FoodItem[]>(`/food-items${restaurantId ? `?restaurantId=${restaurantId}` : ''}`);

export const addFoodItem = (item: Omit<FoodItem, 'id'> & { restaurantId: string }) =>
  request<FoodItem>('/food-items', { method: 'POST', body: JSON.stringify(item) });

export const toggleFoodAvailability = (foodId: string) =>
  request<{ id: string; isAvailable: boolean }>(`/food-items/${foodId}/availability`, { method: 'PATCH', body: '{}' });

export const deleteFoodItem = (foodId: string) =>
  request<void>(`/food-items/${foodId}`, { method: 'DELETE' });

// ---------- Orders ----------
export const getOrders = (params: { customerId?: string; restaurantId?: string; driverId?: string } = {}) => {
  const qs = new URLSearchParams(params as Record<string, string>).toString();
  return request<Order[]>(`/orders${qs ? `?${qs}` : ''}`);
};

export const getProfile = () => request<UserProfile>('/auth/me');
export const getOrder = (id: string) => request<Order>(`/orders/${id}`);
export interface CheckoutInput {
  key: string;
  items: {itemId:string; quantity:number; variantId?:string; toppingIds:string[]; notes?:string}[];
  method: 'COD' | 'Razorpay';
  address: Pick<Address, 'addressLine' | 'city' | 'zipCode'>;
  coupon?: string;
  expectedAmount: number;
}
export interface Session {
  orderId:string; confirmed:boolean; amount:number; currency:string; gatewayOrder:string; keyId:string;
}
export interface PaymentProof {
  razorpay_order_id:string; razorpay_payment_id:string; razorpay_signature:string;
}
export const checkout = (input:CheckoutInput) => request<Session>('/orders/checkout', {method:'POST',body:JSON.stringify(input)});
export const verifyPayment = (proof:PaymentProof) => request<Session>('/orders/verify',{method:'POST',body:JSON.stringify(proof)});
export const checkoutStatus = (key:string) => request<Pick<Session,'orderId'|'confirmed'>>('/orders/checkout/' + key);

export const updateOrderStatus = (orderId: string, status: string) =>
  request<Order>(`/orders/${orderId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });

export const completeDeliveryWithOtp = (orderId: string, otp: string) =>
  request<{ success: boolean; order?: Order; error?: string }>(`/orders/${orderId}/complete-delivery`, {
    method: 'PATCH',
    body: JSON.stringify({ otp }),
  });

// ---------- Users / Admin ----------
export interface AppUserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  walletBalance?: number;
  staffDesignation?: string;
  staffRestaurantId?: string;
  restaurantName?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  driverStatus?: 'Available' | 'Unavailable' | 'OnDelivery';
  accessLevel?: string;
}

export const getAllUsers = (role?: string) =>
  request<AppUserRecord[]>(`/users${role ? `?role=${role}` : ''}`);

export const deleteUser = (id: string) =>
  request<void>(`/users/${id}`, { method: 'DELETE' });

export const updateDriverStatus = (driverId: string, status: 'Available' | 'Unavailable', city?:string) =>
  request<{ success: boolean }>(`/users/drivers/${driverId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status,city }),
  });

export const getCustomers = () => request<UserProfile[]>('/users/customers');
export const deleteCustomer = (id: string) => request<void>(`/users/customers/${id}`, { method: 'DELETE' });
export const getAddresses = (userId: string) => request<Address[]>(`/users/${userId}/addresses`);

// ---------- Categories / Coupons / Reviews ----------
export const getCategories = () => request<{ id: string; name: string; icon: string }[]>('/categories');
export const getCoupons = () => request<Coupon[]>('/coupons');
export const getReviews = (restaurantId?: string) =>
  request<Review[]>(`/reviews${restaurantId ? `?restaurantId=${restaurantId}` : ''}`);
export const addReview = (review: {
  restaurantId: string; foodItemId?: string; userName: string; userAvatar?: string; rating: number; comment: string;
}) => request<Review>('/reviews', { method: 'POST', body: JSON.stringify(review) });
