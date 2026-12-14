import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SellerLayout } from '@/layouts/SellerLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { AdminPermissionGuard } from '@/components/common/AdminPermissionGuard';

import { HomePage } from '@/pages/public/HomePage';
import { CatalogPage } from '@/pages/public/CatalogPage';
import { ProductDetailPage } from '@/pages/public/ProductDetailPage';
import { CartPage } from '@/pages/public/CartPage';
import { StylistPage } from '@/pages/public/StylistPage';
import { StylistPersonalPage } from '@/pages/public/StylistPersonalPage';
import { StylistRecommendationsPage } from '@/pages/public/StylistRecommendationsPage';
import { StylistMultipleOutfitsPage } from '@/pages/public/StylistMultipleOutfitsPage';
import { BoutiquesPage } from '@/pages/public/BoutiquesPage';
import { ShopDetailPage } from '@/pages/public/ShopDetailPage';
import { CheckoutPage } from '@/pages/public/CheckoutPage';
import { OrderConfirmationPage } from '@/pages/public/OrderConfirmationPage';
import { OrderTrackingPage } from '@/pages/public/OrderTrackingPage';

import { SellerDashboardPage } from '@/pages/seller/SellerDashboardPage';
import { SellerProductsPage } from '@/pages/seller/SellerProductsPage';
import { SellerNewProductPage } from '@/pages/seller/SellerNewProductPage';
import { SellerOrdersPage } from '@/pages/seller/SellerOrdersPage';
import { SellerWalletPage } from '@/pages/seller/SellerWalletPage';

import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminSellersPage } from '@/pages/admin/AdminSellersPage';
import { AdminProductsPage } from '@/pages/admin/AdminProductsPage';
import { AdminWalletsPage } from '@/pages/admin/AdminWalletsPage';
import { AdminOrdersPage } from '@/pages/admin/AdminOrdersPage';
import { AdminCommissionsPage } from '@/pages/admin/AdminCommissionsPage';
import { AdminTransactionsPage } from '@/pages/admin/AdminTransactionsPage';
import { AdminAiModelLibraryPage } from '@/pages/admin/AdminAiModelLibraryPage';
import { AdminAiGenerationsPage } from '@/pages/admin/AdminAiGenerationsPage';
import { AdminStylistConfigPage } from '@/pages/admin/AdminStylistConfigPage';
import { AdminReviewsPage } from '@/pages/admin/AdminReviewsPage';
import { AdminSupportTicketsPage } from '@/pages/admin/AdminSupportTicketsPage';
import { AdminDisputesPage } from '@/pages/admin/AdminDisputesPage';
import { AdminNotificationsPage } from '@/pages/admin/AdminNotificationsPage';
import { AdminReportsPage } from '@/pages/admin/AdminReportsPage';
import { AdminAuditPage } from '@/pages/admin/AdminAuditPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';
import { AdminCategoriesPage } from '@/pages/admin/AdminCategoriesPage';
import { AdminShopsPage } from '@/pages/admin/AdminShopsPage';
import { AdminBuyersPage } from '@/pages/admin/AdminBuyersPage';
import { AdminBuyerDetailPage } from '@/pages/admin/AdminBuyerDetailPage';
import { AdminSellerDetailPage } from '@/pages/admin/AdminSellerDetailPage';
import { AdminOrderDetailPage } from '@/pages/admin/AdminOrderDetailPage';
import { AdminFinanceOverviewPage } from '@/pages/admin/AdminFinanceOverviewPage';
import { AdminRefundsPage } from '@/pages/admin/AdminRefundsPage';
import { AdminStudioIaPage } from '@/pages/admin/AdminStudioIaPage';
import { AdminAiHistoryPage } from '@/pages/admin/AdminAiHistoryPage';
import { AdminBannersPage } from '@/pages/admin/AdminBannersPage';
import { AdminCollectionsPage } from '@/pages/admin/AdminCollectionsPage';
import { AdminPromotionsPage } from '@/pages/admin/AdminPromotionsPage';
import { AdminCmsPage } from '@/pages/admin/AdminCmsPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminRolesPage } from '@/pages/admin/AdminRolesPage';

