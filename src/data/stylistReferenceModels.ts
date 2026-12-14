export interface ReferencePieceSpec {
  role: 'top' | 'bottom' | 'shoes' | 'accessory';
  label: string;
  color: string;
  details: string;
}

export interface StylistReferenceModel {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  gender: 'homme' | 'femme' | 'mixte';
  occasions: string[];
  keywords: string[];
  palette: { name: string; hex: string }[];
  leftPieces: ReferencePieceSpec[];
  centerSilhouette: string;
  rightAccessories: ReferencePieceSpec[];
  preferredTier: 'ESSENTIEL' | 'ÉQUILIBRÉ' | 'SIGNATURE';
}

/**
 * 10 Modèles de référence textuels copiés fidèlement depuis les planches visuelles fournies.
 * Chaque modèle suit la composition tri-colonne :
 * - Colonne gauche : pièces vestimentaires & chaussures
 * - Centre : silhouette mannequin complète
 * - Colonne droite : accessoires coordonnés
 */
export const STYLIST_REFERENCE_MODELS: StylistReferenceModel[] = [
  {
    id: 'ref-01',
    code: 'MOD-01',
    title: 'Costume 3 Pièces Gris Carreaux & Cuir Marron',
    subtitle: 'Tailoring classique à carreaux fenêtre, gilet coordonné et touches marron cognac.',
    gender: 'homme',
    occasions: ['Mariage / Grande Cérémonie', 'Travail & Bureau', 'Cérémonie', 'Formel'],
    keywords: ['gris', 'carreaux', 'costume', '3 pièces', 'gilet', 'cravate', 'marron', 'mariage', 'bureau', 'classique'],
    palette: [
      { name: 'Gris Perle', hex: '#B4B7BA' },
      { name: 'Blanc Pur', hex: '#F9F9F9' },
      { name: 'Marron Chocolat', hex: '#4B2E22' },
    ],
    leftPieces: [
      { role: 'top', label: 'Veste blazer à carreaux fenêtre', color: 'Gris clair', details: 'Coupe structurée 2 boutons, revers crantés' },
      { role: 'top', label: 'Gilet de costume 5 boutons', color: 'Gris clair', details: 'Col châle fin assorti' },
      { role: 'top', label: 'Chemise habillée boutonnée', color: 'Blanc', details: 'Col classique, poignets simples' },
      { role: 'bottom', label: 'Pantalon de costume à carreaux', color: 'Gris clair', details: 'Coupe droite fuselée assortie' },
      { role: 'shoes', label: 'Richelieus en cuir lisse', color: 'Marron foncé', details: 'Bout droit patiné' },
    ],
    centerSilhouette:
      'Mannequin homme en costume 3 pièces gris clair à carreaux fenêtre sur chemise blanche, cravate tricot marron foncé, pochette cachemire marron-doré et richelieus cuir marron.',
    rightAccessories: [
      { role: 'accessory', label: 'Lunettes de soleil rectangulaires', color: 'Noir', details: 'Verres fumés dégradés' },
      { role: 'accessory', label: 'Cravate en tricot maille', color: 'Marron foncé', details: 'Pointe carrée texturée' },
      { role: 'accessory', label: 'Pochette motif cachemire', color: 'Marron & Or', details: 'Soie imprimée paisley' },
      { role: 'accessory', label: 'Montre cadran noir & or rose', color: 'Noir / Or rose', details: 'Bracelet cuir noir' },
      { role: 'accessory', label: 'Ceinture en cuir lisse', color: 'Marron foncé', details: 'Boucle ardillon dorée' },
    ],
    preferredTier: 'SIGNATURE',
  },
  {
    id: 'ref-02',
    code: 'MOD-02',
    title: 'Blazer Croisé Camel & Total Look Noir',
    subtitle: 'Contraste chic entre veste croisée camel et base monochrome noire.',
    gender: 'homme',
    occasions: ['Afterwork & Soirée', 'Casual Week-end', 'Sortie Urbaine', 'Chic'],
    keywords: ['camel', 'beige', 'noir', 'blazer', 'croisé', 'col roulé', 'chelsea', 'afterwork', 'soirée', 'moderne'],
    palette: [
      { name: 'Camel Chaud', hex: '#C7A683' },
      { name: 'Noir Profond', hex: '#18181A' },
      { name: 'Argent Acier', hex: '#C0C4C8' },
    ],
    leftPieces: [
      { role: 'top', label: 'Blazer croisé 6 boutons', color: 'Camel', details: 'Revers en pointe, boutons noirs contrastés' },
      { role: 'top', label: 'Pull col roulé côtelé', color: 'Noir', details: 'Maille fine ajustée' },
      { role: 'bottom', label: 'Pantalon slim denim/chino', color: 'Noir', details: 'Coupe ajustée sobre' },
      { role: 'shoes', label: 'Bottines Chelsea cuir', color: 'Noir', details: 'Finition lisse, semelle fine' },
    ],
    centerSilhouette:
      'Mannequin homme portant un blazer croisé camel sur un col roulé noir, pantalon slim noir, bottines Chelsea noires, pochette rayée noire/grise, montre squelette et chevalière argent.',
    rightAccessories: [
      { role: 'accessory', label: 'Lunettes de soleil Wayfarer', color: 'Noir', details: 'Monture acétate noir' },
      { role: 'accessory', label: 'Montre squelette automatique', color: 'Noir / Argent', details: 'Bracelet cuir noir texturé' },
      { role: 'accessory', label: 'Bague chevalière pierre noire', color: 'Argent / Onyx', details: 'Anneau poli' },
      { role: 'accessory', label: 'Pochette à rayures diagonales', color: 'Noir & Gris', details: 'Tissu structuré' },
      { role: 'accessory', label: 'Ceinture cuir boucle rectangulaire', color: 'Noir', details: 'Boucle métal argenté' },
    ],
    preferredTier: 'ÉQUILIBRÉ',
  },
  {
    id: 'ref-03',
    code: 'MOD-03',
    title: 'Blazer Croisé Bleu Ciel & Chemise Noire',
    subtitle: 'Allure audacieuse et contemporaine associant bleu azur, noir profond et blanc net.',
    gender: 'homme',
    occasions: ['Mariage / Grande Cérémonie', 'Soirée & Gala', 'Afterwork & Soirée'],
    keywords: ['bleu ciel', 'azur', 'noir', 'croisé', 'blazer', 'chemise noire', 'cravate', 'gala', 'cérémonie'],
    palette: [
      { name: 'Bleu Ciel', hex: '#6BB6E8' },
      { name: 'Noir', hex: '#141416' },
      { name: 'Blanc', hex: '#FFFFFF' },
    ],
    leftPieces: [
      { role: 'top', label: 'Blazer croisé 6 boutons', color: 'Bleu ciel', details: 'Boutons noirs, poche poitrine passepoilée' },
      { role: 'top', label: 'Chemise habillée unie', color: 'Noir', details: 'Coton popeline lisse' },
      { role: 'bottom', label: 'Pantalon de costume droit', color: 'Noir', details: 'Plis marqués' },
      { role: 'shoes', label: 'Derbies habillés cuir verni/lisse', color: 'Noir', details: 'Laçage fin' },
    ],
    centerSilhouette:
      'Mannequin homme en blazer croisé bleu ciel sur chemise et cravate noires, pochette blanche, pantalon habillé noir et chaussures cuir noir.',
    rightAccessories: [
      { role: 'accessory', label: 'Cravate satinée unie', color: 'Noir', details: 'Largeur classique' },
      { role: 'accessory', label: 'Pochette de costume unie', color: 'Blanc', details: 'Pliage plat net' },
      { role: 'accessory', label: 'Montre minimaliste cadran noir', color: 'Noir / Argent', details: 'Bracelet cuir noir' },
      { role: 'accessory', label: 'Ceinture cuir lisse', color: 'Noir', details: 'Boucle argentée' },
      { role: 'accessory', label: 'Lunettes de soleil carrées', color: 'Noir', details: 'Verres sombres' },
    ],
    preferredTier: 'SIGNATURE',
  },
  {
    id: 'ref-04',
    code: 'MOD-04',
    title: 'Manteau Croisé Ivoire Monochrome & Cuir Camel',
    subtitle: 'Silhouette monochrome crème/ivoire lumineuse relevée d’accessoires camel et or.',
    gender: 'homme',
    occasions: ['Mariage / Grande Cérémonie', 'Baptême & Réception', 'Cérémonie'],
    keywords: ['ivoire', 'crème', 'blanc', 'monochrome', 'manteau', 'mocassins blancs', 'camel', 'or', 'mariage'],
    palette: [
      { name: 'Ivoire Crème', hex: '#F3EFE6' },
      { name: 'Cuir Camel', hex: '#B47244' },
      { name: 'Or Doux', hex: '#D4AF37' },
    ],
    leftPieces: [
      { role: 'top', label: 'Manteau/veste longue croisée col châle', color: 'Ivoire', details: 'Boutonnage double ton sur ton' },
      { role: 'top', label: 'Pull col montant fin', color: 'Ivoire', details: 'Maille douce unie' },
      { role: 'bottom', label: 'Pantalon habillé à pinces', color: 'Ivoire', details: 'Coupe droite ample' },
      { role: 'shoes', label: 'Mocassins cuir souple', color: 'Blanc / Ivoire', details: 'Semelle fine' },
    ],
    centerSilhouette:
      'Mannequin homme en ensemble monochrome ivoire (manteau long croisé col châle, pull col montant, pantalon à pinces et mocassins blancs) avec accessoires camel et or.',
    rightAccessories: [
      { role: 'accessory', label: 'Lunettes rondes monture fine', color: 'Or / Brun', details: 'Verres teintés ambre' },
      { role: 'accessory', label: 'Montre cadran ivoire', color: 'Or / Camel', details: 'Bracelet cuir camel' },
      { role: 'accessory', label: 'Ceinture cuir pleine fleur', color: 'Camel', details: 'Boucle dorée' },
      { role: 'accessory', label: 'Porte-cartes cuir', color: 'Camel', details: 'Surpiqûres ton sur ton' },
      { role: 'accessory', label: 'Bracelet chaîne gourmette', color: 'Or', details: 'Maillons fins' },
    ],
    preferredTier: 'SIGNATURE',
  },
  {
    id: 'ref-05',
    code: 'MOD-05',
    title: 'Trench Beige, Pull Gris & Jean Brut',
    subtitle: 'Tenue smart-casual superposée : trench beige, maille grise, denim brut à revers.',
    gender: 'homme',
    occasions: ['Casual Week-end', 'Sortie Urbaine', 'Travail & Bureau'],
    keywords: ['trench', 'beige', 'gris', 'pull', 'jean', 'denim', 'casual', 'bottines', 'écharpe'],
    palette: [
      { name: 'Beige Trench', hex: '#C7B8A1' },
      { name: 'Gris Chiné', hex: '#7D8287' },
      { name: 'Indigo Brut', hex: '#1E2538' },
    ],
    leftPieces: [
      { role: 'top', label: 'Trench croisé court', color: 'Beige', details: 'Pattes d’épaule et boutons foncés' },
      { role: 'top', label: 'Pull col rond maille côtelée', color: 'Gris chiné', details: 'Épaisseur moyenne' },
      { role: 'bottom', label: 'Jean droit brut à revers', color: 'Bleu nuit', details: 'Denim selvedge foncé' },
      { role: 'shoes', label: 'Bottines à lacets cuir', color: 'Noir', details: 'Semelle crantée discrète' },
    ],
    centerSilhouette:
      'Mannequin homme portant un trench beige ouvert sur un pull gris avec écharpe assortie, jean brut bleu nuit à revers et bottines noires à lacets.',
    rightAccessories: [
      { role: 'accessory', label: 'Écharpe en maille côtelée', color: 'Gris chiné', details: 'Assortie au pull' },
      { role: 'accessory', label: 'Gants en cuir doublés', color: 'Noir', details: 'Cuir souple' },
      { role: 'accessory', label: 'Ceinture cuir noir', color: 'Noir', details: 'Boucle métal brossé' },
      { role: 'accessory', label: 'Montre cadran gris soleillé', color: 'Gris / Noir', details: 'Bracelet cuir noir' },
      { role: 'accessory', label: 'Porte-cartes minimaliste', color: 'Noir', details: 'Cuir grainé' },
    ],
    preferredTier: 'ESSENTIEL',
  },
  {
    id: 'ref-06',
    code: 'MOD-06',
    title: 'Costume Anthracite Rayures Tennis & Argent',
    subtitle: 'Costume business gris anthracite à fines rayures blanches et finitions argentées.',
    gender: 'homme',
    occasions: ['Travail & Bureau', 'Business Formel', 'Mariage / Grande Cérémonie'],
    keywords: ['anthracite', 'rayures', 'costume', 'business', 'bureau', 'cravate grise', 'montre acier', 'noir'],
    palette: [
      { name: 'Gris Anthracite', hex: '#3B3D42' },
      { name: 'Blanc', hex: '#FFFFFF' },
      { name: 'Argent', hex: '#BFC4CA' },
    ],
    leftPieces: [
      { role: 'top', label: 'Veste de costume à rayures tennis', color: 'Gris anthracite', details: 'Fines rayures verticales blanches' },
      { role: 'top', label: 'Chemise popeline unie', color: 'Blanc', details: 'Col classique rigide' },
      { role: 'bottom', label: 'Pantalon rayures tennis assorti', color: 'Gris anthracite', details: 'Coupe droite nette' },
      { role: 'shoes', label: 'Richelieus cuir lisse', color: 'Noir', details: 'Bout droit' },
    ],
    centerSilhouette:
      'Mannequin homme en costume gris anthracite à rayures tennis, chemise blanche, cravate grise texturée, pochette paisley grise/blanche, broche fleur de lys argent, montre acier et richelieus noirs.',
    rightAccessories: [
      { role: 'accessory', label: 'Cravate micro-motif', color: 'Gris acier', details: 'Soie texturée' },
      { role: 'accessory', label: 'Pochette motif cachemire', color: 'Gris & Blanc', details: 'Soie fine' },
      { role: 'accessory', label: 'Épinglette / broche de revers', color: 'Argent', details: 'Motif fleur de lys' },
      { role: 'accessory', label: 'Montre bracelet maillons', color: 'Argent', details: 'Cadran blanc épuré' },
      { role: 'accessory', label: 'Ceinture cuir lisse', color: 'Noir', details: 'Boucle rectangulaire argent' },
    ],
    preferredTier: 'ÉQUILIBRÉ',
  },
  {
    id: 'ref-07',
    code: 'MOD-07',
    title: 'Chemise Rose Poudré, Chino Beige & Mocassins Noirs',
    subtitle: 'Décontraction élégante : chemise vieux rose retroussée, blazer coordonné et chino sable.',
    gender: 'homme',
    occasions: ['Casual Week-end', 'Sortie Dimanche', 'Afterwork & Soirée'],
    keywords: ['rose', 'poudré', 'chino', 'beige', 'sable', 'mocassins', 'décontracté', 'dimanche', 'afterwork'],
    palette: [
      { name: 'Rose Poudré', hex: '#B98C92' },
      { name: 'Beige Sable', hex: '#D6C2A3' },
      { name: 'Noir', hex: '#1B1B1D' },
    ],
    leftPieces: [
      { role: 'top', label: 'Chemise manches longues', color: 'Rose poudré', details: 'Portée manches retroussées, col ouvert' },
      { role: 'top', label: 'Blazer léger coordonné', color: 'Rose poudré', details: 'Coupe droite 2 boutons' },
      { role: 'bottom', label: 'Pantalon chino coupe ajustée', color: 'Beige sable', details: 'Coton stretch confortable' },
      { role: 'shoes', label: 'Mocassins Penny Loafer cuir', color: 'Noir', details: 'Portés sans chaussettes apparentes' },
    ],
    centerSilhouette:
      'Mannequin homme en chemise rose poudré manches retroussées, veste assortie au bras, chino beige sable, mocassins noirs et collier fin argent.',
    rightAccessories: [
      { role: 'accessory', label: 'Lunettes rondes', color: 'Noir', details: 'Monture fine' },
      { role: 'accessory', label: 'Montre minimaliste matte', color: 'Noir', details: 'Bracelet cuir noir' },
      { role: 'accessory', label: 'Collier pendentif fin', color: 'Argent', details: 'Chaîne discrète' },
      { role: 'accessory', label: 'Ceinture cuir', color: 'Marron foncé', details: 'Boucle métal' },
      { role: 'accessory', label: 'Porte-cartes cuir', color: 'Noir', details: 'Format poche' },
    ],
    preferredTier: 'ESSENTIEL',
  },
  {
    id: 'ref-08',
    code: 'MOD-08',
    title: 'Costume Vert Sauge, Chemise Crème & Daim Tabac',
    subtitle: 'Élégance estivale et fraîcheur abidjanaise en vert sauge doux et daim tabac.',
    gender: 'homme',
    occasions: ['Mariage / Grande Cérémonie', 'Baptême & Réception', 'Sortie Dimanche'],
    keywords: ['vert', 'sauge', 'crème', 'blanc cassé', 'daim', 'tabac', 'mocassins', 'mariage', 'baptême', 'été'],
    palette: [
      { name: 'Vert Sauge', hex: '#A7B1A3' },
      { name: 'Crème', hex: '#F7F3E8' },
      { name: 'Daim Tabac', hex: '#9D6239' },
    ],
    leftPieces: [
      { role: 'top', label: 'Veste de costume légère', color: 'Vert sauge', details: 'Revers en pointe, 2 boutons' },
      { role: 'top', label: 'Chemise ouverte sans cravate', color: 'Blanc cassé / Crème', details: 'Tissu respirant' },
      { role: 'bottom', label: 'Pantalon de costume assorti', color: 'Vert sauge', details: 'Coupe ajustée' },
      { role: 'shoes', label: 'Mocassins en daim', color: 'Tabac / Camel', details: 'Plateau cousu main' },
    ],
    centerSilhouette:
      'Mannequin homme en costume vert sauge clair sur chemise crème ouverte au col, pochette blanche, ceinture cuir marron et mocassins en daim tabac.',
    rightAccessories: [
      { role: 'accessory', label: 'Pochette en lin ou coton', color: 'Blanc', details: 'Pliage droit' },
      { role: 'accessory', label: 'Chaîne fine de cou', color: 'Argent', details: 'Portée discrète sous col ouvert' },
      { role: 'accessory', label: 'Montre cadran champagne', color: 'Champagne / Marron', details: 'Bracelet cuir marron' },
      { role: 'accessory', label: 'Ceinture cuir lisse', color: 'Marron foncé', details: 'Boucle argentée' },
      { role: 'accessory', label: 'Lunettes de soleil rondes', color: 'Noir', details: 'Monture sombre' },
    ],
    preferredTier: 'ÉQUILIBRÉ',
  },
  {
    id: 'ref-09',
    code: 'MOD-09',
    title: 'Blazer Bleu Marine, Chemise Bleu Ciel & Chino Crème',
    subtitle: 'Classique Riviera lumineux : marine, bleu ciel, chino crème et cuir cognac.',
    gender: 'homme',
    occasions: ['Travail & Bureau', 'Sortie Dimanche', 'Afterwork & Soirée', 'Mariage / Grande Cérémonie'],
    keywords: ['marine', 'bleu marine', 'bleu ciel', 'crème', 'chino', 'cognac', 'mocassins', 'bureau', 'riviera'],
    palette: [
      { name: 'Bleu Marine', hex: '#1E2C47' },
      { name: 'Bleu Ciel', hex: '#B9D3EB' },
      { name: 'Crème & Cognac', hex: '#EFECE3' },
    ],
    leftPieces: [
      { role: 'top', label: 'Blazer droit 2 boutons', color: 'Bleu marine', details: 'Boutons corne marron' },
      { role: 'top', label: 'Chemise Oxford ou popeline', color: 'Bleu ciel', details: 'Col ouvert décontracté' },
      { role: 'bottom', label: 'Pantalon chino clair', color: 'Crème', details: 'Coupe fuselée nette' },
      { role: 'shoes', label: 'Mocassins à mors en cuir', color: 'Cognac', details: 'Cuir patiné chaud' },
    ],
    centerSilhouette:
      'Mannequin homme en blazer bleu marine sur chemise bleu ciel ouverte, pochette bleu ciel liseré blanc, chino crème, ceinture cuir cognac et mocassins à mors cognac.',
    rightAccessories: [
      { role: 'accessory', label: 'Lunettes écaille', color: 'Écaille / Brun', details: 'Verres bruns' },
      { role: 'accessory', label: 'Montre cadran crème', color: 'Or / Cognac', details: 'Bracelet cuir cognac' },
      { role: 'accessory', label: 'Pochette liseré blanc', color: 'Bleu ciel', details: 'Coton fin' },
      { role: 'accessory', label: 'Ceinture cuir lisse', color: 'Cognac', details: 'Boucle dorée' },
      { role: 'accessory', label: 'Porte-cartes cuir', color: 'Cognac', details: 'Assorti aux chaussures' },
    ],
    preferredTier: 'ÉQUILIBRÉ',
  },
  {
    id: 'ref-10',
    code: 'MOD-10',
    title: 'Costume Bleu Nuit, Chemise Lavande & Cuir Cognac',
    subtitle: 'Costume bleu nuit moderne adouci par une chemise lavande et des notes cognac.',
    gender: 'homme',
    occasions: ['Mariage / Grande Cérémonie', 'Travail & Bureau', 'Afterwork & Soirée'],
    keywords: ['bleu nuit', 'marine', 'lavande', 'lilas', 'violet', 'cognac', 'derbies', 'costume', 'soirée'],
    palette: [
      { name: 'Bleu Nuit', hex: '#1B202C' },
      { name: 'Lavande Clair', hex: '#D3C5E5' },
      { name: 'Cuir Cognac', hex: '#9A542B' },
    ],
    leftPieces: [
      { role: 'top', label: 'Veste de costume droite', color: 'Bleu nuit', details: 'Coupe ajustée contemporaine' },
      { role: 'top', label: 'Chemise habillée unie', color: 'Lavande / Lilas', details: 'Col italien ouvert' },
      { role: 'bottom', label: 'Pantalon de costume', color: 'Bleu nuit', details: 'Revers court discret' },
      { role: 'shoes', label: 'Derbies en cuir patiné', color: 'Cognac', details: 'Finition brillante' },
    ],
    centerSilhouette:
      'Mannequin homme en costume bleu nuit sur chemise lavande clair ouverte au col, pochette violette, ceinture cuir cognac et derbies cuir cognac.',
    rightAccessories: [
      { role: 'accessory', label: 'Pochette satinée', color: 'Violet', details: 'Touche de couleur coordonnée' },
      { role: 'accessory', label: 'Montre bracelet acier', color: 'Argent / Blanc', details: 'Cadran blanc épuré' },
      { role: 'accessory', label: 'Ceinture cuir pleine fleur', color: 'Cognac', details: 'Boucle argentée' },
      { role: 'accessory', label: 'Lunettes de soleil rectangulaires', color: 'Noir', details: 'Monture fine' },
      { role: 'accessory', label: 'Porte-cartes cuir', color: 'Cognac', details: 'Assorti à la ceinture' },
    ],
    preferredTier: 'SIGNATURE',
  },
];
