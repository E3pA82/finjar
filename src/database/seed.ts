import { generateUUID } from '../utils/uuid';
import { SQLiteDatabase } from 'expo-sqlite';
import { colors } from '../theme/colors';

export interface HarvEkerAccount {
  name: string;
  percentage: number;
  icon: string;
  color: string;
  description: string;
}

export const HARV_EKER_ACCOUNTS: HarvEkerAccount[] = [
  {
    name: 'NEC - Nécessités',
    percentage: 55,
    icon: 'home',
    color: colors.accountColors[0],
    description:
      'Compte pour les dépenses essentielles : loyer, nourriture, factures, transport',
  },
  {
    name: 'FFA - Liberté Financière',
    percentage: 10,
    icon: 'trending-up',
    color: colors.accountColors[1],
    description:
      'Investissements et revenus passifs. Ne jamais dépenser, seulement investir',
  },
  {
    name: 'LTSS - Épargne Long Terme',
    percentage: 10,
    icon: 'shield-checkmark',
    color: colors.accountColors[2],
    description:
      'Épargne pour les gros achats futurs : voiture, maison, urgences',
  },
  {
    name: 'EDU - Éducation',
    percentage: 10,
    icon: 'school',
    color: colors.accountColors[3],
    description:
      'Formation, livres, cours, développement personnel et professionnel',
  },
  {
    name: 'PLAY - Plaisir',
    percentage: 10,
    icon: 'game-controller',
    color: colors.accountColors[4],
    description:
      'Se faire plaisir ! Restaurants, loisirs, shopping. À dépenser chaque mois',
  },
  {
    name: 'GIVE - Don',
    percentage: 5,
    icon: 'heart',
    color: colors.accountColors[5],
    description:
      'Dons, cadeaux, charité. Contribuer et donner aux autres',
  },
];

export async function seedHarvEkerAccounts(
  db: SQLiteDatabase,
  userId: string
): Promise<void> {
  console.log('[DB] Seeding Harv Eker accounts...');

  for (const account of HARV_EKER_ACCOUNTS) {
    const id = generateUUID();

    await db.runAsync(
      `INSERT INTO accounts (id, user_id, name, type, percentage, balance, icon, color, description)
       VALUES (?, ?, ?, 'percentage', ?, 0, ?, ?, ?);`,
      [
        id,
        userId,
        account.name,
        account.percentage,
        account.icon,
        account.color,
        account.description,
      ]
    );

    console.log(`[DB] Created account: ${account.name} (${account.percentage}%)`);
  }

  console.log('[DB] Harv Eker accounts seeded successfully');
}