export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";
export type ServiceLocationType = "home" | "studio";

export interface BookingServiceItem {
  title: string;
  price: number;
  quantity: number;
}

export interface BookingRecord {
  id: string;
  clientName: string;
  phone: string;
  altPhone?: string;
  serviceType: ServiceLocationType;
  address: string;
  date: string;
  timeSlot: string;
  services: BookingServiceItem[];
  totalAmount: number;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
}
