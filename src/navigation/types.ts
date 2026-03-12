import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// --- Auth Stack ---
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// --- Main Tabs ---
export type MainTabParamList = {
  DashboardTab: undefined;
  AccountsTab: undefined;
  NewTransactionTab: undefined;
  HistoryTab: undefined;
  ProfileTab: undefined;
};

// --- Root Stack (inclut tabs + modaux) ---
export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  AccountDetail: { accountId: string };
  CreateAccount: undefined;
  EditAccount: { accountId: string };
  TransactionDetail: { transactionId: string };
  EditTransaction: { transactionId: string };
  SelectCurrency: undefined;
  ChangePassword: undefined;
};

// --- Screen Props helpers ---
export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type RootScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof MainTabParamList> =
  BottomTabScreenProps<MainTabParamList, T>;

// Déclaration globale pour useNavigation typé
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}