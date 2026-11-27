export interface ServiceItem {
  id: string;
  title: string;
  categoryId: string;
  categoryName: string;
  price: number;
  originalPrice?: number;
  durationMinutes: number;
  rating: number;
  reviewsCount: number;
  description: string;
  inclusions: string[];
  image: string;
  isPopular?: boolean;
  tag?: string;
  isActive?: boolean;
}
