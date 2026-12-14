import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-surface-container-low text-on-surface mt-space-xl pt-space-xl pb-24 md:pb-space-lg">
      <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-space-lg mb-space-xl">
          {/* Colonne 1 : Brand */}
          <div className="flex flex-col gap-space-sm">
            <div className="flex items-center gap-space-xs">
              <span className="font-headline-md text-headline-md text-primary font-bold">SAPÉA</span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              La marketplace officielle de mode familiale en Côte d&apos;Ivoire. Le meilleur de Treichville, Cocody, Adjamé et de nos créateurs locaux avec conseil personnalisé par styliste IA.
            </p>
            <div className="flex items-center gap-space-xs pt-space-xs flex-wrap">
              <span className="font-label-sm text-label-sm bg-primary-container text-on-primary-container px-space-sm py-1 rounded-full">
                Paiement sécurisé Wave
              </span>
              <span className="font-label-sm text-label-sm bg-surface-container-high text-on-surface-variant px-space-sm py-1 rounded-full">
                Orange Money
              </span>
            </div>
          </div>

          {/* Colonne 2 : Collections & Rayons */}
          <div className="flex flex-col gap-space-sm">
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
              Collections &amp; Rayons
            </span>
            <ul className="flex flex-col gap-space-xs font-body-md text-body-md text-on-surface-variant">
              <li>
                <Link to="/catalogue?gender=femme" className="hover:text-primary transition-colors">
                  Mode Femme &amp; Robes Wax
                </Link>
              </li>
              <li>
                <Link to="/catalogue?gender=homme" className="hover:text-primary transition-colors">
                  Chemises &amp; Costumes Homme
                </Link>
              </li>
              <li>
                <Link to="/catalogue?gender=famille" className="hover:text-primary transition-colors">
                  Ensemble &amp; Mode Enfants
                </Link>
              </li>
              <li>
                <Link to="/boutiques" className="hover:text-primary transition-colors">
                  Boutiques d&apos;Adjamé &amp; Treichville
                </Link>
              </li>
              <li>
                <Link to="/styliste-ia" className="hover:text-primary transition-colors">
                  Consultation Styliste IA
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Espace Vendeurs */}
          <div className="flex flex-col gap-space-sm">
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
              Espace Vendeurs
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Rejoignez plus de 450 créateurs ivoiriens. Commission claire à 12%, versement direct par Wave et validation sous 24h.
            </p>
            <Link
              to="/vendeur/inscription"
              className="inline-flex items-center justify-center font-label-md text-label-md bg-primary text-on-primary px-space-md py-space-sm rounded-lg hover:bg-primary-container transition-colors"
            >
              Ouvrir ma boutique SAPÉA
            </Link>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Accompagnement photos &amp; catalogue inclus
            </span>
          </div>

          {/* Colonne 4 : Service Client & Contact */}
          <div className="flex flex-col gap-space-sm">
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
              Service Client &amp; Contact
            </span>
            <div className="flex items-center gap-space-xs text-on-surface-variant font-body-md text-body-md">
              <span className="material-symbols-outlined text-[18px] text-primary">call</span>
              <span>+225 07 00 00 00 00</span>
            </div>
            <div className="flex items-center gap-space-xs text-on-surface-variant font-body-md text-body-md">
              <span className="material-symbols-outlined text-[18px] text-primary">mail</span>
              <span>support@sapea.ci</span>
            </div>
            <div className="flex items-center gap-space-xs text-on-surface-variant font-body-md text-body-md">
              <span className="material-symbols-outlined text-[18px] text-primary">location_on</span>
              <span>Abidjan, Côte d&apos;Ivoire</span>
            </div>
            <div className="flex items-center gap-space-sm pt-space-xs">
              <a
                href="#share"
                onClick={(e) => e.preventDefault()}
                className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">share</span>
              </a>
              <a
                href="#forum"
                onClick={(e) => e.preventDefault()}
                className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">forum</span>
              </a>
              <a
                href="#campaign"
                onClick={(e) => e.preventDefault()}
                className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">campaign</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-space-md border-t border-outline-variant/20 flex flex-col md:flex-row items-center justify-between gap-space-sm font-body-sm text-body-sm text-on-surface-variant">
          <p>
            © 2025 SAPÉA Marketplace. Tous droits réservés. Conçu avec fierté pour les familles d&apos;Abidjan et de Côte d&apos;Ivoire.
          </p>
          <div className="flex items-center gap-space-md">
            <Link to="/conditions" className="hover:text-primary transition-colors">
              Conditions Générales
            </Link>
            <Link to="/confidentialite" className="hover:text-primary transition-colors">
              Protection des données
            </Link>
            <Link to="/mentions-legales" className="hover:text-primary transition-colors">
              Mentions Légales
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
