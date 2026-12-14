// Données exactes issues des 11 maquettes Stitch SAPÉA Marketplace (projects/9840464791706996412)

export interface StitchCategory {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  image: string;
  alt: string;
  path: string;
}

export interface StitchLookPiece {
  id: string;
  label: string;
  role: 'top' | 'bottom' | 'shoes' | 'accessory';
  name: string;
  shop: string;
  commune?: string;
  priceXOF: number;
  size?: string;
  cut?: string;
  image?: string;
  alt?: string;
  locked?: boolean;
}

export interface StitchHomeLook {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeIcon: string;
  badgeStyle: 'tertiary' | 'secondary' | 'primary';
  occasion: 'Mariage & Cérémonie' | 'Bureau & Casual' | 'Sortie Dimanche';
  priceXOF: number;
  image: string;
  alt: string;
  aiQuote: string;
  pieces: { name: string; priceXOF: number }[];
}

export interface StitchShop {
  id: string;
  slug: string;
  name: string;
  commune: string;
  rating: string;
  reviewsCount: number;
  description: string;
  articlesCount: number;
  image: string;
  alt: string;
}

export interface StitchProduct {
  id: string;
  name: string;
  priceXOF: number;
  oldPriceXOF?: number;
  shopName: string;
  commune: string;
  sellerId: string;
  category: 'Robes' | 'Chemises' | 'Enfants' | 'Chaussures' | 'Accessoires' | 'Costumes';
  gender: 'femme' | 'homme' | 'famille';
  badgeText?: string;
  badgeIcon?: string;
  badgeVariant?: 'primary' | 'secondary' | 'orange';
  aiTip?: string;
  rating?: number;
  shippingLabel?: string;
  image: string;
  alt: string;
}

export const STITCH_HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDvB-ZlKMq1IAqUfRhxKSOniQ0XB0NuHR7NNo-pzSbRv01SXU-V7FGjpKRvhR634DuOpkRVYZuacSNqbLRF9vMwt1yrXYFuNOZQfDfdMibhempW1B2f4-F94uU94oFOHm5PK5g2A6CqJZr821lLXEAWoWh2pp5LgAc12hZrHQHgdjxtrwq2pudedAZIFdW2iH3bfgUR4Z2RmDtqDmDrHdHHD6bQsYm8ipatrwAQdFg';

export const STITCH_CATEGORIES: StitchCategory[] = [
  {
    id: 'mode-femme',
    title: 'Mode Femme',
    subtitle: 'Robes Wax, Boubous & Ensembles',
    badge: '5 400+ articles',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCBwkXkJAW3WuuqT1X7arClL4vfDq5cKxi8scSFXpgCKOE7t0ztQjmOREck7aoj3JKhB8kcI9C6MCVaQPTzqEsccXXqTt28QXOfskksk9dGAtrTaCeRUFo4teryFeQanHjhRUKnz6CQfopypvx4b7zq1MexOIBPBBuzrS8HDpFjJylvRXAF1xuseX9nGFSpN118DKHlHJQ2huluCFnDAz_PvFDipkGmMUkvdXDE4wo',
    alt: 'West African woman in modern bright yellow and green print wax dress',
    path: '/catalogue?gender=femme',
  },
  {
    id: 'mode-homme',
    title: 'Mode Homme',
    subtitle: 'Chemises lin, Tissus tissés & Chaussures',
    badge: '3 200+ articles',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBVpGrUzjNd3WVbuw5YdVeZvk1nSMMQY1kUqYxEVIYcxWThXP76PGn24Qhr5qV85u-lZN8tdalUVsmzzk1w8BcveB4r9lnT4BID3kmVZez3x7iwjAHQM2Zkhm-WpopuTZWAj774Rzov6FeJ8ljduwtNL8X3PguvImzQcOe3NNi5YrtpxKmrrhr5EQo_An7R2eQtqwpdOQ9Tts8ZHEXO77BwRTrLbuez-pu88VzLdlk',
    alt: 'African modern man in tailored linen shirt with subtle traditional embroidery',
    path: '/catalogue?gender=homme',
  },
  {
    id: 'mode-enfants',
    title: 'Enfants & Famille',
    subtitle: 'Tenues de fête, rentrée & sets assortis',
    badge: '1 800+ articles',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCGGTTlX_iqJ8tLtqUuYtLNDEnMfZx97-LSCUDpTir0Zr8mZBreZBok9rIC8j6ZlHN4ICCM2vPprbf14DuJgTGxFS_pzxKCLFSu4Lss6qWac9v1RoqbjfQS3GACzlSH-DXHtnNvH6tyPLlvP1gwrbQpDNxFMak33bN06i_mLXGAnWIYj76fjfl9AWjhiWydSo4HDj6GP0osUyjU8XOFszK0MRRHDSVqcrBAKnB5JpQ',
    alt: 'Cheerful African children brother and sister smiling in coordinated pastel and wax summer outfits',
    path: '/catalogue?gender=famille',
  },
  {
    id: 'boutiques-locales',
    title: 'Créateurs & Artisans',
    subtitle: 'Adjamé, Treichville & créations sur mesure',
    badge: '450+ Boutiques',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCxSodX9G8p-TcUpqTkAK6Qi9qStpL8Nneon36EPxuIB4U6wK6ON0dog5wh8UPvcAXlwwVa79U7GSKcdwvNaVGFtU6mCH2r5F-oYlwbWDxr8U-wu2eeS7S7fK2z2CFjpqXu_UhQXdslYsNG_h-2nAtL-sS8MiZkCPjS1KYgS3Lcz2BnUYM6EAkfAssqMHOkpR79mDDHTK4hwlO6qRGOf6t4cIBHbiZEejb5ZNAH7F8',
    alt: 'Handcrafted leather bags, beaded jewelry, and artisan woven scarves displayed in a trendy Ivorian boutique',
    path: '/boutiques',
  },
];

