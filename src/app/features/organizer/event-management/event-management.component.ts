import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { EventService } from '../../../core/services/event.service';
import { Event } from '../../../core/models/event';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-event-management',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  templateUrl: './event-management.component.html',
  styleUrls: ['./event-management.component.css']
})
export class EventManagementComponent implements OnInit {
  events: Event[] = [];
  loading = false;
  error = '';
  displayedColumns: string[] = ['title', 'date', 'location', 'capacity', 'status', 'actions'];

  constructor(
    private eventService: EventService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading = true;
    this.eventService.getMyEvents().subscribe({
      next: (events) => {
        this.events = events;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des événements';
        this.loading = false;
        console.error('Error loading events:', err);
      }
    });
  }

  createEvent(): void {
    this.router.navigate(['/organizer/events/new']);
  }

  editEvent(event: Event): void {
    this.router.navigate(['/organizer/events', event.id]);
  }

  deleteEvent(event: Event): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Confirmer la suppression',
        message: `Êtes-vous sûr de vouloir supprimer l'événement "${event.title}" ?`,
        confirmText: 'Supprimer',
        cancelText: 'Annuler'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && event.id) {
        this.eventService.deleteEvent(event.id).subscribe({
          next: () => {
            this.loadEvents();
          },
          error: (err) => {
            console.error('Error deleting event:', err);
            this.error = 'Erreur lors de la suppression de l\'événement';
          }
        });
      }
    });
  }

  viewReservations(event: Event): void {
    this.router.navigate(['/organizer/events', event.id, 'reservations']);
  }

  getEventStatus(event: Event): string {
    const eventDate = new Date(event.eventDate);
    const now = new Date();
    
    if (eventDate < now) {
      return 'Terminé';
    } else if (!event.availableTickets || event.availableTickets === 0) {
      return 'Complet';
    } else {
      return 'Disponible';
    }
  }

  getStatusClass(event: Event): string {
    const status = this.getEventStatus(event);
    switch(status) {
      case 'Terminé': return 'status-finished';
      case 'Complet': return 'status-full';
      case 'Disponible': return 'status-available';
      default: return '';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}