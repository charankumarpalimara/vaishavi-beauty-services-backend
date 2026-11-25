export interface UserEntity {
  id: string;
  name: string;
  phone: string;
  email?: string;
  password?: string;
  address?: string;
  notes?: string;
  photoUrl?: string;
  role: "user";
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}