export const STITCH_HOME_LOOKS: StitchHomeLook[] = [
  {
    id: 'look-ceremonie-urbaine',
    title: 'Élégance Cérémonie Urbaine',
    subtitle: 'Composé auprès de 2 boutiques à Marcory : Ensemble blazer cropped & pochette cuir artisanal.',
    badge: 'Look IA du Jour',
    badgeIcon: 'auto_awesome',
    badgeStyle: 'tertiary',
    occasion: 'Mariage & Cérémonie',
    priceXOF: 24500,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA4eu-Qv9cEMJz2oq0cOLgYWRoz1qqLaDW4pRAoBJKPYYYovfr9fKcGRzqtO8sZWy9kDU6YaHlIeaigYlrDR9_xq2vJaTre0wHR9IKLuy9nJzrqp9tco2sRddx9MguP7ss3H4GL1Ixy_7C5FCc7LnTllIAY0ZPu4DOsaC6WR4BiXfU_brrnzR-VZ93XXpcrcdhdLJsY7zaFkWl3cmS35HD6_pbT16KuFeSLreGbJ8M',
    alt: 'African woman wearing a chic contemporary terracotta two-piece pantsuit',
    aiQuote:
      '« Parfait pour les mariages civils à l\'Hôtel de Ville ou réceptions en soirée. Les teintes chaudes illuminent le teint sans surcharge. »',
    pieces: [
      { name: 'Blazer terracotta coupé droit', priceXOF: 16000 },
      { name: "Pochette cuir d'Adjamé", priceXOF: 8500 },
    ],
  },
  {
    id: 'look-vendredi-casual',
    title: 'Vendredi Casual & Afterwork',
    subtitle: 'Vendeur "Atelier Prestige Treichville" : Tunique col officier et bracelet perles traditionnelles.',
    badge: 'Tendance Homme',
    badgeIcon: 'local_fire_department',
    badgeStyle: 'secondary',
    occasion: 'Bureau & Casual',
    priceXOF: 18000,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCG7i7Klf8fL5gTc7a_OzBaj5YyGMQ1Pcr-02w88XZBxOlzHCLiGPX6j_hsFl0TVOhPIDB_wln5Ujfgx5yjDPX7CYh3CJKVkDY_J6VwpBoZRV9eAqGtBwdxX8yG_6d_5akT5qFgm4Jnx_H9jmyXFGSSi_KbWX-8sY_2LjrInyY5-6f3yDTnd-k28opVvg_DLbKdQz9uK2O4ra0_6vJGkp3VdysBZmaYfyNdhfn92Z0',
    alt: 'Modern African gentleman in an emerald green tunic shirt with tailored beige chino trousers',
    aiQuote:
      '« Le tissu en coton peigné résiste à la chaleur d\'Abidjan tout en gardant une tenue impeccable du bureau au lounge. »',
    pieces: [
      { name: 'Tunique brodée émeraude', priceXOF: 14500 },
      { name: 'Accessoire poignet ébène', priceXOF: 3500 },
    ],
  },
  {
    id: 'look-duo-famille',
    title: 'Duo Mère-Fille Culte & Fête',
    subtitle: 'Confectionné par "Maison Wax Cocody" : Deux pièces assorties prêt-à-porter ajustables.',
    badge: 'Duo Famille',
    badgeIcon: 'family_restroom',
    badgeStyle: 'primary',
    occasion: 'Sortie Dimanche',
    priceXOF: 21000,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCkbMShvTPFPZ3w515X5AALogZD2lLeJHnp6SWKBr4Xbvealq7J6_gbtV9D4JlmqRANcffsTr-EuEp7s19D_rLYiOKb2JmxOwQFrWZdLZKX_9vkFU5H0UyB4-38Nbl0suEMhsoBx7keoP1XmcVNLFlrdPV_kK6ALdJ_zZVd2FrBoJto04sNZqFjXFHZ2Kugv3UGFD--H5D8d1PBev6XdgIkPx9oFOvqTMzxtZZWxhE',
    alt: 'West African mother and young daughter wearing matching vibrant indigo and gold print African wax sundresses',
    aiQuote:
      '« Teintes indigo authentiques garanties 100% grand teint sans décoloration au lavage. Tailles modulables. »',
    pieces: [
      { name: 'Robe évasée Femme', priceXOF: 13000 },
      { name: 'Robe fillette (4-10 ans)', priceXOF: 8000 },
    ],
  },
];

