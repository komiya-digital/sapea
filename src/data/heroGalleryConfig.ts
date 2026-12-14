import {
  STITCH_CATEGORIES,
  STITCH_HERO_IMAGE,
  STITCH_HOME_LOOKS,
} from '@/data/stitchMockData';

export type HeroGalleryCategory =
  | 'Style familial'
  | 'Style femme'
  | 'Style homme'
  | 'Tenues de cérémonie'
  | 'Mode traditionnelle'
  | 'Accessoires';

export interface HeroGalleryItem {
  id: string;
  image: string;
  alt: string;
  title: string;
  category: HeroGalleryCategory;
  subtitle?: string;
  order: number;
  active: boolean;
  href?: string;
  objectPosition?: string;
}

/**
 * Configuration centralisée de la galerie Hero de la page d'accueil.
 * Les visuels peuvent être remplacés, réordonnés ou désactivés ici
 * sans modifier le code de la page d'accueil.
 */
export const HERO_GALLERY_ITEMS: HeroGalleryItem[] = [
  {
    id: 'hero-famille-wax',
    image: STITCH_HERO_IMAGE,
    alt: 'Famille et couple ivoiriens élégants à Abidjan en tenue wax contemporaine',
    title: 'Élégance Métissée',
    category: 'Style familial',
    subtitle: 'Tenues assorties pour toute la famille',
    order: 1,
    active: true,
    href: '/catalogue?gender=famille',
    objectPosition: '50% 18%',
  },
  {
    id: 'hero-style-femme',
    image: STITCH_CATEGORIES[0].image,
    alt: 'Femme en robe wax moderne jaune et verte',
    title: 'Éclat Wax Moderne',
    category: 'Style femme',
    subtitle: 'Robes, coupes fluides & prêt-à-porter',
    order: 2,
    active: true,
    href: '/catalogue?gender=femme',
    objectPosition: '50% 15%',
  },
  {
    id: 'hero-style-homme',
    image: STITCH_CATEGORIES[1].image,
    alt: 'Homme moderne en chemise de lin brodée',
    title: 'Lin & Broderie Fine',
    category: 'Style homme',
    subtitle: 'Chemises taillées & élégance urbaine',
    order: 3,
    active: true,
    href: '/catalogue?gender=homme',
    objectPosition: '50% 15%',
  },
  {
    id: 'hero-ceremonie-terracotta',
    image: STITCH_HOME_LOOKS[0].image,
    alt: 'Femme en tailleur pantalon terracotta contemporain pour cérémonie',
    title: 'Cérémonie Urbaine',
    category: 'Tenues de cérémonie',
    subtitle: 'Mariages civils & réceptions',
    order: 4,
    active: true,
    href: '/catalogue?gender=femme',
    objectPosition: '50% 15%',
  },
  {
    id: 'hero-mode-traditionnelle',
    image: STITCH_HOME_LOOKS[1].image,
    alt: 'Homme en tunique émeraude col officier et chino beige',
    title: 'Tunique Émeraude',
    category: 'Mode traditionnelle',
    subtitle: 'Coupes traditionnelles revisitées',
    order: 5,
    active: true,
    href: '/catalogue?gender=homme',
    objectPosition: '50% 12%',
  },
  {
    id: 'hero-duo-famille',
    image: STITCH_HOME_LOOKS[2].image,
    alt: 'Mère et fille en robes wax indigo et or assorties',
    title: 'Duo Mère & Fille',
    category: 'Style familial',
    subtitle: 'Wax indigo grand teint',
    order: 6,
    active: true,
    href: '/catalogue?gender=famille',
    objectPosition: '50% 15%',
  },
  {
    id: 'hero-accessoires-artisans',
    image: STITCH_CATEGORIES[3].image,
    alt: 'Sacs en cuir artisanal, bijoux en perles et étoffes tissées',
    title: 'Savoir-Faire Local',
    category: 'Accessoires',
    subtitle: 'Maroquinerie, perles & finitions',
    order: 7,
    active: true,
    href: '/boutiques',
    objectPosition: '50% 40%',
  },
];

export function getActiveHeroGalleryItems(): HeroGalleryItem[] {
  return HERO_GALLERY_ITEMS.filter((item) => item.active).sort((a, b) => a.order - b.order);
}
