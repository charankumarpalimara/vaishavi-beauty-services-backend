export type BannerPlatform = "web" | "mobile";

export type BannerScreen =
  | "web_hero"
  | "mobile_home"
  | "mobile_auth";

export interface BannerEntity {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  discountText?: string;
  imageUrl: string;
  linkUrl?: string;
  buttonText?: string;
  platform: BannerPlatform;
  screen: BannerScreen;
  placement?: string;
  displayOrder: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
  updatedAt?: string;
}