export const STITCH_HOME_SHOPS: StitchShop[] = [
  {
    id: 'shop-daba',
    slug: 'atelier-daba-chic',
    name: 'Atelier Daba Chic',
    commune: 'Cocody Angré',
    rating: '4.9',
    reviewsCount: 128,
    description: 'Spécialiste de la broderie fine sur cotonnade ivoirienne et coupes contemporaines.',
    articlesCount: 84,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCWSPsdXnG2GO9X25GNn6Squr4rO_TWw6iU_C7bIZbpUlI0arGCRo3vYGeeYLL0OHt1FK5U-80ubTj42FX4j8P4VYFMfsWka_1q_NTe5KQgEUNjMRrHSHSYXOx53UMExpT8XXDtODaYOPoKWZ2yW334rJGpC7bnINi3gnQXz0IkHqfqR_DNiXgvB481TDdrx5MQqVnt3FUxKdUvf4CuQEP37H6l1P_rDQq4HvPHtNs',
    alt: 'Interior of an authentic elegant fashion boutique in Cocody Abidjan',
  },
  {
    id: 'shop-maison-wax',
    slug: 'maison-wax-traditions',
    name: 'Maison Wax & Traditions',
    commune: 'Treichville Arras',
    rating: '4.8',
    reviewsCount: 210,
    description: 'Véritable référence du Wax hollandais garanti, prêt-à-porter homme et femme.',
    articlesCount: 142,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAGInmN0FY0J_LNKR3Xp50icvPiqPDZ9rO-fQfP--7W9y-axnMmmLz6O4yQH516aymRVBdTgqHKqdDz5Mz3uK-u8q8p1Z-lrwPp3Yu5ONlhzDw71GSKuEOueBRSXI8cmknTv878xcOMlFy9npK7yNx0-LI5bZfdO2sUZs8DfZqnHpFfK0B3reyM1z_26XwhxtDnOGiohtFihTGeM9wV-WqyH0ZlLo8S-EIboRtQ8Z8',
    alt: 'Vibrant tailor workshop in Treichville Abidjan',
  },
  {
    id: 'shop-adjame-mode',
    slug: 'adjame-mode-affaires',
    name: 'Adjamé Mode & Affaires',
    commune: 'Adjamé Forum',
    rating: '4.7',
    reviewsCount: 340,
    description: "Les meilleurs tarifs d'Abidjan sur les basiques du quotidien et sneakers urbaines.",
    articlesCount: 310,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBKFnxKanCWaSfdAZvK7w0L8cF_jEexiwVXN8bkCI84S6vTOPXN34RYh4zH_0mLYVSJLe-A_565jEowIfkwAiV--w4CLxvemcvShfosYCESRmeNt3yb9FXJtTHTVtVob2A0dOM0SI3wBtml1SZk6UIvasvYBMtoeI_4LPkbWnGqzitUqichkO4Fn3fFrYK3YEKmAuw4KND_DHeoFmwsVDttirowDKHJkpTb-z8FHOI',
    alt: 'Lively colorful fashion store stall in Adjame market Abidjan',
  },
  {
    id: 'shop-kente-cuir',
    slug: 'concept-kente-cuir',
    name: 'Concept Kente & Cuir',
    commune: 'Marcory Zone 4',
    rating: '4.95',
    reviewsCount: 96,
    description: "Maroquinerie d'artisanat d'art et vestes tissées main pour occasions spéciales.",
    articlesCount: 62,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBxC-ZqVrUpbYucl9-9ryqi6U7kid35VLPoR0f9DuUo67SkLlqGUZVNJ0NeHtQDN1TNgXjkZlFcZQROhy8ZoTd2REOs5l8y1FzEP3ULaJJxLkWls1ByBB2afShsmfamVJxV9PHwtvc1lyVRZ9S1gfWOzTYH00SnyHsT3V0SdRdVCY3LQcxMMsvEG_DEPxjXd1E44niPhE1b9V_sm2ud_gE1b-qdSxV6HzgXeFfyGrE',
    alt: 'Chic modern accessories and clothing concept store in Marcory Zone 4 Abidjan',
  },
];

export const STITCH_HOME_PRODUCTS: StitchProduct[] = [
  {
    id: 'robe-evasee-soleil-wax',
    name: 'Robe Évasée Soleil Wax',
    priceXOF: 12500,
    oldPriceXOF: 16500,
    shopName: 'Atelier Daba Chic',
    commune: 'Cocody',
    sellerId: 'shop-daba',
    category: 'Robes',
    gender: 'femme',
    badgeText: '-25%',
    badgeVariant: 'orange',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBxkgdAQ2r9K9M2_Btaf3a_0vuqVnVBIq_p7ACxoaHhw35ugE4mt_ogTtN-MMpr7Bue2yaYZO656Z0uWa9l0hZLwIJC8-jB9UEqrg8CQh8q8Yse3zP8t--SnL5JYNUM2ZGjsbMpoQhYzMklhxutTendcWuZHDU52MKrU5Kg5uR34aerhcySEP5-lFIzZW0gsgIj61e-IDSUNyupz83ek2Uyl8SIkPGklE4Ezl3qbLo',
    alt: 'Beautiful West African midi flared dress with warm ochre and navy blue geometric motifs',
  },
  {
    id: 'chemise-lin-ivoire',
    name: 'Tunique Ivoire Broderie Dorée',
    priceXOF: 15000,
    shopName: 'Maison Wax',
    commune: 'Treichville',
    sellerId: 'shop-maison-wax',
    category: 'Chemises',
    gender: 'homme',
    badgeText: 'Populaire',
    badgeVariant: 'primary',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBGnVqRud2gulPOA2VW7qr1ENC-pWCqAX1ubZuVwW9GqgkH9Z_6DSMDjWxw8geokF2fFheRl0wGgBzO1CcjZ4UKXt0r4RXDt3wODM64oENhAiOUmCuff19qqs-JuplfcoQJbszyFt6PzU5qYzhA86XEoEhrVwa6B1XYcTiwPXaHwG_nL1t3RXKTy3xH681xDG3U1KX-vbK46JGiZcm9W7mmr88PHt28u3BqLgRpcwI',
    alt: 'African men cotton tunic with delicate gold neckline embroidery',
  },
  {
    id: 'sandales-cuir-abidjan',
    name: 'Sandales Cuir Végétal Abidjan',
    priceXOF: 8500,
    oldPriceXOF: 10000,
    shopName: 'Concept Kente',
    commune: 'Marcory',
    sellerId: 'shop-kente-cuir',
    category: 'Chaussures',
    gender: 'femme',
    badgeText: '-15%',
    badgeVariant: 'orange',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBexE2FPQnKOr6bCBS5iqTnweb7zg-mm351JXoMwMNw1ONXzLuI9JkI0-lPCZYCp3FqvDXuWt4fn9Znl9cIYUC-AS-dEtw9R3pGZpmP5BZVAoBpt1LjOV88UG68I151YUu16lKEjgXmYD6HWTNk6x-tR1WcxiXFxFerZnALxH2dQMAMNQYw6J5awjZa6MgR89UPcAv_ZaDr_tkvAWWEVg7lQbLjV-XsoAi6R9T9AUw',
    alt: 'Handcrafted leather African sandals with cowrie shell details',
  },
  {
    id: 'ensemble-garcon-fiesta',
    name: 'Ensemble Garçon Fiesta Turquoise',
    priceXOF: 6500,
    shopName: 'Adjamé Mode & Affaires',
    commune: 'Adjamé',
    sellerId: 'shop-adjame-mode',
    category: 'Enfants',
    gender: 'famille',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAwWJPrHu-FNIN_SHOnEPD8kkE3Vvy1p4FPF0Rtk9676Gxxwp_P7s1_cm_YzhpER9pKOfNgk8-KS0m-cJ6VQaAWj6ZwAwke7WLdmp86_DGgz6J-PQ2B8YT19mj3LOQ5VDqlpRoLS_YweoYI3rXe0fumBdT6KdX1MaEny6Bieq3HDTtQJX62vaMVt1PlT5mbaDt9ED-t8hpkUG7WDn0H7mE3ujDnxMlpc3_sLBN9_k8',
    alt: 'Kid boy two piece short and shirt set in vibrant turquoise and orange African print',
  },
];

