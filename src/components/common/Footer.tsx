import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, PhoneCall, Mail, MapPin } from 'lucide-react';
import { APP_CONFIG, ABIDJAN_COMMUNES } from '@/lib/constants';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-sapea-charcoal text-white mt-16 pt-12 pb-24 md:pb-12 border-t-4 border-sapea-green-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          {/* Brand & Slogan */}
          <div className="space-y-4">
            <img src="/logo.svg" alt="SAPÉA" className="h-10 w-auto brightness-0 invert" />
            <p className="text-sapea-cream-dim text-sm italic">
              « {APP_CONFIG.tagline} »
            </p>
            <p className="text-xs text-sapea-cream-dim leading-relaxed">
              La première marketplace ivoirienne combinant la mode de créateurs et des grands marchés locaux avec un styliste personnel propulsé par l'IA.
            </p>
            {/* Wave / Mobile Money badges */}
            <div className="pt-2">
              <span className="text-[11px] font-heading text-sapea-orange block mb-1">Règlements sécurisés directs :</span>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-sapea-wave-bg text-sapea-wave-blue text-[10px] font-bold px-2 py-0.5 rounded">Wave</span>
                <span className="bg-orange-500/20 text-orange-400 text-[10px] font-bold px-2 py-0.5 rounded">Orange Money</span>
                <span className="bg-yellow-500/20 text-yellow-400 text-[10px] font-bold px-2 py-0.5 rounded">MTN Moov</span>
                <span className="bg-white/10 text-white text-[10px] font-bold px-2 py-0.5 rounded">Cash à livraison</span>
              </div>
            </div>
          </div>

          {/* Navigation Rapide */}
          <div>
            <h4 className="font-heading font-semibold text-sm tracking-wider uppercase text-sapea-green-light mb-3">
              Marketplace
            </h4>
            <ul className="space-y-2 text-xs text-sapea-cream-dim">
              <li><Link to="/catalogue?gender=femme" className="hover:text-white transition-colors">Mode Femme</Link></li>
              <li><Link to="/catalogue?gender=homme" className="hover:text-white transition-colors">Mode Homme</Link></li>
              <li><Link to="/catalogue?gender=enfant" className="hover:text-white transition-colors">Enfants & Bébés</Link></li>
              <li><Link to="/catalogue?category=createurs" className="hover:text-white transition-colors">Créateurs Ivoiriens</Link></li>
              <li><Link to="/boutiques" className="hover:text-white transition-colors">Boutiques d'Abidjan</Link></li>
              <li><Link to="/styliste-ia" className="hover:text-sapea-teal transition-colors flex items-center gap-1 text-sapea-teal">Styliste IA ATELYA ★</Link></li>
            </ul>
          </div>

          {/* Espace Marchand & Confiance */}
          <div>
            <h4 className="font-heading font-semibold text-sm tracking-wider uppercase text-sapea-orange mb-3">
              Vendeurs & Partenaires
            </h4>
            <ul className="space-y-2 text-xs text-sapea-cream-dim">
              <li><Link to="/vendeur/inscription" className="hover:text-white transition-colors">Ouvrir ma boutique</Link></li>
              <li><Link to="/vendeur/dashboard" className="hover:text-white transition-colors">Espace Commerçant</Link></li>
              <li><span className="text-sapea-cream-dim/70">Commission transparente : 12%</span></li>
              <li><span className="text-sapea-cream-dim/70">Paiement direct sans intermédiaire</span></li>
              <li className="pt-2 flex items-center gap-1.5 text-xs text-sapea-green-light">
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                <span>Marchands 100% vérifiés KYC</span>
              </li>
            </ul>
          </div>

          {/* Zones de Livraison & Contact */}
          <div>
            <h4 className="font-heading font-semibold text-sm tracking-wider uppercase text-white mb-3">
              Livraison à Abidjan
            </h4>
            <div className="flex flex-wrap gap-1 mb-4 text-[11px] text-sapea-cream-dim">
              {ABIDJAN_COMMUNES.slice(0, 6).map((c) => (
                <span key={c} className="bg-white/5 px-2 py-0.5 rounded">{c}</span>
              ))}
              <span className="text-sapea-orange text-[10px] self-center">+ autres communes</span>
            </div>
            <div className="space-y-1.5 text-xs text-sapea-cream-dim">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-sapea-green-light" />
                <span>{APP_CONFIG.supportPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-sapea-orange" />
                <span>{APP_CONFIG.supportEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-sapea-teal" />
                <span>Abidjan, Côte d'Ivoire</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-sapea-cream-dim/60 gap-3">
          <p>© {new Date().getFullYear()} SAPÉA Marketplace. Tous droits réservés.</p>
          <div className="flex gap-4">
            <Link to="/conditions" className="hover:underline">Conditions d'Utilisation</Link>
            <Link to="/confidentialite" className="hover:underline">Politique de Confidentialité</Link>
            <Link to="/mentions-legales" className="hover:underline">Mentions Légales</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