import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { SellerRegisterPage } from '@/pages/auth/SellerRegisterPage';

export const App: React.FC = () => {
  return (
    <Routes>
      {/* Routes Publiques & Acheteurs */}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="catalogue" element={<CatalogPage />} />
        <Route path="produit/:id" element={<ProductDetailPage />} />
        <Route path="panier" element={<CartPage />} />
        <Route path="styliste-ia" element={<StylistPage />} />
        <Route path="styliste-ia/personnel" element={<StylistPersonalPage />} />
        <Route path="styliste-ia/recommandations" element={<StylistRecommendationsPage />} />
        <Route path="styliste-ia/tenues" element={<StylistMultipleOutfitsPage />} />
        <Route path="boutiques" element={<BoutiquesPage />} />
        <Route path="boutique/:slug" element={<ShopDetailPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="commande/:id/confirmation" element={<OrderConfirmationPage />} />
        <Route path="mes-commandes" element={<OrderTrackingPage />} />
        <Route path="connexion" element={<LoginPage />} />
        <Route path="inscription" element={<RegisterPage />} />
        <Route path="vendeur/inscription" element={<SellerRegisterPage />} />
      </Route>

      {/* Routes Espace Vendeur ProtÃ©gÃ©es (RÃ´le 'seller' ou 'admin') */}
      <Route
        path="/vendeur"
        element={
          <ProtectedRoute allowedRoles={['seller', 'admin']}>
            <SellerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/vendeur/dashboard" replace />} />
        <Route path="dashboard" element={<SellerDashboardPage />} />
        <Route path="produits" element={<SellerProductsPage />} />
        <Route path="produits/nouveau" element={<SellerNewProductPage />} />
<Route path="commandes" element={<SellerOrdersPage />} />
        <Route path="portefeuille" element={<SellerWalletPage />} />
<Route path="parametres" element={<AdminPermissionGuard permission="settings.manage"><AdminSettingsPage /></AdminPermissionGuard>} />
      </Route>

      {/* Routes Espace Administrateur ProtÃ©gÃ©es (RÃ´le 'admin' + Permissions granulaires) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminPermissionGuard permission="dashboard.view"><AdminDashboardPage /></AdminPermissionGuard>} />
        <Route path="statistiques" element={<AdminPermissionGuard permission="dashboard.view"><AdminDashboardPage /></AdminPermissionGuard>} />

        {/* Gestion Commerciale */}
        <Route path="vendeurs" element={<AdminPermissionGuard permission="sellers.view"><AdminSellersPage /></AdminPermissionGuard>} />
        <Route path="vendeurs/:id" element={<AdminPermissionGuard permission="sellers.view"><AdminSellerDetailPage /></AdminPermissionGuard>} />
        <Route path="boutiques" element={<AdminPermissionGuard permission="shops.manage"><AdminShopsPage /></AdminPermissionGuard>} />
        <Route path="acheteurs" element={<AdminPermissionGuard permission="buyers.view"><AdminBuyersPage /></AdminPermissionGuard>} />
        <Route path="acheteurs/:id" element={<AdminPermissionGuard permission="buyers.view"><AdminBuyerDetailPage /></AdminPermissionGuard>} />
        <Route path="produits" element={<AdminPermissionGuard permission="products.view"><AdminProductsPage /></AdminPermissionGuard>} />
<Route path="categories" element={<AdminPermissionGuard permission="categories.manage"><AdminCategoriesPage /></AdminPermissionGuard>} />
        <Route path="commandes" element={<AdminPermissionGuard permission="orders.view"><AdminOrdersPage /></AdminPermissionGuard>} />
        <Route path="commandes/:id" element={<AdminPermissionGuard permission="orders.view"><AdminOrderDetailPage /></AdminPermissionGuard>} />

        {/* Finances */}
        <Route path="finances" element={<AdminPermissionGuard permission="finance.view"><AdminFinanceOverviewPage /></AdminPermissionGuard>} />
<Route path="commissions" element={<AdminPermissionGuard permission="finance.view"><AdminCommissionsPage /></AdminPermissionGuard>} />
        <Route path="wallets" element={<AdminPermissionGuard permission="finance.view"><AdminWalletsPage /></AdminPermissionGuard>} />
        <Route path="recharges" element={<AdminPermissionGuard permission="finance.manage"><AdminWalletsPage /></AdminPermissionGuard>} />
<Route path="transactions" element={<AdminPermissionGuard permission="finance.view"><AdminTransactionsPage /></AdminPermissionGuard>} />
<Route path="remboursements" element={<AdminPermissionGuard permission="finance.view"><AdminRefundsPage /></AdminPermissionGuard>} />
<Route path="rapports-financiers" element={<AdminPermissionGuard permission="finance.view"><AdminReportsPage /></AdminPermissionGuard>} />

        {/* Intelligence Artificielle */}
        <Route path="studio-ia" element={<AdminPermissionGuard permission="ai.manage"><AdminStudioIaPage /></AdminPermissionGuard>} />
<Route path="mannequins-ia" element={<AdminPermissionGuard permission="ai.manage"><AdminAiModelLibraryPage /></AdminPermissionGuard>} />
<Route path="generations-ia" element={<AdminPermissionGuard permission="ai.manage"><AdminAiGenerationsPage /></AdminPermissionGuard>} />
<Route path="styliste-ia" element={<AdminPermissionGuard permission="ai.manage"><AdminStylistConfigPage /></AdminPermissionGuard>} />
        <Route path="historique-ia" element={<AdminPermissionGuard permission="ai.manage"><AdminAiHistoryPage /></AdminPermissionGuard>} />

        {/* ModÃ©ration & Support */}
<Route path="avis" element={<AdminPermissionGuard permission="support.manage"><AdminReviewsPage /></AdminPermissionGuard>} />
<Route path="reclamations" element={<AdminPermissionGuard permission="support.manage"><AdminSupportTicketsPage /></AdminPermissionGuard>} />
<Route path="litiges" element={<AdminPermissionGuard permission="support.manage"><AdminDisputesPage /></AdminPermissionGuard>} />

        {/* Marketing & Contenus */}
        <Route path="bannieres" element={<AdminPermissionGuard permission="marketing.manage"><AdminBannersPage /></AdminPermissionGuard>} />
        <Route path="collections" element={<AdminPermissionGuard permission="marketing.manage"><AdminCollectionsPage /></AdminPermissionGuard>} />
        <Route path="promotions" element={<AdminPermissionGuard permission="marketing.manage"><AdminPromotionsPage /></AdminPermissionGuard>} />
<Route path="notifications" element={<AdminPermissionGuard permission="marketing.manage"><AdminNotificationsPage /></AdminPermissionGuard>} />
        <Route path="cms" element={<AdminPermissionGuard permission="marketing.manage"><AdminCmsPage /></AdminPermissionGuard>} />

        {/* Administration */}
        <Route path="utilisateurs" element={<AdminPermissionGuard permission="admin.users.manage"><AdminUsersPage /></AdminPermissionGuard>} />
        <Route path="roles" element={<AdminPermissionGuard permission="admin.roles.manage"><AdminRolesPage /></AdminPermissionGuard>} />
<Route path="audit" element={<AdminPermissionGuard permission="audit.view"><AdminAuditPage /></AdminPermissionGuard>} />
<Route path="parametres" element={<AdminPermissionGuard permission="settings.manage"><AdminSettingsPage /></AdminPermissionGuard>} />
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
