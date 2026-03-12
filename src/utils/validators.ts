import { AccountType } from '../types/account';
import { TransactionType } from '../types/transaction';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

// --- Validateurs simples ---

export function isValidEmail(email: string): boolean {
  if (!email || email.trim().length === 0) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return !!password && password.length >= 6;
}

export function isValidUsername(username: string): boolean {
  if (!username || username.trim().length === 0) return false;
  return username.trim().length >= 2 && username.trim().length <= 30;
}

export function isValidPercentage(value: number): boolean {
  return typeof value === 'number' && value > 0 && value <= 100;
}

export function isValidAmount(amount: number): boolean {
  return typeof amount === 'number' && amount > 0 && isFinite(amount);
}

export function isValidDate(dateString: string): boolean {
  if (!dateString) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}

export function isNotEmpty(value: string): boolean {
  return !!value && value.trim().length > 0;
}

// --- Validateurs de formulaire ---

export interface AccountFormData {
  name: string;
  type: AccountType;
  percentage?: number;
  icon?: string;
  color?: string;
  description?: string;
  reduceFromAccountId?: string;
  currentTotalPercentage?: number;
}

export function validateAccountForm(data: AccountFormData): ValidationResult {
  const errors: Record<string, string> = {};

  // Nom
  if (!isNotEmpty(data.name)) {
    errors.name = 'Le nom du compte est requis';
  } else if (data.name.trim().length < 2) {
    errors.name = 'Le nom doit contenir au moins 2 caractères';
  } else if (data.name.trim().length > 50) {
    errors.name = 'Le nom ne peut pas dépasser 50 caractères';
  }

  // Type
  if (data.type !== 'percentage' && data.type !== 'unrelated') {
    errors.type = 'Type de compte invalide';
  }

  // Pourcentage (si compte à %)
  if (data.type === 'percentage') {
    if (data.percentage === undefined || data.percentage === null) {
      errors.percentage = 'Le pourcentage est requis';
    } else if (!isValidPercentage(data.percentage)) {
      errors.percentage = 'Le pourcentage doit être entre 1 et 100';
    }

    // Vérifier le total si on a l'info
    if (data.currentTotalPercentage !== undefined && data.percentage) {
      const newTotal = data.currentTotalPercentage + data.percentage;
      if (newTotal > 100 && !data.reduceFromAccountId) {
        errors.reduceFromAccountId =
          'Le total dépasse 100%. Sélectionnez un compte à réduire';
      }
    }
  }

  // Description (optionnelle mais limitée)
  if (data.description && data.description.length > 200) {
    errors.description = 'La description ne peut pas dépasser 200 caractères';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface TransactionFormData {
  type: TransactionType;
  amount: string | number;
  reason: string;
  description?: string;
  date: string;
  accountId?: string;
  autoAllocate?: boolean;
}

export function validateTransactionForm(data: TransactionFormData): ValidationResult {
  const errors: Record<string, string> = {};

  // Type
  if (data.type !== 'income' && data.type !== 'expense') {
    errors.type = 'Type de transaction invalide';
  }

  // Montant
  const amount = typeof data.amount === 'string' ? parseFloat(data.amount) : data.amount;
  if (isNaN(amount) || !isValidAmount(amount)) {
    errors.amount = 'Le montant doit être un nombre positif';
  }

  // Raison
  if (!isNotEmpty(data.reason)) {
    errors.reason = 'La raison est requise';
  } else if (data.reason.trim().length < 2) {
    errors.reason = 'La raison doit contenir au moins 2 caractères';
  } else if (data.reason.trim().length > 100) {
    errors.reason = 'La raison ne peut pas dépasser 100 caractères';
  }

  // Date
  if (!isValidDate(data.date)) {
    errors.date = 'Date invalide';
  }

  // Compte (requis sauf si auto-allocation)
  if (!data.autoAllocate && !data.accountId) {
    errors.accountId = 'Veuillez sélectionner un compte';
  }

  // Description (optionnelle mais limitée)
  if (data.description && data.description.length > 500) {
    errors.description = 'La description ne peut pas dépasser 500 caractères';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface LoginFormData {
  email: string;
  password: string;
}

export function validateLoginForm(data: LoginFormData): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isValidEmail(data.email)) {
    errors.email = 'Email invalide';
  }

  if (!isValidPassword(data.password)) {
    errors.password = 'Le mot de passe doit contenir au moins 6 caractères';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface RegisterFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export function validateRegisterForm(data: RegisterFormData): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isValidUsername(data.username)) {
    errors.username = 'Le nom doit contenir entre 2 et 30 caractères';
  }

  if (!isValidEmail(data.email)) {
    errors.email = 'Email invalide';
  }

  if (!isValidPassword(data.password)) {
    errors.password = 'Le mot de passe doit contenir au moins 6 caractères';
  }

  if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Les mots de passe ne correspondent pas';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}