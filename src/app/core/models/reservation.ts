export interface Reservation {
  id?: number;
  userKeycloakId?: string;
  eventId: number;
  reservationDate: Date;
  status: ReservationStatus;
  tickets?: Ticket[];
}

export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED'
}

export interface Ticket {
  id?: number;
  eventId: number;
  price: number;
  type: string;
  status: TicketStatus;
  qrCode?: TicketQR;
}

export enum TicketStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  SOLD = 'SOLD',
  USED = 'USED'
}

export interface TicketQR {
  id?: number;
  ticketId: number;
  qrCode: string;
  generatedAt: Date;
}