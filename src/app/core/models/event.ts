export interface Event {
  id?: number;
  title: string;
  description: string;
  eventDate: Date;
  location: string;
  capacity: number;
  organizerKeycloakId?: string;
  categories?: Category[];
  availableTickets?: number;
  imageUrl?: string;
}

export interface Category {
  id?: number;
  name: string;
}

export interface EventCategory {
  id?: number;
  eventId: number;
  categoryId: number;
}

export interface EventSearchCriteria {
  keyword?: string;
  categoryId?: number;
  location?: string;
  startDate?: Date;
  endDate?: Date;
}