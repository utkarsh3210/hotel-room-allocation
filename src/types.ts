export interface Room {
  id: string; // e.g., "101", "201", "1001"
  floor: number;
  number: number; // 1-10 or 1-7 (sequential index on floor)
  occupied: boolean;
}

export interface BookingRequest {
  count: number;
}

export interface BookingResult {
  success: boolean;
  rooms: Room[];
  message?: string;
}
