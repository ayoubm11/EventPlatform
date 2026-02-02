export interface Payment {
  id?: number;
  reservationId: number;
  amount: number;
  paymentMethod: string;
  status: PaymentStatus;
  paymentDate: Date;
  transactions?: Transaction[];
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}

export interface Transaction {
  id?: number;
  paymentId: number;
  provider: string;
  reference: string;
  createdAt: Date;
}