import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { MobileNav } from '@/components/common/MobileNav';

export const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body-md antialiased selection:bg-primary-fixed">
      <Header />
      <main className="w-full bg-surface flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
};