export const STITCH_CATALOG_PRODUCTS: StitchProduct[] = [
  {
    id: 'robe-trapeze-emeraude',
    name: "Robe Trapèze Wax 'Émeraude Lagune'",
    priceXOF: 18500,
    oldPriceXOF: 22000,
    shopName: 'Maison Aïcha (Cocody)',
    commune: 'Cocody',
    sellerId: 'maison-aicha',
    category: 'Robes',
    gender: 'femme',
    badgeText: 'Créateur Local',
    badgeIcon: 'verified',
    badgeVariant: 'primary',
    aiTip: 'Conseil Styliste IA : Idéal sortie cocktail',
    rating: 4.8,
    shippingLabel: 'Livraison 24h Abidjan',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDUSkcsK72JnGA30AUS2s8fomzWRjgR4dsNFrUSyhme20ipWvY3zSO0fpkyshJvLxJ0hOQZ5s1EnwcHv9TI5wiHUMUJqB0SnchylfDj4UxtPOfcJQy_ZBH6Xb69Q8LNZUr52Zxx0WMQZIGwsJrTmMpKtPY4S9seHP7ZYBwINdFkuPJKwOFrDsNyX2Or2Ov7kIjCD3LL6mXaKzr3Gv_lLC-dFv9ZhBb6bjN2HlGj2qI',
    alt: 'Robe moderne en tissu wax jaune moutarde et vert émeraude à Cocody',
  },
  {
    id: 'chemise-baoule-bandama',
    name: "Chemise Baoulé Col Mao 'Bandama'",
    priceXOF: 14000,
    shopName: 'Sapeur Chic (Treichville)',
    commune: 'Treichville',
    sellerId: 'sapeur-chic',
    category: 'Chemises',
    gender: 'homme',
    badgeText: 'Best-Seller',
    badgeIcon: 'bolt',
    badgeVariant: 'secondary',
    aiTip: 'Styliste IA : S\'accorde avec pantalon beige lin',
    rating: 4.9,
    shippingLabel: 'Paiement Wave instantané',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAM0RLnL6b0DHUXtwpoRil3eUVu_erIB2-SPS8hYmrwxKj9cFEWNaosAW52y1Rnhcu2GFW82XL223zkQc0t115tWlsv17ds0S8y_NZuHLz153idJrU8KEbVhfoQGkTVx6fkIRllaBN3ELqbpO9mvVJBYi2QHlzK6yaaQEOJodcUCCG2bZjcykD3XMK528o8ZCEsIjOY9SycLNfLr8Y-_sZgg1GnI7o68RzcP4-ozG4',
    alt: 'Chemise manches courtes col mao taillée dans un pagne tissé Baoulé indigo et blanc',
  },
  {
    id: 'ensemble-saharienne-kita',
    name: 'Ensemble Veste Saharienne Lin & Kita',
    priceXOF: 28500,
    shopName: 'Marcory Couture (Zone 4)',
    commune: 'Marcory',
    sellerId: 'marcory-couture',
    category: 'Costumes',
    gender: 'homme',
    badgeText: 'Fait main',
    badgeIcon: 'eco',
    badgeVariant: 'primary',
    rating: 4.7,
    shippingLabel: 'Retrait atelier ou coursier',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBLJpz5u95P-7UXCM2tvRIVipdhF9J9c7_K9IJit4hCMqoVlw0vfaySEJ5gscpuwsVyBDPjZQC9Ycjbp6L9wrSdcuNws45RBj_dYmX469h0R0dJSPEbjpHvxzAMwnb5Cc-fpe3YaRl8E6VQO4yyYOVVIfbZJJYIpEsrszO2n0CtOaG4O4f2ZrYEG7lRkyna_I_TXGGglDpBBtue83R_Ok0cwpN7sewd2UvHpiePGus',
    alt: 'Ensemble veste saharienne et pantalon léger en lin teinté vert forêt',
  },
  {
    id: 'sandales-cuir-assinie',
    name: "Sandales Cuir Végétal 'Assinie'",
    priceXOF: 12000,
    shopName: 'Artisans de Bassam',
    commune: 'Grand-Bassam',
    sellerId: 'artisans-bassam',
    category: 'Chaussures',
    gender: 'femme',
    rating: 5.0,
    shippingLabel: 'Expédié sous 48h',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC9umVpnOxG2rOER-KNwg-SCqbcYuycT6NVz4AuJZ67tLojfzkJwftY5puxf97vC9LtG-52b6fmHlHbhSwYuhjkVkhpDB4hXxvOi0JlmXSqT1u5V9kCCwdFsYEpvXVTgtAmC991XYklYv_S_wrAhkBXZW-ooGKOmwDwsfzMleL2LmfVpFRFzjNZP85Xf5mTFF5E3sByFx35bItIMdxk6olYyHKpSSWx4TSOr260KgQ',
    alt: 'Paire de sandales artisanales féminines en cuir naturel brun à Grand-Bassam',
  },
  {
    id: 'cabas-raphia-wax',
    name: 'Grand Cabas Raphia & Doublure Wax',
    priceXOF: 11200,
    oldPriceXOF: 14000,
    shopName: 'Yop City Créations',
    commune: 'Yopougon',
    sellerId: 'yop-creations',
    category: 'Accessoires',
    gender: 'femme',
    badgeText: 'Promo -20%',
    badgeVariant: 'orange',
    aiTip: 'Styliste IA : Accessoire polyvalent plage & ville',
    rating: 4.6,
    shippingLabel: 'Livraison 24h Abidjan',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAxiyRlI-RpAmcB6HeECaMwN9qUd9rpTUMC12Re1xM7OHk4r_k3VRHAGpawjA_z5FYATlQy4Xj-W4DvcJ1nHo9kzgsIkt038EhuYjOaqNpe_ZSVgiy8igwX8QGiXRV2VGhNgf0L7NqNdVr8W7MEiocVV3gMp9PtAHjR0FuXKma3zsdEJUzkH52d3KlkdK4Lr_znmlV89B_sz3BZfB3rqULxSnB2uIgGRrL5LE5un3Y',
    alt: 'Sac cabas rond en raphia tissé serré avec anses en cuir cognac',
  },
  {
    id: 'duo-tuniques-pere-fils',
    name: 'Duo Tuniques Père & Fils Cérémonie',
    priceXOF: 24000,
    shopName: 'Famille & Tradition (Yamoussoukro)',
    commune: 'Yamoussoukro & Bouaké',
    sellerId: 'famille-tradition',
    category: 'Enfants',
    gender: 'famille',
    badgeText: 'Pack Famille',
    badgeVariant: 'primary',
    rating: 4.9,
    shippingLabel: 'Paiement sécurisé Wave',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBC1BseEizZ7OcNzxMDLvLY8yZS8K0IIHc-QUf0O-9MKsLqLTOA2RGNuaYxCWV-I_Bek2FZhz1IHFlZVwbldNgkEMZLvQQAVKHyDgX4TQvFekXMWg2hALerp-FXMdjP6mvAJ6tJzVLwJz4b5ouZvvX0xxT0E3xuoDy1d0RHFF09fURkGW8RR3-kdhgJoWnkAccHolbJovIrBmLVYYXsl33Ov0gzDX-FFPq-wO_L1FY',
    alt: 'Ensemble familial assorti père et fils en pagne tissé bleu roi',
  },
];

