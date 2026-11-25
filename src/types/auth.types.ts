export type UserRole = "admin" | "user";

export interface AuthUserPayload {
  id: string;
  username: string;
  role: UserRole;
  phone?: string;
  name?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
    }
  }
}
