export type UserRole = 'buyer' | 'seller' | 'admin';

export type SellerStatus =
  | 'pending_approval' | 'active' | 'suspended' | 'rejected'
  | 'pending' | 'under_review' | 'approved' | 'inactive';

export type ProductStatus =
  | 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'archived'
  | 'pending_review' | 'published' | 'suspended' | 'out_of_stock';

export type OrderStatus =
  | 'pending_payment' | 'paid' | 'processing' | 'completed' | 'cancelled'
  | 'shipped' | 'delivered' | 'disputed' | 'refunded' | 'partially_refunded' | 'payment_pending_verification';

export type SubOrderStatus = 
  | 'pending_confirmation' 
  | 'confirmed' 
  | 'in_preparation' 
  | 'shipped' 
  | 'delivered'
  | 'cancelled'
  | 'disputed'
  | 'refunded'
  | 'partially_refunded';

export type WalletTxType = 
  | 'topup' 
  | 'commission_reservation' 
  | 'commission_capture' 
  | 'reservation_release'
  | 'admin_adjustment'
  | 'refund_reversal';

export type ReservationStatus = 'pending' | 'captured' | 'released';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone_number?: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Seller {
  id: string;
  user_id: string;
  shop_name: string;
  shop_slug: string;
  description?: string;
  logo_url?: string;
  banner_url?: string;
  commune: string;
  address_details?: string;
  phone_business: string;
  wave_merchant_id?: string;
  orange_money_number?: string;
  id_card_url?: string;
  status: SellerStatus;
  rejection_reason?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size: string;
  color?: string;
  sku?: string;
  price_xof: number;
  stock_quantity: number;
  is_active: boolean;
}

export interface Product {
  id: string;
  seller_id: string;
  seller?: Seller;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  base_price_xof: number;
  discount_price_xof?: number;
  images: string[];
  status: ProductStatus;
  gender: 'homme' | 'femme' | 'enfant' | 'mixte';
  occasion?: string[];
  is_featured: boolean;
  variants?: ProductVariant[];
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  productId: string;
  variantId?: string;
  sellerId: string;
  sellerName: string;
  name: string;
  price: number;
  size: string;
  color?: string;
  image: string;
  quantity: number;
  stockAvailable: number;
}

export interface Order {
  id: string;
  buyer_id: string;
  total_amount_xof: number;
  status: OrderStatus;
  delivery_address: {
    fullName: string;
    phone: string;
    commune: string;
    details: string;
  };
  payment_method: 'wave' | 'orange_money' | 'cash_on_delivery';
  created_at: string;
  sub_orders?: SubOrder[];
}

export interface SubOrder {
  id: string;
  order_id: string;
  seller_id: string;
  seller?: Seller;
  eligible_amount_xof: number;
  delivery_fee_xof: number;
  total_amount_xof: number;
  commission_amount_xof: number;
  status: SubOrderStatus;
  tracking_notes?: string;
  created_at: string;
  items?: SubOrderItem[];
}

export interface SubOrderItem {
  id: string;
  sub_order_id: string;
  product_id: string;
  product_name: string;
  variant_size: string;
  variant_color?: string;
  unit_price_xof: number;
  quantity: number;
  total_price_xof: number;
  product_image?: string;
}

export interface SellerWallet {
  seller_id: string;
  available_balance: number;
  reserved_balance: number;
  alert_threshold: number;
  is_restricted: boolean;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  sub_order_id?: string;
  transaction_type: WalletTxType;
  amount: number;
  balance_before: number;
  balance_after: number;
  payment_reference?: string;
  notes?: string;
  created_at: string;
}

export interface GeneratedLookReferenceModel {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  palette: { name: string; hex: string }[];
  leftPieces: { role: string; label: string; color: string; details: string }[];
  centerSilhouette: string;
  rightAccessories: { role: string; label: string; color: string; details: string }[];
}

export interface GeneratedLook {
  id: string;
  tier: 'ESSENTIEL' | 'ÉQUILIBRÉ' | 'SIGNATURE';
  title: string;
  stylist_rationale: string;
  total_price: number;
  budget_delta: number;
  reference_model?: GeneratedLookReferenceModel;
  items: {
    product: Product;
    role: 'top' | 'bottom' | 'shoes' | 'accessory';
    is_locked: boolean;
    selected_size: string;
    selected_color: string;
  }[];
}
