import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { ReservationService } from '../../../core/services/reservation.service';
import { EventService } from '../../../core/services/event.service';
import { Reservation, ReservationStatus } from '../../../core/models/reservation';
import { Event } from '../../../core/models/event';
import { TicketQrComponent } from '../ticket-qr/ticket-qr.component';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './my-reservations.component.html',
  styleUrls: ['./my-reservations.component.css']
})
export class MyReservationsComponent implements OnInit {
  reservations: (Reservation & { event?: Event })[] = [];
  loading = false;
  error = '';

  constructor(
    private reservationService: ReservationService,
    private eventService: EventService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.loading = true;
    this.reservationService.getMyReservations().subscribe({
      next: (reservations) => {
        // Charger les détails des événements pour chaque réservation
        const eventRequests = reservations.map(res =>
          this.eventService.getEventById(res.eventId)
        );

        forkJoin(eventRequests).subscribe({
          next: (events) => {
            this.reservations = reservations.map((res, index) => ({
              ...res,
              event: events[index]
            }));
            this.loading = false;
          },
          error: (err) => {
            console.error('Error loading event details:', err);
            this.reservations = reservations;
            this.loading = false;
          }
        });
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des réservations';
        this.loading = false;
        console.error('Error loading reservations:', err);
      }
    });
  }

  viewTicket(reservation: Reservation): void {
    this.dialog.open(TicketQrComponent, {
      width: '400px',
      data: { reservation }
    });
  }

  cancelReservation(reservation: Reservation): void {
    if (confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
      if (reservation.id) {
        this.reservationService.cancelReservation(reservation.id).subscribe({
          next: () => {
            this.loadReservations();
          },
          error: (err) => {
            console.error('Error canceling reservation:', err);
            alert('Erreur lors de l\'annulation de la réservation');
          }
        });
      }
    }
  }

  getStatusClass(status: ReservationStatus): string {
    switch(status) {
      case ReservationStatus.CONFIRMED: return 'status-confirmed';
      case ReservationStatus.PENDING: return 'status-pending';
      case ReservationStatus.CANCELLED: return 'status-cancelled';
      default: return '';
    }
  }

  getStatusLabel(status: ReservationStatus): string {
    switch(status) {
      case ReservationStatus.CONFIRMED: return 'Confirmée';
      case ReservationStatus.PENDING: return 'En attente';
      case ReservationStatus.CANCELLED: return 'Annulée';
      default: return status;
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}