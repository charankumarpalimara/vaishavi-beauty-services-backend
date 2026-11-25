export interface AdminEntity {
  id: string;
  username: string;
  password: string;
  name: string;
  phone: string;
  email?: string;
  role: "admin";
  isActive: boolean;
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}
