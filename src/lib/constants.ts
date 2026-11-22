export const APP_CONFIG = {
  name: 'SAPÉA',
  tagline: 'Ton style, ton budget, ton identité.',
  currency: 'FCFA',
  commissionRate: 0.12, // 12 %
  supportPhone: '+225 07 00 00 00 00',
  supportEmail: 'contact@sapea.ci',
  timezone: 'Africa/Abidjan',
  walletAlertThreshold: 5000, // 5 000 FCFA
};

export const ABIDJAN_COMMUNES = [
  'Adjamé',
  'Treichville',
  'Cocody',
  'Plateau',
  'Marcory',
  'Yopougon',
  'Koumassi',
  'Port-Bouët',
  'Attécoubé',
  'Abobo',
  'Bingerville',
  'Songon',
] as const;

export const CATEGORIES_SEED = [
  { id: 'femmes', name: 'Femmes', icon: 'Sparkles', slug: 'femmes' },
  { id: 'hommes', name: 'Hommes', icon: 'Shirt', slug: 'hommes' },
  { id: 'enfants', name: 'Enfants', icon: 'Smile', slug: 'enfants' },
  { id: 'createurs', name: 'Créateurs Locaux', icon: 'Palette', slug: 'createurs' },
  { id: 'chaussures', name: 'Chaussures', icon: 'Footprints', slug: 'chaussures' },
  { id: 'accessoires', name: 'Accessoires', icon: 'Watch', slug: 'accessoires' },
] as const;
