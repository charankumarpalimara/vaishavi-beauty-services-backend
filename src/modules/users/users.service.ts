import { IUserRepository, userRepository } from "./users.repository.js";
import { RegisterUserDto, UpdateUserProfileDto } from "./users.dto.js";
import { UserEntity } from "./users.entity.js";
import { NotFoundError } from "../../errors/notFoundError.js";
import { ConflictError } from "../../errors/conflictError.js";

export class UsersService {
  constructor(private readonly repository: IUserRepository = userRepository) {}

  public async getProfile(userId: string): Promise<UserEntity> {
    const user = await this.repository.findById(userId);
    if (!user) {
      throw new NotFoundError("User profile not found");
    }
    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      address: user.address,
      notes: user.notes,
      photoUrl: user.photoUrl,
      role: "user",
      isActive: user.isActive,
    };
  }

  public async updateProfile(userId: string, dto: UpdateUserProfileDto): Promise<UserEntity> {
    const updated = await this.repository.update(userId, dto);
    if (!updated) {
      throw new NotFoundError("User profile not found");
    }
    return updated;
  }

  public async registerOrFindUser(dto: RegisterUserDto): Promise<UserEntity> {
    const existing = await this.repository.findByPhone(dto.phone);
    if (existing) {
      return {
        id: existing.id,
        name: existing.name,
        phone: existing.phone,
        email: existing.email,
        address: existing.address,
        notes: existing.notes,
        photoUrl: existing.photoUrl,
        role: "user",
        isActive: existing.isActive,
      };
    }

    const newUser: UserEntity = {
      id: `usr-${Date.now()}`,
      name: dto.name,
      phone: dto.phone,
      email: dto.email,
      password: dto.password,
      address: dto.address,
      notes: dto.notes,
      photoUrl: dto.photoUrl,
      role: "user",
      isActive: true,
    };

    return this.repository.create(newUser);
  }

  public async getAllUsers(): Promise<UserEntity[]> {
    return this.repository.findAll();
  }
}

export const usersService = new UsersService();