export const STITCH_FEATURED_NEIGHBORHOOD_SHOPS = [
  {
    id: 'nshop-1',
    slug: 'couture-afrique-centrale-ci',
    commune: 'Treichville',
    rating: '4.9',
    name: "Couture d'Afrique Centrale & CI",
    description: 'Spécialiste ensembles brodés hommes et tailleurs femmes en wax lourd hollandais.',
    articlesCount: 54,
  },
  {
    id: 'nshop-2',
    slug: 'studio-reine-pokou',
    commune: 'Cocody Angré',
    rating: '4.8',
    name: 'Studio Reine Pokou',
    description: "L'élégance contemporaine au féminin : coupes minimalistes et pagnes Baoulé anciens.",
    articlesCount: 32,
  },
  {
    id: 'nshop-3',
    slug: 'cuir-tissages-coloniaux',
    commune: 'Grand-Bassam',
    rating: '5.0',
    name: 'Cuir & Tissages Coloniaux',
    description: "Sandales en cuir tanné naturellement et sacs de marché en fibres d'ananas et raphia.",
    articlesCount: 27,
  },
];

export const STITCH_PRODUCT_DETAIL_PHOTOS = [
  {
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCcEDijEINY-QbXMgRh_JRzPmiIMJb6PVfPn6Lss2cunq16_JhbPcgrQe49Ac65MbIWDrLHRNKlGRU-troFkNmMJBDY628P251gRzrC1DnESWwTOTxJjO06mpY96avSqx8HRY2t5krDM6Sj3wCHllGkOgNSNSZMETgzyySsGgQFzen2H47HzE2nLBk7kvvM_pVWTFeAuzURlsKUq8e_lBh0e2IQ6XR0O9r_g8sB4Ko',
    thumb:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBDmccUBHTNbVbrRaA7tICi2bIROvdLPqBZ4WMg4V2UJw8x__-WPAu0jMtsTN6ZsKWuBGk2gt9BElCNpj52KWwlaR_7LypI-qWHE0tLaEpjkGJgb3_mzCQcB4CNm0a2YugQEX4PwGw22UmFNKw26Axa5PHMRnh1CXEjIwJxfkgNIzn90Ps9PVboO2HqLlpRzG5aXBoyBbt9n-SFEzqmre2FGbEjxEaIL2rAd8qYQNE',
    label: 'Vue mannequin face',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCldjGwEDpY_YuAXRFSTrHgNEYIGqNR1osaOdH7bWEx6y1Z7CGVQaT2N3rqKZw6rO0bwOc5niwTOeOJPS1Vy7re0Ir3hVgAXss2JJx749y5qWsNbHrTB_JHBdozRRbEajRFAAy7X6WcaEj7VMSnrniaDQfazoqUEQjwh2-ZgK-EXcOynXPHvWbEN6gVXRxhzV0xX_CG9kpFttnPJfpdT45_pqLLlr7-3l8JiHtpHLU',
    thumb:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCldjGwEDpY_YuAXRFSTrHgNEYIGqNR1osaOdH7bWEx6y1Z7CGVQaT2N3rqKZw6rO0bwOc5niwTOeOJPS1Vy7re0Ir3hVgAXss2JJx749y5qWsNbHrTB_JHBdozRRbEajRFAAy7X6WcaEj7VMSnrniaDQfazoqUEQjwh2-ZgK-EXcOynXPHvWbEN6gVXRxhzV0xX_CG9kpFttnPJfpdT45_pqLLlr7-3l8JiHtpHLU',
    label: 'Gros plan broderie or',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAtT703ibQTCDOeTTw7fPIT_vqpuoeNaKlYJKUeFFFk11aupEfX5XkqGbXB3fjQydqndNb1PBCLDVIrZpIf73h2TeKUiOeViTH6WFMyEJilA-g8ACk5KggfUghlEnTeWmmwLxUSqGGkgOnOW9XBx-4F-xMSOKDsznVQJxdBc2CO5YWgyAdXb0vBV5A4GXgJu-PIgSgOJ4aE4pZCJl7JQd_ywL3497ahpcykXF3ZhWE',
    thumb:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAtT703ibQTCDOeTTw7fPIT_vqpuoeNaKlYJKUeFFFk11aupEfX5XkqGbXB3fjQydqndNb1PBCLDVIrZpIf73h2TeKUiOeViTH6WFMyEJilA-g8ACk5KggfUghlEnTeWmmwLxUSqGGkgOnOW9XBx-4F-xMSOKDsznVQJxdBc2CO5YWgyAdXb0vBV5A4GXgJu-PIgSgOJ4aE4pZCJl7JQd_ywL3497ahpcykXF3ZhWE',
    label: 'Vue arrière chemise lin',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB73nnU1NTbV9KKYSR6Zfz9f_wg1f_taph5CSqltSrwwSRVXyjoodgd8cruI0AqhMXub0FD6EMw9PcnAcloyodJp74-jCAPYLtGwbmvYVWZJTUqbKurUOKjMeF40mITp9h7fPaX6ExHfMcPOUsjqIpBGCWmfKkcSltDq68ZR_O6CsaG5YDood6vMhqFtAEWdcUmkEvbT6dr4Qw6vDzTdkuxJuiuDVmVRFlRXRN-UqI',
    thumb:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB73nnU1NTbV9KKYSR6Zfz9f_wg1f_taph5CSqltSrwwSRVXyjoodgd8cruI0AqhMXub0FD6EMw9PcnAcloyodJp74-jCAPYLtGwbmvYVWZJTUqbKurUOKjMeF40mITp9h7fPaX6ExHfMcPOUsjqIpBGCWmfKkcSltDq68ZR_O6CsaG5YDood6vMhqFtAEWdcUmkEvbT6dr4Qw6vDzTdkuxJuiuDVmVRFlRXRN-UqI',
    label: 'Zoom 3D Atelier',
  },
];

