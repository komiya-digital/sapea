import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ABIDJAN_COMMUNES } from '@/lib/constants';
import { useAuth } from '@/context/AuthContext';

export const SellerRegisterPage: React.FC = () => {
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [commune, setCommune] = useState('Adjamé');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const { error } = await signUp(email, password, shopName, 'seller');
      if (error) {
        setErrorMsg(error.message);
      } else {
        navigate('/vendeur/dashboard');
      }
    } catch {
      setErrorMsg('Une erreur inattendue est survenue.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Card className="p-6 sm:p-10 bg-white border border-sapea-charcoal-light/15 shadow-sapea-card space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-sapea-orange-light text-sapea-orange-dark rounded-full flex items-center justify-center mx-auto">
            <Store className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-sapea-charcoal">
            Ouvrir une Boutique sur SAPÉA
          </h1>
          <p className="text-xs sm:text-sm text-sapea-charcoal-muted max-w-md mx-auto">
            Vendez directement à des milliers de clients ivoiriens. Commission transparente de 12% sur les articles vendus.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-600 rounded-sapea text-xs font-heading font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
              Nom de la boutique ou marque
            </label>
            <input
              type="text"
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="Ex : Kaba Confections & Wax"
              className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                Commune d'implantation
              </label>
              <select
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:outline-none focus:border-sapea-green-primary"
              >
                {ABIDJAN_COMMUNES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                Numéro WhatsApp Pro
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+225 07 00 00 00 00"
                className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
              Adresse email professionnelle
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@maboutique.ci"
              className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
            />
          </div>

          <div>
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
            />
          </div>

          {/* KYC ID upload notice */}
          <div className="p-3.5 bg-sapea-cream rounded-sapea border border-sapea-charcoal-light/20 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-heading font-bold text-sapea-green-deep">
              <ShieldCheck className="w-4 h-4 text-sapea-green-primary" />
              <span>Vérification d'identité KYC obligatoire</span>
            </div>
            <p className="text-[11px] text-sapea-charcoal-muted">
              Une copie de votre CNI ou passeport vous sera demandée dans l'espace vendeur avant la mise en ligne des premiers produits.
            </p>
          </div>

          <Button
            variant="secondary"
            size="lg"
            type="submit"
            isLoading={isLoading}
            className="w-full font-heading font-bold shadow-md"
          >
            Créer ma Boutique Marchand
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </form>

        <div className="pt-4 border-t border-sapea-charcoal-light/10 text-center text-xs text-sapea-charcoal-muted">
          Vous avez déjà une boutique ?{' '}
          <Link to="/connexion" className="text-sapea-green-primary hover:underline font-bold">
            Se connecter à l'espace vendeur
          </Link>
        </div>
      </Card>
    </div>
  );
};
