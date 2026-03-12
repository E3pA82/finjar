import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { User, UserUpdateInput } from '../types/user';
import {
  createUser,
  getUserByEmail,
  getUserById,
  updateUser,
  userExistsByEmail,
  userExistsByUsername,
} from '../database/repositories/userRepository';
import { getDatabase } from '../database/connection';

const SESSION_KEY = 'finjar_session_user_id';
const SALT_LENGTH = 16;
const SEPARATOR = ':';

// --- Hashing ---

async function generateSalt(): Promise<string> {
  const randomBytes = await Crypto.getRandomBytesAsync(SALT_LENGTH);
  return Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await generateSalt();
  const toHash = salt + password;
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    toHash
  );
  return `${salt}${SEPARATOR}${hash}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const parts = storedHash.split(SEPARATOR);
  if (parts.length !== 2) {
    return false;
  }

  const [salt, originalHash] = parts;
  const toHash = salt + password;
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    toHash
  );

  return hash === originalHash;
}

// --- Session ---

export async function saveSession(user: User): Promise<void> {
  try {
    await SecureStore.setItemAsync(SESSION_KEY, user.id);
    console.log(`[Auth] Session saved for user: ${user.username}`);
  } catch (error) {
    console.error('[Auth] Failed to save session:', error);
    throw new Error('Impossible de sauvegarder la session');
  }
}

export async function getStoredSession(): Promise<User | null> {
  try {
    const userId = await SecureStore.getItemAsync(SESSION_KEY);
    if (!userId) {
      return null;
    }

    const user = await getUserById(userId);
    if (!user) {
      await clearSession();
      return null;
    }

    console.log(`[Auth] Session restored for user: ${user.username}`);
    return user;
  } catch (error) {
    console.error('[Auth] Failed to get session:', error);
    return null;
  }
}

export async function clearSession(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    console.log('[Auth] Session cleared');
  } catch (error) {
    console.error('[Auth] Failed to clear session:', error);
  }
}

// --- Register ---

export async function register(
  username: string,
  email: string,
  password: string,
  selectedCurrency: string = 'MGA'
): Promise<User> {
  const emailExists = await userExistsByEmail(email);
  if (emailExists) {
    throw new Error('Cet email est déjà utilisé');
  }

  const usernameExists = await userExistsByUsername(username);
  if (usernameExists) {
    throw new Error("Ce nom d'utilisateur est déjà pris");
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser(username, email, passwordHash, selectedCurrency);
  await saveSession(user);

  console.log(`[Auth] User registered: ${user.username}`);
  return user;
}

// --- Login ---

export async function login(email: string, password: string): Promise<User> {
  const user = await getUserByEmail(email);
  if (!user) {
    throw new Error('Email ou mot de passe incorrect');
  }

  const isValid = await verifyPassword(password, user.password_hash);
  if (!isValid) {
    throw new Error('Email ou mot de passe incorrect');
  }

  await saveSession(user);

  console.log(`[Auth] User logged in: ${user.username}`);
  return user;
}

// --- Profile ---

export async function updateProfile(
  userId: string,
  data: UserUpdateInput
): Promise<User> {
  if (data.email) {
    const existingUser = await getUserByEmail(data.email);
    if (existingUser && existingUser.id !== userId) {
      throw new Error('Cet email est déjà utilisé par un autre compte');
    }
  }

  if (data.username) {
    const existingUser = await getUserByEmail(data.username);
    if (existingUser && existingUser.id !== userId) {
      throw new Error("Ce nom d'utilisateur est déjà pris");
    }
  }

  await updateUser(userId, data);

  const updated = await getUserById(userId);
  if (!updated) {
    throw new Error('Utilisateur non trouvé après mise à jour');
  }

  console.log(`[Auth] Profile updated for: ${updated.username}`);
  return updated;
}

// --- Change Password ---

export async function changePassword(
  userId: string,
  oldPassword: string,
  newPassword: string
): Promise<void> {
  const user = await getUserById(userId);
  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  const isOldValid = await verifyPassword(oldPassword, user.password_hash);
  if (!isOldValid) {
    throw new Error('Mot de passe actuel incorrect');
  }

  const newHash = await hashPassword(newPassword);

  const db = await getDatabase();
  await db.runAsync(
    `UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?;`,
    [newHash, userId]
  );

  console.log(`[Auth] Password changed for user: ${user.username}`);
}

// --- Logout ---

export async function logout(): Promise<void> {
  await clearSession();
  console.log('[Auth] User logged out');
}