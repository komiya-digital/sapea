import { supabase } from '@/lib/supabase';

export type DashboardPeriod = 'today' | '7d' | '30d' | '90d' | 'year' | 'custom';

export interface DashboardDateRange {
  period: DashboardPeriod;
  startDate?: string;
  endDate?: string;
}

export interface TimeSeriesPoint {
  label: string;
  orders: number;
  salesXOF: number;
  commissionsXOF: number;
}

export interface CategoryDistributionPoint {
  name: string;
  valueXOF: number;
  count: number;
}

export interface AdminDashboardMetrics {
  isConnected: boolean;
  commercial: {
    totalOrders: number;
    ordersToday: number;
    ordersWeek: number;
    ordersMonth: number;
    publishedProducts: number;
    pendingProducts: number;
    activeSellers: number;
    newSellers: number;
    pendingSellers: number;
    registeredBuyers: number;
    activeUsers: number;
    activeShops: number;
    openDisputes: number;
  };
  financial: {
    totalOrdersValueXOF: number; // GMV (valeur des commandes)
    soldItemsValueXOF: number; // Base éligible hors livraison
    theoreticalCommissionsXOF: number; // 12% théorique sur ventes
    capturedCommissionsXOF: number; // Chiffre d'affaires comptable SAPÉA
    pendingCommissionsXOF: number; // Commissions réservées en attente
    totalWalletBalanceXOF: number; // Crédits prépayés totaux vendeurs
    walletAvailableXOF: number;
    walletReservedXOF: number;
    confirmedTopupsXOF: number;
    pendingTopupsCount: number;
  };
  series: TimeSeriesPoint[];
  categoryBreakdown: CategoryDistributionPoint[];
}

function getPeriodBounds(range: DashboardDateRange): { startIso: string; endIso: string } {
  const now = new Date();
  const endIso = range.endDate ? new Date(`${range.endDate}T23:59:59.999Z`).toISOString() : now.toISOString();

  if (range.period === 'custom' && range.startDate) {
    return { startIso: new Date(`${range.startDate}T00:00:00.000Z`).toISOString(), endIso };
  }

  const start = new Date(now);
  switch (range.period) {
    case 'today':
      start.setHours(0, 0, 0, 0);
      break;
    case '7d':
      start.setDate(start.getDate() - 7);
      break;
    case '30d':
      start.setDate(start.getDate() - 30);
      break;
    case '90d':
      start.setDate(start.getDate() - 90);
      break;
    case 'year':
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      break;
  }

  return { startIso: start.toISOString(), endIso };
}

const EMPTY_METRICS: AdminDashboardMetrics = {
  isConnected: false,
  commercial: {
    totalOrders: 0,
    ordersToday: 0,
    ordersWeek: 0,
    ordersMonth: 0,
    publishedProducts: 0,
    pendingProducts: 0,
    activeSellers: 0,
    newSellers: 0,
    pendingSellers: 0,
    registeredBuyers: 0,
    activeUsers: 0,
    activeShops: 0,
    openDisputes: 0,
  },
  financial: {
    totalOrdersValueXOF: 0,
    soldItemsValueXOF: 0,
    theoreticalCommissionsXOF: 0,
    capturedCommissionsXOF: 0,
    pendingCommissionsXOF: 0,
    totalWalletBalanceXOF: 0,
    walletAvailableXOF: 0,
    walletReservedXOF: 0,
    confirmedTopupsXOF: 0,
    pendingTopupsCount: 0,
  },
  series: [],
  categoryBreakdown: [],
};

