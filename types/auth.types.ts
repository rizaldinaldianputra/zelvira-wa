export interface LoginRequest {
  username?: string;
  email?: string;
  password?: string;
}

export interface RegisterRequest {
  username?: string;
  email?: string;
  password?: string;
}

export interface User {
  id: string | number;
  username: string;
  email: string;
  role: string;
  accessibleMenus: string[];
}

export interface JwtResponse {
  token: string;
  id: string | number;
  username: string;
  email: string;
  role: string;
  accessibleMenus: string[];
}