export const STITCH_ALTERNATIVE_PIECES = [
  {
    id: 'alt-lin-ivoire',
    title: 'Pantalon Lin Ivoire Peigné Souple',
    shop: 'Maison Wax & Traditions • Rue 12, Treichville',
    commune: 'Treichville',
    priceXOF: 12500,
    oldPriceXOF: undefined,
    deltaLabel: '+1 000 FCFA',
    remainingLabel: '(Reste +3 000 F budget)',
    remainingAfter: 'Reste +3 000 F',
    harmony: 97,
    tag: 'Choix IA • 97%',
    filterTags: ['lin', 'same'],
    sizes: ['40', '42 (Recommandé)', '44'],
    defaultSize: '42 (Recommandé)',
    note: 'Le tombé fluide du lin ivoire crée une silhouette monochrome cérémoniale parfaite avec le col Mao doré sans risque de fausse teinte.',
    isStar: true,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAwsvFYVBhLnEeBRHdcPje3saSLFGeGjPuoYP9v-jvFePe8qcbUAyh87zUw1kfu26ouSFkjvVkXVNfSYYgFECgKDNc_JLvgx1zhdxfDNBS8-VH-LvWpEAF6-i9dXXHKHIRISWNfNm_higQAiN0lPRN0R3C5gy43FXzo8r9BMJIHvasBMaI0gUl79KAvVF1WZen2ToPBYDco5RKT9dRf1df7D0IHVqJR5RN-Q934Bsg',
  },
  {
    id: 'alt-chino-kaki',
    title: "Chino Coton Kaki Léger d'Abidjan",
    shop: 'Atelier Daba Chic • Cocody Deux-Plateaux',
    commune: 'Cocody',
    priceXOF: 9500,
    oldPriceXOF: 11500,
    deltaLabel: 'Économie : -2 000 FCFA',
    remainingLabel: '',
    remainingAfter: 'Reste +6 000 F',
    harmony: 93,
    tag: 'Harmonie 93%',
    filterTags: ['cheaper'],
    sizes: ['38', '40', '42', '44'],
    defaultSize: '42',
    note: 'Contraste moderne kaki/ivoire, idéal si vous marchez beaucoup en extérieur.',
    isStar: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC0n5xNiJuQbYC2vj37gcHNRaUHtXKc3SP-HTmUdkVC5QaLx2cuUeVK4ZPCwACXcwX6OD8jmWCCjpu9hlmlx9ZqmmqXUd56GNsdO5SaQelF6Hj6m7Z5kCYSTPHiMT4TypJ0VzoMf8GSp6rkUikZtuXCNbBIUNvDcOd6trdHIDg0AkHNIhfcYAFNpw6lgabYDnH9Ydb4dq-TlKL1ipTIGAYZU8Upx4Ahr_lrckC6rJE',
  },
  {
    id: 'alt-soie-lin-ecru',
    title: 'Pantalon Drapé Soie & Lin Écru',
    shop: 'Maître Tailleur Kouamé • Marcory Zone 4',
    commune: 'Marcory',
    priceXOF: 14000,
    oldPriceXOF: undefined,
    deltaLabel: '+2 500 FCFA',
    remainingLabel: '(Finition haute façon)',
    remainingAfter: 'Reste +1 500 F',
    harmony: 95,
    tag: 'Prestige • 95%',
    filterTags: ['prestige', 'lin'],
    sizes: ['40', '42', 'Sur-mesure'],
    defaultSize: '42',
    note: 'Effet de brillance très chic pour cocktail de soirée.',
    isStar: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDidp3Sy9o8tAFHh3xIIQxcVkmg4NMOAkOctz1NGw_bFOxEVXpZqqGeoJYvUkiw6IP5CQtDWCzchCUqWyu38bbBL2CcYlLc3Wg0GQNbEB8jnsQW8R6XBEZAlmhzGEFY_b2nAnu4w6KSSztu_2IKN9Pt0LRaGaICFagVD_ZtzgzsFenu7fFoerh1E7SlEQXet-6LDmVyf_8Mt3_EYSzZ5UKVG6Po6zf9CiwxDqXvuX0',
  },
  {
    id: 'alt-cigarette-blanc',
    title: 'Pantalon Cigarette Coton Piqué Blanc',
    shop: 'Concept Kente • Marcory',
    commune: 'Marcory',
    priceXOF: 11000,
    oldPriceXOF: undefined,
    deltaLabel: '-500 FCFA',
    remainingLabel: '(Coupe moderne)',
    remainingAfter: 'Reste +4 500 F',
    harmony: 90,
    tag: 'Harmonie 90%',
    filterTags: ['same', 'cheaper'],
    sizes: ['38', '40', '42'],
    defaultSize: '40',
    note: 'Ligne épurée, légèrement plus formelle.',
    isStar: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCV1LIydXQPVGXs8tXq9S5tP5_ZU3vdHxh0JSKtLQq6j-pGcwPyO9NnFxJL-962Y59wpIGLdI5lK5EFCd1q8MNZDMErvjhypV1ZAsfONau66Y_brABoE1t2xA7bpBhd-qR-A1IClHj1HduevOSqTiBuGGclKKRQiFs_-vTbr8Rdnc-_-0R7vbd6j3D3Jh43eRK0jn3tpaGfWuKI01Jbbn9PPqU_RPoIOXcbWgbMeYk',
  },
];

