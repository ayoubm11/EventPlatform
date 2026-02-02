import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { ReservationService } from '../../../core/services/reservation.service';
import { PaymentService } from '../../../core/services/payment.service';
import { Event } from '../../../core/models/event';
import { Reservation, ReservationStatus } from '../../../core/models/reservation';
import { Payment, PaymentStatus } from '../../../core/models/payment';

@Component({
  selector: 'app-reservation-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  templateUrl: './reservation-dialog.component.html',
  styleUrls: ['./reservation-dialog.component.css']
})
export class ReservationDialogComponent implements OnInit {
  reservationForm: FormGroup;
  loading = false;
  error = '';
  step: 'reservation' | 'payment' | 'success' = 'reservation';
  createdReservation: Reservation | null = null;

  ticketTypes = [
    { value: 'STANDARD', label: 'Standard', price: 50 },
    { value: 'VIP', label: 'VIP', price: 100 },
    { value: 'PREMIUM', label: 'Premium', price: 150 }
  ];

  paymentMethods = [
    { value: 'CARD', label: 'Carte bancaire' },
    { value: 'PAYPAL', label: 'PayPal' },
    { value: 'CASH', label: 'Espèces' }
  ];

  constructor(
    private fb: FormBuilder,
    private reservationService: ReservationService,
    private paymentService: PaymentService,
    public dialogRef: MatDialogRef<ReservationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { event: Event }
  ) {
    this.reservationForm = this.fb.group({
      ticketType: ['STANDARD', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
      paymentMethod: ['CARD', Validators.required]
    });
  }

  ngOnInit(): void {
    this.reservationForm.get('quantity')?.valueChanges.subscribe(() => {
      this.updateTotalPrice();
    });
    this.reservationForm.get('ticketType')?.valueChanges.subscribe(() => {
      this.updateTotalPrice();
    });
  }

  get selectedTicketType() {
    const typeValue = this.reservationForm.get('ticketType')?.value;
    return this.ticketTypes.find(t => t.value === typeValue);
  }

  get totalPrice(): number {
    const quantity = this.reservationForm.get('quantity')?.value || 1;
    const ticketPrice = this.selectedTicketType?.price || 0;
    return quantity * ticketPrice;
  }

  updateTotalPrice(): void {
    // Force update of the view
  }

  createReservation(): void {
    if (this.reservationForm.invalid) return;

    this.loading = true;
    this.error = '';

    const reservation: Reservation = {
      eventId: this.data.event.id!,
      reservationDate: new Date(),
      status: ReservationStatus.PENDING,
      tickets: [{
        eventId: this.data.event.id!,
        price: this.selectedTicketType!.price,
        type: this.reservationForm.value.ticketType,
        status: 'RESERVED' as any
      }]
    };

    this.reservationService.createReservation(reservation).subscribe({
      next: (createdReservation) => {
        this.createdReservation = createdReservation;
        this.step = 'payment';
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Erreur lors de la création de la réservation';
        console.error('Reservation error:', err);
      }
    });
  }

  processPayment(): void {
    if (!this.createdReservation) return;

    this.loading = true;
    this.error = '';

    const payment: Payment = {
      reservationId: this.createdReservation.id!,
      amount: this.totalPrice,
      paymentMethod: this.reservationForm.value.paymentMethod,
      status: PaymentStatus.PENDING,
      paymentDate: new Date()
    };

    this.paymentService.processPayment(payment).subscribe({
      next: () => {
        this.step = 'success';
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Erreur lors du paiement';
        console.error('Payment error:', err);
      }
    });
  }

  closeDialog(): void {
    this.dialogRef.close(this.step === 'success');
  }
}