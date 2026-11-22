import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SellerLayout } from '@/layouts/SellerLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';

import { HomePage } from '@/pages/public/HomePage';
import { CatalogPage } from '@/pages/public/CatalogPage';
import { ProductDetailPage } from '@/pages/public/ProductDetailPage';
import { CartPage } from '@/pages/public/CartPage';
import { StylistPage } from '@/pages/public/StylistPage';

import { SellerDashboardPage } from '@/pages/seller/SellerDashboardPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';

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
        <Route path="boutiques" element={<CatalogPage />} />
        <Route path="connexion" element={<LoginPage />} />
        <Route path="inscription" element={<RegisterPage />} />
        <Route path="vendeur/inscription" element={<SellerRegisterPage />} />
      </Route>

      {/* Routes Espace Vendeur Protégées (Rôle 'seller' ou 'admin') */}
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
        <Route path="produits" element={<SellerDashboardPage />} />
        <Route path="commandes" element={<SellerDashboardPage />} />
        <Route path="portefeuille" element={<SellerDashboardPage />} />
        <Route path="parametres" element={<SellerDashboardPage />} />
      </Route>

      {/* Routes Espace Administrateur Protégées (Rôle 'admin' uniquement) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="vendeurs" element={<AdminDashboardPage />} />
        <Route path="produits" element={<AdminDashboardPage />} />
        <Route path="utilisateurs" element={<AdminDashboardPage />} />
        <Route path="wallets" element={<AdminDashboardPage />} />
        <Route path="parametres" element={<AdminDashboardPage />} />
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
