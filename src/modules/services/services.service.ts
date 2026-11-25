import { IServiceRepository, serviceRepository, PaginatedServicesResult, ServiceStats } from "./services.repository.js";
import { CreateServiceDto, UpdateServiceDto, FilterServicesDto } from "./services.dto.js";
import { ServiceItem } from "./services.entity.js";
import { NotFoundError } from "../../errors/notFoundError.js";
import { categoryRepository } from "../categories/categories.repository.js";

export class ServicesService {
  constructor(private readonly repository: IServiceRepository = serviceRepository) {}

  public async getAllServices(filter?: FilterServicesDto): Promise<ServiceItem[]> {
    return this.repository.findAll(filter);
  }

  public async getPaginatedServices(
    filter?: FilterServicesDto,
    pagination?: { page?: number; limit?: number }
  ): Promise<PaginatedServicesResult> {
    return this.repository.findPaginated(filter, pagination);
  }

  public async getServiceStats(): Promise<ServiceStats> {
    return this.repository.getStats();
  }

  public async getServiceById(id: string): Promise<ServiceItem> {
    const service = await this.repository.findById(id);
    if (!service) {
      throw new NotFoundError(`Service with ID '${id}' not found`);
    }
    return service;
  }

  public async createService(dto: CreateServiceDto): Promise<ServiceItem> {
    // If categoryId is given, fetch accurate categoryName from Category repository
    let categoryName = dto.categoryName;
    if (dto.categoryId && dto.categoryId !== "custom") {
      const cat = await categoryRepository.findById(dto.categoryId);
      if (cat) {
        categoryName = cat.name;
      }
    }

    const newService: ServiceItem = {
      id: `svc-${Date.now()}`,
      title: dto.title,
      categoryId: dto.categoryId || "custom",
      categoryName: categoryName || "Custom",
      price: dto.price,
      originalPrice: dto.originalPrice,
      durationMinutes: dto.durationMinutes || 30,
      rating: 5.0,
      reviewsCount: 1,
      description: dto.description || "Professional beauty service by Vaishnavi.",
      inclusions: dto.inclusions && dto.inclusions.length ? dto.inclusions : ["Hygiene single-use disposables"],
      image: dto.image || "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80",
      isPopular: dto.isPopular,
      tag: dto.tag,
    };

    return this.repository.create(newService);
  }

  public async updateService(id: string, dto: UpdateServiceDto): Promise<ServiceItem> {
    let categoryName = dto.categoryName;
    if (dto.categoryId && dto.categoryId !== "custom") {
      const cat = await categoryRepository.findById(dto.categoryId);
      if (cat) {
        categoryName = cat.name;
      }
    }

    const updates: Partial<ServiceItem> = {
      ...dto,
      ...(categoryName ? { categoryName } : {}),
    };

    const updated = await this.repository.update(id, updates);
    if (!updated) {
      throw new NotFoundError(`Service with ID '${id}' not found`);
    }
    return updated;
  }

  public async updatePrice(id: string, price: number): Promise<ServiceItem> {
    const updated = await this.repository.update(id, { price });
    if (!updated) {
      throw new NotFoundError(`Service with ID '${id}' not found`);
    }
    return updated;
  }

  public async deleteService(id: string): Promise<boolean> {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw new NotFoundError(`Service with ID '${id}' not found`);
    }
    return true;
  }
}

export const servicesService = new ServicesService();
