export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string;
  phone?: string;
  address?: string;
  role: "admin" | "user";
  is_active: boolean;
  wallet_balance: number;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  price: number;
  original_price?: number;
  stock: number;
  sold_count: number;
  image_url?: string;
  images?: string;
  brand?: string;
  specs?: string;
  is_active: boolean;
  is_featured: boolean;
  category_id?: number;
  category?: Category;
  created_at: string;
}

export interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product;
}

export interface Order {
  id: number;
  order_code: string;
  user_id: number;
  status:
    | "pending"
    | "paid"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  total_amount: number;
  discount_amount: number;
  coupon_code?: string;
  shipping_address: string;
  shipping_phone: string;
  shipping_name: string;
  note?: string;
  payment_method: string;
  created_at: string;
  updated_at?: string;
  items: OrderItem[];
  user?: User;
}

export interface Transaction {
  id: number;
  user_id: number;
  order_id?: number;
  type: "topup" | "purchase" | "refund";
  amount: number;
  balance_before: number;
  balance_after: number;
  description?: string;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
  limit?: number;
}

export interface RevenueStats {
  total_revenue: number;
  total_orders: number;
  total_users: number;
  total_products: number;
  orders_by_status: Record<string, number>;
  group_by: "day_of_week" | "week_of_month" | "month_of_year";
  revenue_by_month: { month: string; revenue: number; label: string }[];
  top_products: {
    id: number;
    name: string;
    price: number;
    image_url?: string;
    total_sold: number;
    total_revenue: number;
  }[];
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Review {
  id: number;
  user_id: number;
  product_id: number;
  rating: number;
  title?: string;
  comment?: string;
  is_verified_purchase: boolean;
  created_at: string;
  user?: User;
}

export interface ReviewStats {
  avg_rating: number;
  total: number;
  distribution: Record<string, number>;
}

export interface WishlistItem {
  id: number;
  user_id: number;
  product_id: number;
  created_at: string;
  product?: Product;
}

export interface Coupon {
  id: number;
  code: string;
  description?: string;
  type: "percent" | "fixed";
  value: number;
  min_order_amount: number;
  max_discount?: number;
  usage_limit?: number;
  used_count: number;
  is_active: boolean;
  expires_at?: string;
  created_at: string;
}

export interface CouponApplyResult {
  valid: boolean;
  discount_amount: number;
  message: string;
  coupon?: Coupon;
}

export interface Notification {
  id: number;
  user_id: number;
  type: "order" | "promo" | "system";
  title: string;
  message: string;
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle?: string;
  image_url: string;
  link?: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface CompareItem {
  product: Product;
}

export type DepositRequestStatus = "pending" | "approved" | "rejected";

export interface DepositRequest {
  id: number;
  user_id: number;
  amount: number;
  status: DepositRequestStatus;
  note?: string;
  admin_note?: string;
  transaction_id?: number;
  reviewed_by?: number;
  reviewed_at?: string;
  created_at: string;
}

export interface DepositRequestWithUser extends DepositRequest {
  user: {
    id: number;
    username: string;
    full_name: string;
    email: string;
  };
}
