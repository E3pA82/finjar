#  FinJar — Gestion Financière Intelligente

Application mobile de gestion financière personnelle inspirée de la méthode de **T. Harv Eker** (The Secrets of the Millionaire Mind).

Divisez automatiquement vos revenus en plusieurs comptes selon des pourcentages prédéfinis :
- **NEC 55%** — Nécessités (loyer, courses, factures)
- **FFA 10%** — Liberté Financière (investissements)
- **LTSS 10%** — Épargne Long Terme
- **EDU 10%** — Éducation
- **PLAY 10%** — Plaisir
- **GIVE 5%** — Don

##  Fonctionnalités

-  **Dashboard** — Solde total, flux financier, graphiques cashflow et camembert
-  **Comptes à pourcentage** — Auto-allocation des revenus selon la méthode Harv Eker
-  **Comptes libres** — Comptes manuels sans auto-allocation
-  **Transactions** — Entrées et sorties avec raison, description, date
-  **Auto-allocation** — Un revenu se répartit automatiquement dans tous les comptes %
-  **Historique** — Recherche, filtres combinés, pagination
-  **Multi-devises** — MGA (Ariary), EUR, USD, GBP et 10+ devises
-  **Authentification locale** — Inscription, connexion, mot de passe hashé (SHA-256 + salt)
-  **100% Offline** — Fonctionne sans connexion internet
-  **Données persistées** — SQLite local, données conservées après redémarrage

##  Stack Technique

| Technologie                               | Usage                         |
|-------------------------------------------|-------------------------------|
| React Native                              | Framework mobile              |
| Expo SDK 52                               | Plateforme de développement   |
| TypeScript                                | Typage statique               |
| expo-sqlite                               | Base de données locale        |
| expo-secure-store                         | Session sécurisée             |
| expo-crypto                               | Hachage mot de passe          |
| @react-navigation                         | Navigation (tabs + stack)     |
| react-native-chart-kit                    | Graphiques (camembert)        |
| @react-native-community/datetimepicker    | Sélecteur de date             |
| @react-native-async-storage               | Stockage préférences          |

##  Structure du Projet

finjar/
├── App.tsx # Point d'entrée
├── app.json # Configuration Expo
├── eas.json # Configuration EAS Build
├── assets/ # Icônes et splash screen
└── src/
├── components/
│ ├── common/ # Button, Input, Card, Modal, Toast...
│ ├── accounts/ # AccountCard, TypeSelector, PercentageAdjuster...
│ ├── transactions/ # TransactionCard, AccountPicker, FilterBar...
│ └── dashboard/ # BalanceCard, FlowSummary, Charts...
├── screens/
│ ├── auth/ # Login, Register
│ ├── dashboard/ # Dashboard
│ ├── accounts/ # Liste, Création, Détail
│ ├── transactions/ # Nouvelle, Détail, Modification, Historique
│ └── settings/ # Profil, Mot de passe, Devise
├── navigation/ # RootNavigator, AuthNavigator, MainTabNavigator
├── database/
│ ├── connection.ts # Connexion SQLite
│ ├── migrations.ts # Création des tables
│ ├── seed.ts # Comptes Harv Eker par défaut
│ └── repositories/ # CRUD User, Account, Transaction
├── services/ # Logique métier (auth, comptes, transactions, devise)
├── hooks/ # useAuth, useAccounts, useTransactions, useDashboard
├── context/ # AuthContext, DataContext, CurrencyContext
├── types/ # Interfaces TypeScript
├── utils/ # Formatters, validators, constants, currencies
└── theme/ # Couleurs, spacing, typography


##  Installation et Développement

### Prérequis

- Node.js 18+
- npm ou yarn
- Expo Go sur téléphone (pour le développement)

### Lancer en développement

bash
# Cloner le projet
git clone <url-du-repo>
cd finjar

# Installer les dépendances
npm install

# Lancer Expo
npx expo start

Scanner le QR code avec Expo Go.

Construire l'APK

# Installer EAS CLI
npm install -g eas-cli

# Se connecter
eas login

# Lancer le build APK
eas build --platform android --profile preview

L'APK sera disponible en téléchargement sur expo.dev (~15-30 min de build).

# Installer l'APK

Télécharger l'APK sur le téléphone
Paramètres → Sécurité → Autoriser les sources inconnues
Installer l'APK
L'app fonctionne sans internet 

#  Méthode Harv Eker — Les 6 Jarres

Jarre	                        %	    Description
NEC — Nécessités	            55%	    Dépenses essentielles du quotidien
FFA — Liberté Financière	    10%	    Investissements (ne jamais dépenser)
LTSS — Épargne Long Terme	    10%	    Gros achats futurs, urgences
EDU — Éducation	                10%	    Formation, livres, développement
PLAY — Plaisir	                10%	    Loisirs, restaurants (à dépenser chaque mois)
GIVE — Don	                    5%	    Charité, cadeaux, contribuer

# Licence

Projet personnel — Usage privé.

# Auteur

Développé avec ❤️ pour une meilleure gestion financière.

