export const ACCOUNT_COLORS = [
  '#6366F1', // indigo
  '#EC4899', // pink
  '#F59E0B', // amber
  '#10B981', // emerald
  '#3B82F6', // blue
  '#8B5CF6', // violet
  '#EF4444', // red
  '#06B6D4', // cyan
  '#F97316', // orange
  '#84CC16', // lime
  '#14B8A6', // teal
  '#E11D48', // rose
] as const;

export const ACCOUNT_ICONS = [
  { name: 'wallet', label: 'Portefeuille' },
  { name: 'home', label: 'Maison' },
  { name: 'cash', label: 'Cash' },
  { name: 'card', label: 'Carte' },
  { name: 'trending-up', label: 'Investissement' },
  { name: 'shield-checkmark', label: 'Protection' },
  { name: 'school', label: 'Éducation' },
  { name: 'game-controller', label: 'Jeux' },
  { name: 'heart', label: 'Don' },
  { name: 'gift', label: 'Cadeau' },
  { name: 'car', label: 'Voiture' },
  { name: 'airplane', label: 'Voyage' },
  { name: 'restaurant', label: 'Restaurant' },
  { name: 'medical', label: 'Santé' },
  { name: 'fitness', label: 'Sport' },
  { name: 'book', label: 'Livre' },
  { name: 'musical-notes', label: 'Musique' },
  { name: 'briefcase', label: 'Travail' },
  { name: 'cart', label: 'Shopping' },
  { name: 'build', label: 'Outils' },
  { name: 'sparkles', label: 'Loisirs' },
  { name: 'pricetag', label: 'Étiquette' },
  { name: 'star', label: 'Étoile' },
  { name: 'save', label: 'Épargne' },
] as const;

export const HARV_EKER_DEFAULTS = [
  {
    name: 'NEC - Nécessités',
    percentage: 55,
    icon: 'home',
    color: '#6366F1',
    description: 'Compte pour les dépenses essentielles : loyer, nourriture, factures, transport',
  },
  {
    name: 'FFA - Liberté Financière',
    percentage: 10,
    icon: 'trending-up',
    color: '#EC4899',
    description: 'Investissements et revenus passifs. Ne jamais dépenser, seulement investir',
  },
  {
    name: 'LTSS - Épargne Long Terme',
    percentage: 10,
    icon: 'shield-checkmark',
    color: '#F59E0B',
    description: 'Épargne pour les gros achats futurs : voiture, maison, urgences',
  },
  {
    name: 'EDU - Éducation',
    percentage: 10,
    icon: 'school',
    color: '#10B981',
    description: 'Formation, livres, cours, développement personnel et professionnel',
  },
  {
    name: 'PLAY - Plaisir',
    percentage: 10,
    icon: 'game-controller',
    color: '#3B82F6',
    description: 'Se faire plaisir ! Restaurants, loisirs, shopping. À dépenser chaque mois',
  },
  {
    name: 'GIVE - Don',
    percentage: 5,
    icon: 'heart',
    color: '#8B5CF6',
    description: 'Dons, cadeaux, charité. Contribuer et donner aux autres',
  },
] as const;

export const TRANSACTION_REASONS = [
  'Salaire',
  'Freelance',
  'Courses',
  'Loyer',
  'Transport',
  'Restaurant',
  'Shopping',
  'Facture',
  'Abonnement',
  'Cadeau',
  'Épargne',
  'Investissement',
  'Remboursement',
  'Autre',
] as const;

export const DEFAULT_CURRENCY = 'MGA';

export const PAGINATION_LIMIT = 20; 