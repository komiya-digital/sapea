import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';

export const RegisterPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const { error } = await signUp(email, password, fullName, 'buyer');
      if (error) {
        setErrorMsg(error.message || 'Erreur lors de la création du compte.');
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
            Créer un Compte Acheteur
          </h1>
          <p className="text-xs text-sapea-charcoal-muted">
            Rejoignez SAPÉA pour commander en toute simplicité et profiter du Styliste IA.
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
              Nom complet
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Kouassi Jean"
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
              />
              <User className="absolute left-3 top-3 h-4 w-4 text-sapea-charcoal-muted" />
            </div>
          </div>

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
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1.5">
              Mot de passe
            </label>
            <div className="relative">
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
              />
              <Lock className="absolute left-3 top-3 h-4 w-4 text-sapea-charcoal-muted" />
            </div>
          </div>

          <Button variant="primary" size="md" type="submit" isLoading={isLoading} className="w-full font-heading font-bold">
            S'inscrire
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </form>

        <div className="pt-4 border-t border-sapea-charcoal-light/10 text-center text-xs text-sapea-charcoal-muted">
          Vous avez déjà un compte ?{' '}
          <Link to="/connexion" className="text-sapea-green-primary hover:underline font-bold">
            Se connecter
          </Link>
        </div>
      </Card>
    </div>
  );
};
