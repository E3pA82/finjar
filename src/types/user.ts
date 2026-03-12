export interface User {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  selected_currency: string;
  created_at: string;
  updated_at: string;
}

export interface UserCreateInput {
  username: string;
  email: string;
  password: string;
  selected_currency?: string;
}

export interface UserUpdateInput {
  username?: string;
  email?: string;
  selected_currency?: string;
}