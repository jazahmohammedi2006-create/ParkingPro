export type SpotStatus = 'available' | 'occupied' | 'reserved' | 'maintenance' | 'ev-free';
export type SpotCategory = 'standard' | 'ev-charging' | 'disabled' | 'premium';

export interface ParkingSpot {
  id: string;
  label: string;
  status: SpotStatus;
  category: SpotCategory;
  floor: number;
  section: string;
  hourlyRate: number;
  note?: string;
  currentReservationId?: string;
}

export interface Reservation {
  id: string;
  spotId: string;
  userId: string;
  startTime: any;
  endTime?: any;
  status: 'active' | 'completed' | 'cancelled';
}

export interface Stats {
  available: number;
  occupied: number;
  reserved: number;
  maintenance: number;
}

export interface Vehicle {
  id: string;
  userId: string;
  make: string;
  model: string;
  plate: string;
  color: string;
  isDefault: boolean;
}

export interface Watch {
  id: string;
  userId: string;
  spotId?: string;
  category?: string;
  active: boolean;
  createdAt: any;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  spotId?: string;
  createdAt: any;
}