export const STITCH_VENDOR_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDlaFHqi4o2h-EDgrWpJZ7eWaDAlsNFrb1xFKk9qmPmSgSa3SIzt7w-KTRLLAoBlBrCm8y1l9RBrCGcifFoHWXt7V67Dz7TZ6ducx0bo3616ct518mq-UTxqGvptZToHcgBAH38WWKMt_XDbng_b9HjMtVQmk2qBIFhv7sUBHLpPKt23e0tSsVwfoXTw_DdRCV-Us9UKq-UwrjWdcRNo5AuGvjJAv4n9BohWqxrE2o';

export const STITCH_VENDOR_ORDERS = [
  {
    id: 'SAP-9402',
    status: 'À préparer',
    statusStyle: 'secondary',
    title: '1x Chemise en Lin Ivoire Broderie Or (Taille L) • 28 500 XOF',
    paymentNote: 'Wave sécurisé (28 500 XOF garanti)',
    timeNote: 'Passée il y a 22 min',
    timeIcon: 'schedule',
    courierTitle: 'Coursier SAPÉA Express',
    courierDetail: 'Koffi A. (+225 07 48 XX XX) • Arrivée 20m',
    courierIcon: 'two_wheeler',
    actionable: true,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAd7Wk88owGvDCrTn3EGrlh9FZ3ppzhpn3OXglitcwlMrrvE6bsEG7_Uag85M7_Tdcr_316QYzuEg9hltQ6AVE1NRwt6ZnRTeqnyvxFrB9HfEeYcJrA_SVrln9IOyHJumaO-fHfTs1xyWD3huxF3BzCf-YEX5oLjrPxu7VGE4_GhVYy3wXc4Krmw4A1K35wFnsRZZjksJklQCAeHoKKaOIKBGEi94CFsuqyCXlbrDk',
  },
  {
    id: 'SAP-9398',
    status: 'Coursier en route',
    statusStyle: 'primary',
    title: '1x Robe Évasée Soie & Kente Modernisé (Taille M) • 45 000 XOF',
    paymentNote: 'Wave sécurisé (45 000 XOF garanti)',
    timeNote: 'Livraison : Cocody Riviera Palmeraie',
    timeIcon: 'pin_drop',
    courierTitle: 'Coursier SAPÉA Express',
    courierDetail: 'Mamadou D. (+225 05 92 XX XX)',
    courierIcon: 'two_wheeler',
    pickupBadge: 'Prise en charge à 14h15',
    actionable: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCiuh3Nq3-okINrJgeW9Qv34YiiD7oyoMqLDjqNXNPpnpg0pgs9wip8uzYjBb0e_QNDJ54lGmlXFOtf7uOoePTAKS26Pyil7c_xCf93mVsYjHEvxjnwOXnqxGb1pN4RvL8NU5qOFvxi63R24IQn8wXSwZWYkpXnKLzBzg5O0gPtkzEFnwEH9U9TFJRCitttTUGI5r6z5wDE1UMsBNOs8prnu6fkGMAYLnuf84tF970',
  },
  {
    id: 'SAP-9391',
    status: 'À préparer',
    statusStyle: 'secondary',
    title: '2x Ensemble Cérémonie Enfant Kente (6 ans / 8 ans) • 32 000 XOF',
    paymentNote: 'Wave sécurisé (32 000 XOF garanti)',
    timeNote: 'Livraison : Plateau Immeuble CCIA',
    timeIcon: 'pin_drop',
    courierTitle: 'Attribution coursier',
    courierDetail: 'Recherche automatique en cours',
    courierIcon: 'hourglass_empty',
    actionable: true,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCFl90c78AyMVpQ3Ne-g0d_nxpW2GIA_96YRNfn55gH2FxMgZd30ZQTS_g_RI47cSKXQXWJNtf5zcUGeC4SbxBoWy4sAsuKdfj5PmBt8UzJJ8h4WLuHUiBvoCtNzJ1mvL0YoSdipt5XptptSLSKkC5N-67X1hsHLEMLJgOTNxy9Gu_TlNsUl_tqyoJTjO1B8U4BPzi4xT48Zxs3LIE4eHwjxkPp0TG8cE0iWTmysU4',
  },
];

