export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          phone_number: string | null;
          role: 'buyer' | 'seller' | 'admin';
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          phone_number?: string | null;
          role?: 'buyer' | 'seller' | 'admin';
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          phone_number?: string | null;
          role?: 'buyer' | 'seller' | 'admin';
          avatar_url?: string | null;
          updated_at?: string;
        };
      };
      sellers: {
        Row: {
          id: string;
          user_id: string;
          shop_name: string;
          shop_slug: string;
          description: string | null;
          logo_url: string | null;
          banner_url: string | null;
          commune: string;
          address_details: string | null;
          phone_business: string;
          wave_merchant_id: string | null;
          orange_money_number: string | null;
          id_card_url: string;
          status: 'pending_approval' | 'active' | 'suspended' | 'rejected';
          rejection_reason: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          shop_name: string;
          shop_slug: string;
          description?: string | null;
          logo_url?: string | null;
          banner_url?: string | null;
          commune: string;
          address_details?: string | null;
          phone_business: string;
          wave_merchant_id?: string | null;
          orange_money_number?: string | null;
          id_card_url: string;
          status?: 'pending_approval' | 'active' | 'suspended' | 'rejected';
          rejection_reason?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          shop_name?: string;
          description?: string | null;
          logo_url?: string | null;
          banner_url?: string | null;
          commune?: string;
          address_details?: string | null;
          phone_business?: string;
          wave_merchant_id?: string | null;
          orange_money_number?: string | null;
          status?: 'pending_approval' | 'active' | 'suspended' | 'rejected';
          rejection_reason?: string | null;
          is_active?: boolean;
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          icon: string | null;
          description: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          icon?: string | null;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          name?: string;
          slug?: string;
          icon?: string | null;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
        };
      };
      products: {
        Row: {
          id: string;
          seller_id: string;
          category_id: string | null;
          name: string;
          slug: string;
          description: string;
          base_price_xof: number;
          discount_price_xof: number | null;
          images: string[];
          status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'archived';
          gender: 'homme' | 'femme' | 'enfant' | 'mixte';
          occasions: string[];
          is_featured: boolean;
          moderation_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          seller_id: string;
          category_id?: string | null;
          name: string;
          slug: string;
          description: string;
          base_price_xof: number;
          discount_price_xof?: number | null;
          images: string[];
          status?: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'archived';
          gender?: 'homme' | 'femme' | 'enfant' | 'mixte';
          occasions?: string[];
          is_featured?: boolean;
          moderation_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          category_id?: string | null;
          name?: string;
          slug?: string;
          description?: string;
          base_price_xof?: number;
          discount_price_xof?: number | null;
          images?: string[];
          status?: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'archived';
          gender?: 'homme' | 'femme' | 'enfant' | 'mixte';
          occasions?: string[];
          is_featured?: boolean;
          moderation_notes?: string | null;
          updated_at?: string;
        };
      };
      seller_wallets: {
        Row: {
          seller_id: string;
          available_balance: number;
          reserved_balance: number;
          alert_threshold: number;
          is_restricted: boolean;
          updated_at: string;
        };
        Insert: {
          seller_id: string;
          available_balance?: number;
          reserved_balance?: number;
          alert_threshold?: number;
          is_restricted?: boolean;
          updated_at?: string;
        };
        Update: {
          available_balance?: number;
          reserved_balance?: number;
          alert_threshold?: number;
          is_restricted?: boolean;
          updated_at?: string;
        };
      };
      wallet_transactions: {
        Row: {
          id: string;
          wallet_id: string;
          sub_order_id: string | null;
          transaction_type: 'topup' | 'commission_reservation' | 'commission_capture' | 'reservation_release' | 'admin_adjustment';
          amount: number;
          balance_before: number;
          balance_after: number;
          payment_reference: string | null;
          proof_document_url: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
        };
      };
      commission_reservations: {
        Row: {
          id: string;
          sub_order_id: string;
          seller_id: string;
          reserved_amount: number;
          status: 'pending' | 'captured' | 'released';
          created_at: string;
          resolved_at: string | null;
        };
      };
    };
    Functions: {
      reserve_commission: {
        Args: {
          p_seller_id: string;
          p_sub_order_id: string;
          p_eligible_amount: number;
        };
        Returns: boolean;
      };
      capture_commission: {
        Args: {
          p_sub_order_id: string;
        };
        Returns: boolean;
      };
      release_commission: {
        Args: {
          p_sub_order_id: string;
          p_reason?: string;
        };
        Returns: boolean;
      };
      credit_wallet_topup: {
        Args: {
          p_seller_id: string;
          p_amount: number;
          p_payment_reference: string;
          p_proof_url?: string;
          p_notes?: string;
        };
        Returns: boolean;
      };
    };
  };
}
