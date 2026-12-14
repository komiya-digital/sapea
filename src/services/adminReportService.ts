import { supabase } from '@/lib/supabase';

const isSupabaseConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

function toArray(data: unknown): any[] {
  return Array.isArray(data) ? data : [];
}

function inScope(dateStr: string | null | undefined, scopeStart: Date | null): boolean {
  if (!scopeStart) return true;
  if (!dateStr) return false;
  return new Date(dateStr).getTime() >= scopeStart.getTime();
}

export type ReportType =
  | 'period'
  | 'seller'
  | 'category'
  | 'commissions'
  | 'wallets'
  | 'topups'
  | 'disputes'
  | 'refunds'
  | 'audit';

export interface ReportRow {
  [key: string]: string | number | null;
}

export interface ReportData {
  rows: ReportRow[];
  columns: string[];
  title: string;
}

const REPORT_META: Record<ReportType, { title: string; columns: string[] }> = {
  period: { title: 'Ventes par période', columns: ['Période', 'Commandes', 'Valeur totale (FCFA)'] },
  seller: { title: 'Ventes par vendeur', columns: ['Vendeur', 'Commandes', 'Valeur des ventes (FCFA)', 'Commissions (FCFA)'] },
  category: { title: 'Ventes par catégorie', columns: ['Catégorie', 'Produits', 'Valeur totale (FCFA)'] },
  commissions: { title: 'Commissions par sous-commande', columns: ['Sous-commande', 'Vendeur', 'Éligible (FCFA)', 'Commission 12% (FCFA)'] },
  wallets: { title: 'Portefeuilles vendeurs', columns: ['Vendeur', 'Disponible (FCFA)', 'Réservé (FCFA)', 'Total (FCFA)'] },
  topups: { title: 'Recharges approuvées', columns: ['Vendeur', 'Montant (FCFA)', 'Date'] },
  disputes: { title: 'Litiges', columns: ['Litige', 'Motif', 'Statut', 'Date'] },
  refunds: { title: 'Remboursements', columns: ['Remboursement', 'Commande', 'Montant (FCFA)', 'Statut', 'Commission contre-passée', 'Date'] },
  audit: { title: 'Journal d’audit', columns: ['Action', 'Ressource', 'Admin', 'Date'] },
};

interface RawData {
  orders: any[];
  subOrders: any[];
  items: any[];
  products: any[];
  wallets: any[];
  topups: any[];
  disputes: any[];
  refunds: any[];
  auditLogs: any[];
}

async function fetchAll(): Promise<RawData> {
  const [ordersRes, subOrdersRes, itemsRes, productsRes, walletsRes, topupsRes, disputesRes, auditRes, refundsRes] = await Promise.all([
    supabase.from('orders').select('*'),
    supabase.from('sub_orders').select('*'),
    supabase.from('sub_order_items').select('*'),
    supabase.from('products').select('*'),
    supabase.from('seller_wallets').select('*'),
    supabase.from('wallet_topup_requests').select('*'),
    supabase.from('disputes').select('*'),
    supabase.from('audit_logs').select('*'),
    supabase.from('refunds').select('*'),
  ]);

  return {
    orders: toArray(ordersRes.data),
    subOrders: toArray(subOrdersRes.data),
    items: toArray(itemsRes.data),
    products: toArray(productsRes.data),
    wallets: toArray(walletsRes.data),
    topups: toArray(topupsRes.data),
    disputes: toArray(disputesRes.data),
    refunds: toArray(refundsRes.data),
    auditLogs: toArray(auditRes.data),
  };
}

// ---------- Builders ----------

function buildPeriodRows(scopeStart: Date | null, data: RawData): ReportRow[] {
  const byDay = new Map<string, { count: number; total: number }>();
  for (const o of data.orders) {
    if (!inScope(o.created_at, scopeStart)) continue;
    const day = String(o.created_at).slice(0, 10);
    const entry = byDay.get(day) || { count: 0, total: 0 };
    entry.count += 1;
    entry.total += Number(o.total_amount_xof || 0);
    byDay.set(day, entry);
  }
  return Array.from(byDay.entries())
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([day, e]) => ({ 'Période': day, 'Commandes': e.count, 'Valeur totale (FCFA)': e.total }));
}

function buildSellerRows(scopeStart: Date | null, data: RawData): ReportRow[] {
  const bySeller = new Map<string, { count: number; total: number; commission: number }>();
  for (const so of data.subOrders) {
    if (!inScope(so.created_at, scopeStart)) continue;
    const entry = bySeller.get(so.seller_id) || { count: 0, total: 0, commission: 0 };
    entry.count += 1;
    entry.total += Number(so.total_amount_xof || 0);
    entry.commission += Number(so.commission_amount_xof || 0);
    bySeller.set(so.seller_id, entry);
  }
  return Array.from(bySeller.entries()).map(([sellerId, e]) => ({
    'Vendeur': sellerId,
    'Commandes': e.count,
    'Valeur des ventes (FCFA)': e.total,
    'Commissions (FCFA)': e.commission,
  }));
}

