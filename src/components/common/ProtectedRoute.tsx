import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types/models';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, profile, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sapea-cream">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-sapea-green-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-heading font-semibold text-sapea-charcoal-muted">
            Vérification sécurisée des accès...
          </p>
        </div>
      </div>
    );
  }

  // Si non connecté, redirection vers la page de connexion
  if (!user) {
    return <Navigate to="/connexion" state={{ from: location }} replace />;
  }

  // Si un rôle spécifique est requis
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = profile?.role || 'buyer';
    const isAuthorized = allowedRoles.includes(userRole);

    if (!isAuthorized) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-sapea-cream px-4">
          <div className="max-w-md w-full bg-white p-6 rounded-sapea-card shadow-sapea-card text-center space-y-4">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
              ⛔
            </div>
            <h1 className="text-lg font-heading font-bold text-sapea-charcoal">
              Accès Non Autorisé
            </h1>
            <p className="text-xs text-sapea-charcoal-muted leading-relaxed">
              Votre compte actuel n'a pas les droits suffisants pour accéder à cet espace.
            </p>
            <div className="pt-2">
              <Navigate to="/" replace />
            </div>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
};