export const adminDashboardService = {
  async getMetrics(range: DashboardDateRange): Promise<AdminDashboardMetrics> {
    const isConfigured =
      Boolean(import.meta.env.VITE_SUPABASE_URL) &&
      !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

    if (!isConfigured) {
      return EMPTY_METRICS;
    }

    const { startIso, endIso } = getPeriodBounds(range);
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const startOfWeek = new Date(now.getTime() - 7 * 86400000).toISOString();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    try {
      const [
        ordersRes,
        subOrdersRes,
        productsRes,
        sellersRes,
        profilesRes,
        walletsRes,
        reservationsRes,
        txRes,
        disputesRes,
      ] = await Promise.all([
        supabase.from('orders').select('id, total_amount_xof, status, created_at, buyer_id'),
        supabase
          .from('sub_orders')
          .select('id, eligible_amount_xof, commission_amount_xof, status, created_at')
          .gte('created_at', startIso)
          .lte('created_at', endIso),
        supabase.from('products').select('id, status, category:categories(name)'),
        supabase.from('sellers').select('id, status, is_active, created_at'),
        supabase.from('profiles').select('id, role, created_at'),
        supabase.from('seller_wallets').select('available_balance, reserved_balance'),
        supabase.from('commission_reservations').select('reserved_amount, status, created_at'),
        supabase
          .from('wallet_transactions')
          .select('transaction_type, amount, created_at')
          .gte('created_at', startIso)
          .lte('created_at', endIso),
        supabase.from('disputes').select('id, status'),
      ]);

      const orders = ordersRes.data || [];
      const periodOrders = orders.filter((o) => o.created_at >= startIso && o.created_at <= endIso);
      const subOrders = subOrdersRes.data || [];
      const products = productsRes.data || [];
      const sellers = sellersRes.data || [];
      const profiles = profilesRes.data || [];
      const wallets = walletsRes.data || [];
      const reservations = reservationsRes.data || [];
      const txs = txRes.data || [];
      const disputes = disputesRes.data || [];

      const totalOrdersValueXOF = periodOrders.reduce((sum, o) => sum + Number(o.total_amount_xof || 0), 0);
      const soldItemsValueXOF = subOrders
        .filter((s) => s.status !== 'cancelled')
        .reduce((sum, s) => sum + Number(s.eligible_amount_xof || 0), 0);
      const theoreticalCommissionsXOF = subOrders
        .filter((s) => s.status !== 'cancelled')
        .reduce((sum, s) => sum + Number(s.commission_amount_xof || 0), 0);

      const capturedCommissionsXOF = reservations
        .filter((r) => r.status === 'captured')
        .reduce((sum, r) => sum + Number(r.reserved_amount || 0), 0);
      const pendingCommissionsXOF = reservations
        .filter((r) => r.status === 'pending')
        .reduce((sum, r) => sum + Number(r.reserved_amount || 0), 0);

      const walletAvailableXOF = wallets.reduce((sum, w) => sum + Number(w.available_balance || 0), 0);
      const walletReservedXOF = wallets.reduce((sum, w) => sum + Number(w.reserved_balance || 0), 0);
      const confirmedTopupsXOF = txs
        .filter((t) => t.transaction_type === 'topup')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      // Agrégation journalière pour les graphiques
      const dailyMap = new Map<string, TimeSeriesPoint>();
      for (const o of periodOrders) {
        const day = o.created_at.slice(0, 10);
        const cur = dailyMap.get(day) || { label: day.slice(5), orders: 0, salesXOF: 0, commissionsXOF: 0 };
        cur.orders += 1;
        cur.salesXOF += Number(o.total_amount_xof || 0);
        dailyMap.set(day, cur);
      }
      for (const s of subOrders) {
        if (s.status === 'cancelled') continue;
        const day = s.created_at.slice(0, 10);
        const cur = dailyMap.get(day) || { label: day.slice(5), orders: 0, salesXOF: 0, commissionsXOF: 0 };
        cur.commissionsXOF += Number(s.commission_amount_xof || 0);
        dailyMap.set(day, cur);
      }

      const catMap = new Map<string, CategoryDistributionPoint>();
      for (const p of products) {
        const catObj = Array.isArray(p.category) ? p.category[0] : p.category;
        const catName = (catObj as { name?: string } | null)?.name || 'Non classé';
        const cur = catMap.get(catName) || { name: catName, valueXOF: 0, count: 0 };
        cur.count += 1;
        catMap.set(catName, cur);
      }

      return {
        isConnected: true,
        commercial: {
          totalOrders: periodOrders.length,
          ordersToday: orders.filter((o) => o.created_at >= startOfDay).length,
          ordersWeek: orders.filter((o) => o.created_at >= startOfWeek).length,
          ordersMonth: orders.filter((o) => o.created_at >= startOfMonth).length,
          publishedProducts: products.filter((p) => p.status === 'approved').length,
          pendingProducts: products.filter((p) => p.status === 'pending_approval').length,
          activeSellers: sellers.filter((s) => s.status === 'active' && s.is_active).length,
          newSellers: sellers.filter((s) => s.created_at >= startIso).length,
          pendingSellers: sellers.filter((s) => s.status === 'pending_approval').length,
          registeredBuyers: profiles.filter((p) => p.role === 'buyer').length,
          activeUsers: profiles.length,
          activeShops: sellers.filter((s) => s.status === 'active' && s.is_active).length,
          openDisputes: disputes.filter((d) => d.status === 'open' || d.status === 'under_review').length,
        },
        financial: {
          totalOrdersValueXOF,
          soldItemsValueXOF,
          theoreticalCommissionsXOF,
          capturedCommissionsXOF,
          pendingCommissionsXOF,
          totalWalletBalanceXOF: walletAvailableXOF + walletReservedXOF,
          walletAvailableXOF,
          walletReservedXOF,
          confirmedTopupsXOF,
          pendingTopupsCount: 0,
        },
        series: Array.from(dailyMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([, pt]) => pt),
        categoryBreakdown: Array.from(catMap.values()).sort((a, b) => b.count - a.count),
      };
    } catch {
      return EMPTY_METRICS;
    }
  },
};
