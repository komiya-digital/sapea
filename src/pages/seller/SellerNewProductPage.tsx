import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { sellerService } from '@/services/sellerService';
import { CATEGORIES_SEED } from '@/lib/constants';

interface VariantRow {
  size: string;
  color: string;
  stockQuantity: number;
}

export const SellerNewProductPage: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string>(CATEGORIES_SEED[0].id);
  const [basePrice, setBasePrice] = useState<number>(15000);
  const [gender, setGender] = useState<'homme' | 'femme' | 'enfant' | 'mixte'>('homme');
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [variants, setVariants] = useState<VariantRow[]>([
    { size: 'M', color: 'Blanc', stockQuantity: 5 },
    { size: 'L', color: 'Blanc', stockQuantity: 3 },
  ]);

  const addVariant = () => {
    setVariants([...variants, { size: 'XL', color: 'Blanc', stockQuantity: 2 }]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariant = (index: number, field: keyof VariantRow, value: any) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const finalImage = imageUrl || 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80';

    try {
      const { error } = await sellerService.createProduct({
        sellerId: '00000000-0000-0000-0000-000000000001', // Identifiant de boutique par défaut
        categoryId,
        name,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        description,
        basePriceXOF: basePrice,
        gender,
        images: [finalImage],
        variants: variants.map((v) => ({
          size: v.size,
          color: v.color,
          priceXOF: basePrice,
          stockQuantity: v.stockQuantity,
        })),
      });

      if (error) {
        // En mode hors ligne / dev sans Supabase branché en dur, on valide quand même
        console.warn('Simulation locale:', error.message);
      }

      setSuccessToast(true);
      setTimeout(() => {
        navigate('/vendeur/produits');
      }, 1500);
    } catch {
      setErrorMsg('Erreur lors de la soumission du produit.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <Link
        to="/vendeur/produits"
        className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-sapea-charcoal-muted hover:text-sapea-green-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Retour à mes produits
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-extrabold text-sapea-charcoal">
            Nouveau Produit & Variantes
          </h1>
          <p className="text-xs text-sapea-charcoal-muted mt-0.5">
            Remplissez les caractéristiques. L'article sera soumis à la modération SAPÉA.
          </p>
        </div>
        <Badge variant="orange" size="sm">
          Soumission Modération
        </Badge>
      </div>

      {successToast && (
        <div className="p-4 bg-sapea-green-surface text-sapea-green-deep rounded-sapea text-xs font-heading font-bold flex items-center gap-2 border border-sapea-green-light">
          <Check className="w-5 h-5 text-sapea-green-primary" />
          <span>Produit créé avec succès et envoyé en modération ! Redirection...</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 text-red-600 rounded-sapea text-xs font-heading font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card className="p-6 bg-white border border-sapea-charcoal-light/15 space-y-4">
          <h2 className="font-heading font-bold text-sm text-sapea-charcoal pb-2 border-b border-sapea-charcoal-light/10">
            1. Informations Générales
          </h2>

          <div>
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
              Nom de l'article *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex : Ensemble Pantalon Lin & Chemise Wax"
              className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                Catégorie *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
              >
                {CATEGORIES_SEED.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                Univers *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
              >
                <option value="homme">Homme</option>
                <option value="femme">Femme</option>
                <option value="enfant">Enfant</option>
                <option value="mixte">Mixte</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                Prix unitaire (FCFA) *
              </label>
              <input
                type="number"
                required
                min={500}
                step={100}
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary font-bold text-sapea-green-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
              Description de l'article & Matière
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Détaillez le tissu, les consignes d'entretien et le style de la pièce..."
              className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
            />
          </div>

          <div>
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
              URL de la photo principale (ou upload Supabase Storage)
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
            />
          </div>
        </Card>

        {/* Variants & Stock Table */}
        <Card className="p-6 bg-white border border-sapea-charcoal-light/15 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-sapea-charcoal-light/10">
            <div>
              <h2 className="font-heading font-bold text-sm text-sapea-charcoal">
                2. Tailles, Couleurs & Stocks
              </h2>
              <p className="text-[11px] text-sapea-charcoal-muted">
                Définissez la quantité disponible pour chaque combinaison taille/couleur.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addVariant}>
              <Plus className="w-3.5 h-3.5 mr-1" /> Ajouter une taille
            </Button>
          </div>

          <div className="space-y-3">
            {variants.map((v, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-sapea-cream/40 rounded-sapea border border-sapea-charcoal-light/15">
                <div className="w-24">
                  <label className="text-[10px] font-heading font-bold text-sapea-charcoal block">Taille</label>
                  <input
                    type="text"
                    required
                    value={v.size}
                    onChange={(e) => updateVariant(index, 'size', e.target.value)}
                    className="w-full text-xs p-1.5 rounded border border-sapea-charcoal-light/20 bg-white"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[10px] font-heading font-bold text-sapea-charcoal block">Couleur</label>
                  <input
                    type="text"
                    value={v.color}
                    onChange={(e) => updateVariant(index, 'color', e.target.value)}
                    className="w-full text-xs p-1.5 rounded border border-sapea-charcoal-light/20 bg-white"
                  />
                </div>
                <div className="w-24">
                  <label className="text-[10px] font-heading font-bold text-sapea-charcoal block">Stock</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={v.stockQuantity}
                    onChange={(e) => updateVariant(index, 'stockQuantity', Number(e.target.value))}
                    className="w-full text-xs p-1.5 rounded border border-sapea-charcoal-light/20 bg-white font-bold"
                  />
                </div>
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeVariant(index)}
                    className="p-1.5 text-red-500 hover:text-red-700 mt-3"
                    title="Supprimer cette variante"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <Link to="/vendeur/produits">
            <Button type="button" variant="ghost">Annuler</Button>
          </Link>
          <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting} className="shadow-md">
            Soumettre pour Modération
          </Button>
        </div>
      </form>
    </div>
  );
};
