export interface AuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  date_joined: string;
}

export interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface TokenPair {
  access: string;
  refresh: string;
}
