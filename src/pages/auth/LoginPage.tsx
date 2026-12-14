import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const { error } = await signIn(email, password);
      if (error) {
        setErrorMsg(error.message || 'Identifiants incorrects.');
      } else {
        navigate('/');
      }
    } catch {
      setErrorMsg('Une erreur inattendue est survenue.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md p-6 sm:p-8 bg-white border border-sapea-charcoal-light/15 shadow-sapea-card space-y-6 animate-sapea-fade-up">
        <div className="text-center space-y-2">
          <img src="/logo.svg" alt="SAPÉA" className="h-9 mx-auto transition-transform duration-300 hover:scale-105" />
          <h1 className="text-xl sm:text-2xl font-heading font-extrabold text-sapea-charcoal">
            Connexion à SAPÉA
          </h1>
          <p className="text-xs text-sapea-charcoal-muted">
            Accédez à vos commandes, vos favoris et votre espace personnel.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-600 rounded-sapea text-xs font-heading font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1.5">
              Adresse email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemple@domaine.ci"
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
              />
              <Mail className="absolute left-3 top-3 h-4 w-4 text-sapea-charcoal-muted" />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-heading font-bold text-sapea-charcoal">
                Mot de passe
              </label>
              <Link to="/mot-de-passe-oublie" className="text-[11px] text-sapea-orange hover:underline font-heading font-semibold">
                Oublié ?
              </Link>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
              />
              <Lock className="absolute left-3 top-3 h-4 w-4 text-sapea-charcoal-muted" />
            </div>
          </div>

          <Button variant="primary" size="md" type="submit" isLoading={isLoading} className="w-full font-heading font-bold">
            Se Connecter
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </form>

        <div className="pt-4 border-t border-sapea-charcoal-light/10 text-center space-y-2 text-xs">
          <p className="text-sapea-charcoal-muted">
            Pas encore de compte ?{' '}
            <Link to="/inscription" className="text-sapea-green-primary hover:underline font-bold">
              Créer un compte acheteur
            </Link>
          </p>
          <p className="text-sapea-charcoal-muted">
            Commerçant ou créateur ?{' '}
            <Link to="/vendeur/inscription" className="text-sapea-orange hover:underline font-bold">
              Ouvrir une boutique vendeur
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};
