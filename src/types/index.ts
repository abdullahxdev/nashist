export type Role = "student" | "staff";

export interface EventResource {
  id: string;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  totalSeats: number;
  seatsLeft: number;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface Booking {
  id: string;
  resourceId: string;
  resourceTitle: string;
  seats: number;
  status: string;
  createdAt: string;
}

export interface NewBooking {
  resourceId: string;
  seats: number;
}