export const STITCH_VENDOR_CATALOG = [
  {
    id: 'vprod-1',
    name: 'Chemise Lin Ivoire & Broderie Or',
    meta: 'Catégorie : Mode Homme • Tailles M, L, XL',
    priceXOF: 28500,
    netXOF: 25080,
    stock: 14,
    status: 'En ligne',
    aiBadge: 'Top Recommandé IA',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC4fUDQOYL3eaiY-TVL7CWw3CKhZPSki54rFfJ0Q1kvUf0r3Xo3kfeZcOYTQy2gbnHciCSfmGaSn3IlPr39Rfznp3RWb1LG6_2lIEj0xvRPMaagctVzIQtMDr8da0NJki6fUeTKDJWxdt2AUG4Mc8b4Glv4xZvex9FQ8gwe4TNVY2_uFuitQY3rSpt8XfF9jNOnmyuYv67ZWgtW1ElUHis2G8TAfncvkhtE0FxVix8',
  },
  {
    id: 'vprod-2',
    name: 'Robe Évasée Soie & Kente Chic',
    meta: 'Catégorie : Mode Femme • Tailles S, M',
    priceXOF: 45000,
    netXOF: 39600,
    stock: 8,
    status: 'En ligne',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDVVWOidIuKTTBShpXGY1KktmC8YbLgvmy3xdK0nDqAoJah_qh3Cy2_ESuo4Q-MCjy4WU9EpZ0VROlhwtyr5aXL9DdcuUt_yWSPpFvwiW6Or-djceRqqV2eOB0nwMTM8FpBg1JGXw_e0eXFKC7slxZ-2S82vFEpuj-vnqKvWND4l_k6cikERKstX4otK-oB5Mc-hFxOUCK-VgnEX1lt0v7TxFVlGLNggO_VEA1iyGA',
  },
  {
    id: 'vprod-3',
    name: 'Écharpe Royale Soie Tissée Main',
    meta: 'Catégorie : Accessoires • Pièce Unique',
    priceXOF: 18000,
    netXOF: 15840,
    status: 'En attente de validation SAPÉA',
    reviewNote: 'Revue sous 24h • Déposé il y a 5h',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDWkzg5daNHLf6rEGOQGvaSCCxAVjg9EOG5-IpFQo5Xh_QAoLe-9o3cxVtAQJrk_IVenxFVs8QGdQQkLf0W6hMYBzjXZyYAooi9dHRe4EsEzkw-D0y-HanOvw1iwlUetixtwZstirDEVQy0G9w6_EfYfcHyAqVDnqKZV08rCSPSPvEYQExMcYOOPPVVzEvnyPA_Fyc2AfXed5W_2_2vE57xxrSL97dK2jXe618qtdE',
  },
  {
    id: 'vprod-4',
    name: 'Ensemble Junior Cérémonie Wax',
    meta: 'Catégorie : Mode Enfants • 4 à 10 ans',
    priceXOF: 16000,
    netXOF: 14080,
    status: 'En attente de validation SAPÉA',
    reviewNote: 'Revue sous 24h • Déposé il y a 8h',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAAcl4ZYKg0TuJuIho4tDbUdBNBL4HS0IS8hAJg9Spy5MTzR_EWnl7F5zpSFiXoxahh4ZBqUHhHMQRvTMNa_j1D-IKfCC0Hi7i37fDAdT8FaYg_YCFAy7B-9oLi6UOF9yxGw5NLlf74grrDWo7B4A_GKF7RvXPRlihQtYUq7mGttBcjTNJmBJbwm2ADhVOzAJ4vUVmHikOszbpz_I049s8JXchOoKtkHsix9G2AXVw',
  },
];