function buildCategoryRows(data: RawData): ReportRow[] {
  const productById = new Map<string, any>();
  for (const p of data.products) productById.set(p.id, p);

  const byCategory = new Map<string, { count: number; total: number }>();
  for (const item of data.items) {
    const product = productById.get(item.product_id);
    if (!product) continue;
    const key = product.category_id || 'inconnu';
    const entry = byCategory.get(key) || { count: 0, total: 0 };
    entry.count += 1;
    entry.total += Number(item.total_price_xof || 0);
    byCategory.set(key, entry);
  }
  return Array.from(byCategory.entries()).map(([cat, e]) => ({
    'Catégorie': cat,
    'Produits': e.count,
    'Valeur totale (FCFA)': e.total,
  }));
}

function buildCommissionRows(scopeStart: Date | null, data: RawData): ReportRow[] {
  return data.subOrders
    .filter((so) => inScope(so.created_at, scopeStart))
    .map((so) => ({
      'Sous-commande': so.id,
      'Vendeur': so.seller_id,
      'Éligible (FCFA)': Number(so.eligible_amount_xof || 0),
      'Commission 12% (FCFA)': Number(so.commission_amount_xof || 0),
    }));
}

function buildWalletRows(wallets: any[]): ReportRow[] {
  return wallets.map((w) => ({
    'Vendeur': w.seller_id,
    'Disponible (FCFA)': Number(w.available_balance || 0),
    'Réservé (FCFA)': Number(w.reserved_balance || 0),
    'Total (FCFA)': Number(w.available_balance || 0) + Number(w.reserved_balance || 0),
  }));
}

function buildTopupRows(scopeStart: Date | null, data: RawData): ReportRow[] {
  return data.topups
    .filter((t) => t.status === 'approved' && inScope(t.created_at, scopeStart))
    .map((t) => ({
      'Vendeur': t.seller_id,
      'Montant (FCFA)': Number(t.amount_xof || 0),
      'Date': String(t.created_at).slice(0, 10),
    }));
}

function buildDisputeRows(scopeStart: Date | null, data: RawData): ReportRow[] {
  return data.disputes
    .filter((d) => inScope(d.created_at, scopeStart))
    .map((d) => ({
      'Litige': d.id,
      'Motif': d.reason,
      'Statut': d.status,
      'Date': String(d.created_at).slice(0, 10),
    }));
}

function buildRefundRows(scopeStart: Date | null, data: RawData): ReportRow[] {
  return data.refunds
    .filter((r) => inScope(r.created_at, scopeStart))
    .map((r) => ({
      'Remboursement': r.id,
      'Commande': r.order_id,
      'Montant (FCFA)': Number(r.amount_xof || 0),
      'Statut': r.status,
      'Commission contre-passée': r.commission_reversed ? 'Oui' : 'Non',
      'Date': String(r.created_at).slice(0, 10),
    }));
}

function buildAuditRows(scopeStart: Date | null, data: RawData): ReportRow[] {
  return data.auditLogs
    .filter((a) => inScope(a.created_at, scopeStart))
    .map((a) => ({
      'Action': a.action,
      'Ressource': a.entity_name,
      'Admin': a.user_id || '—',
      'Date': String(a.created_at).slice(0, 10),
    }));
}

// ---------- Service ----------

export const adminReportService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async getReportData(reportType: ReportType, scopeStart: Date | null): Promise<ReportData> {
    if (!isSupabaseConfigured()) {
      return { rows: [], columns: REPORT_META[reportType].columns, title: REPORT_META[reportType].title };
    }
    try {
      const data = await fetchAll();
      let rows: ReportRow[] = [];
      switch (reportType) {
        case 'period':
          rows = buildPeriodRows(scopeStart, data);
          break;
        case 'seller':
          rows = buildSellerRows(scopeStart, data);
          break;
        case 'category':
          rows = buildCategoryRows(data);
          break;
        case 'commissions':
          rows = buildCommissionRows(scopeStart, data);
          break;
        case 'wallets':
          rows = buildWalletRows(data.wallets);
          break;
        case 'topups':
          rows = buildTopupRows(scopeStart, data);
          break;
        case 'disputes':
          rows = buildDisputeRows(scopeStart, data);
          break;
        case 'refunds':
          rows = buildRefundRows(scopeStart, data);
          break;
        case 'audit':
          rows = buildAuditRows(scopeStart, data);
          break;
      }
      return { rows, columns: REPORT_META[reportType].columns, title: REPORT_META[reportType].title };
    } catch (err) {
      return { rows: [], columns: REPORT_META[reportType].columns, title: REPORT_META[reportType].title };
    }
  },
};

export function toCSV(columns: string[], rows: ReportRow[]): string {
  const escape = (v: unknown): string => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.join(',')];
  for (const row of rows) {
    lines.push(columns.map((c) => escape(row[c])).join(','));
  }
  return lines.join('\n');
}
