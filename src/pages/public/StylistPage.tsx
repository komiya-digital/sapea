import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatFCFA } from '@/lib/utils';

export const StylistPage: React.FC = () => {
  const [occasion, setOccasion] = useState('Travail & Bureau');
  const [budget, setBudget] = useState(30000);
  const [gender, setGender] = useState('femme');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLooks, setGeneratedLooks] = useState<boolean>(false);

  const occasionsList = [
    'Travail & Bureau',
    'Mariage / Grande Cérémonie',
    'Sortie & Cocktail',
    'Casual Week-end',
    'Culte & Événement Familial',
  ];

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedLooks(true);
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header ATELYA */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <Badge variant="teal" size="md" className="gap-1.5 py-1 px-3">
          <Sparkles className="w-3.5 h-3.5 text-sapea-teal" />
          Moteur Styliste IA ATELYA
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-sapea-charcoal">
          Ton Styliste Personnel à Abidjan
        </h1>
        <p className="text-sm sm:text-base text-sapea-charcoal-muted">
          Donne-nous ton événement et ton budget maximum en FCFA. ATELYA compose des tenues complètes issues strictement des boutiques réelles de SAPÉA.
        </p>
      </div>

      {/* Interactive Form */}
      <Card className="max-w-2xl mx-auto p-6 sm:p-8 bg-white border border-sapea-teal/30 shadow-sapea-float space-y-6">
        {/* Gender Selection */}
        <div>
          <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-2">Pour qui ?</label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Femme', value: 'femme' },
              { label: 'Homme', value: 'homme' },
            ].map((g) => (
              <button
                key={g.value}
                onClick={() => setGender(g.value)}
                className={`py-2.5 px-4 rounded-sapea text-xs font-heading font-bold border transition-all ${
                  gender === g.value
                    ? 'bg-sapea-teal text-white border-sapea-teal shadow-sm'
                    : 'border-sapea-charcoal-light/25 text-sapea-charcoal hover:bg-sapea-cream'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Occasion */}
        <div>
          <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-2">Quelle est l’occasion ?</label>
          <div className="flex flex-wrap gap-2">
            {occasionsList.map((occ) => (
              <button
                key={occ}
                onClick={() => setOccasion(occ)}
                className={`text-xs px-3 py-2 rounded-full border transition-all ${
                  occasion === occ
                    ? 'bg-sapea-green-primary text-white border-sapea-green-primary font-bold shadow-xs'
                    : 'border-sapea-charcoal-light/25 text-sapea-charcoal hover:bg-sapea-cream'
                }`}
              >
                {occ}
              </button>
            ))}
          </div>
        </div>

        {/* Budget Slider */}
        <div>
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-heading font-bold text-sapea-charcoal">Budget maximum :</span>
            <span className="font-extrabold text-base text-sapea-green-primary">{formatFCFA(budget)}</span>
          </div>
          <input
            type="range"
            min="15000"
            max="100000"
            step="5000"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-sapea-teal"
          />
          <div className="flex justify-between text-[10px] text-sapea-charcoal-muted mt-1">
            <span>15 000 FCFA</span>
            <span>50 000 FCFA</span>
            <span>100 000 FCFA</span>
          </div>
        </div>

        <Button
          variant="teal"
          size="lg"
          onClick={handleGenerate}
          isLoading={isGenerating}
          className="w-full font-heading font-bold shadow-md"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Générer mes 3 Looks Personnalisés
        </Button>
      </Card>

      {/* Generated Looks Results (Essentiel, Équilibré, Signature) */}
      {generatedLooks && (
        <section className="space-y-6 pt-4 animate-fade-in">
          <div className="text-center">
            <h2 className="text-2xl font-heading font-bold text-sapea-charcoal">
              3 Tenues Recommandées pour « {occasion} »
            </h2>
            <p className="text-xs text-sapea-charcoal-muted mt-1">
              Tous les articles sont en stock chez les commerçants de Cocody et Treichville.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Look 1: Essentiel */}
            <Card className="p-5 bg-white border border-sapea-charcoal-light/15 space-y-4">
              <div className="flex justify-between items-start">
                <Badge variant="green" size="sm">PALIER ESSENTIEL</Badge>
                <span className="text-xs font-bold text-sapea-green-deep">Économie : 8 500 FCFA</span>
              </div>
              <h3 className="font-heading font-bold text-base text-sapea-charcoal">Sobre & Épuré Quotidien</h3>
              <p className="text-xs text-sapea-charcoal-muted italic">
                « Un look minimaliste parfait pour enchaîner réunions et rendez-vous sans compromis sur le confort. »
              </p>
              <div className="pt-2 border-t border-sapea-charcoal-light/10 flex justify-between items-baseline">
                <span className="text-xs text-sapea-charcoal-muted">Total tenue :</span>
                <span className="font-heading font-extrabold text-lg text-sapea-charcoal">
                  {formatFCFA(21500)}
                </span>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                Voir les 3 pièces du look
              </Button>
            </Card>

            {/* Look 2: Équilibré */}
            <Card className="p-5 bg-white border-2 border-sapea-teal shadow-sapea-float space-y-4">
              <div className="flex justify-between items-start">
                <Badge variant="teal" size="sm">PALIER ÉQUILIBRÉ ★</Badge>
                <span className="text-xs font-bold text-sapea-teal-dark">Recommandé</span>
              </div>
              <h3 className="font-heading font-bold text-base text-sapea-charcoal">Élégance Moderne Ivoirienne</h3>
              <p className="text-xs text-sapea-charcoal-muted italic">
                « L'équilibre parfait entre lin texturé et touches contemporaines pour capter la lumière avec discrétion. »
              </p>
              <div className="pt-2 border-t border-sapea-charcoal-light/10 flex justify-between items-baseline">
                <span className="text-xs text-sapea-charcoal-muted">Total tenue :</span>
                <span className="font-heading font-extrabold text-lg text-sapea-teal-dark">
                  {formatFCFA(27000)}
                </span>
              </div>
              <Button variant="teal" size="sm" className="w-full">
                Voir les 3 pièces du look
              </Button>
            </Card>

            {/* Look 3: Signature */}
            <Card className="p-5 bg-white border border-sapea-charcoal-light/15 space-y-4">
              <div className="flex justify-between items-start">
                <Badge variant="orange" size="sm">PALIER SIGNATURE</Badge>
                <span className="text-xs font-bold text-sapea-orange-dark">Créateur Local</span>
              </div>
              <h3 className="font-heading font-bold text-base text-sapea-charcoal">Éclat Habillé & Solennel</h3>
              <p className="text-xs text-sapea-charcoal-muted italic">
                « Confection artisanale haut de gamme pour marquer les esprits lors des grands moments. »
              </p>
              <div className="pt-2 border-t border-sapea-charcoal-light/10 flex justify-between items-baseline">
                <span className="text-xs text-sapea-charcoal-muted">Total tenue :</span>
                <span className="font-heading font-extrabold text-lg text-sapea-charcoal">
                  {formatFCFA(29500)}
                </span>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                Voir les 3 pièces du look
              </Button>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
};
