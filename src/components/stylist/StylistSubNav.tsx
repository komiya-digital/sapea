import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export const StylistSubNav: React.FC = () => {
  const location = useLocation();

  const tabs = [
    {
      path: '/styliste-ia',
      label: 'Studio Expert ATELYA',
      icon: 'chat',
      exact: true,
    },
    {
      path: '/styliste-ia/personnel',
      label: 'Mon Styliste Personnel',
      icon: 'tune',
    },
    {
      path: '/styliste-ia/recommandations',
      label: 'Recommandations & Essayage',
      icon: 'auto_awesome',
    },
    {
      path: '/styliste-ia/tenues',
      label: 'Tenues Multiples & Comparateur',
      icon: 'style',
    },
  ];

  return (
    <div className="w-full bg-surface-container-lowest border-b border-surface-container px-margin-mobile sm:px-margin py-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-space-sm overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5">
          {tabs.map((tab) => {
            const isActive = tab.exact
              ? location.pathname === tab.path
              : location.pathname.startsWith(tab.path);
            return (
              <Link
                key={tab.path}
                to={tab.path}
                className={
                  isActive
                    ? 'inline-flex items-center gap-1.5 px-space-md py-1.5 rounded-full bg-primary text-on-primary font-label-md text-label-md font-bold shadow-sm whitespace-nowrap transition-all'
                    : 'inline-flex items-center gap-1.5 px-space-md py-1.5 rounded-full bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-label-md text-label-md whitespace-nowrap transition-all'
                }
              >
                <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
        <span className="hidden xl:inline-flex items-center gap-1 font-label-sm text-label-sm text-tertiary font-bold whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse" />
          Suite Styliste IA ATELYA
        </span>
      </div>
    </div>
  );
};
