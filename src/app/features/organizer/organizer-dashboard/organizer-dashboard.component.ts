import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { EventService } from '../../../core/services/event.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { Event } from '../../../core/models/event';
import { Reservation } from '../../../core/models/reservation';

@Component({
  selector: 'app-organizer-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatGridListModule
  ],
  templateUrl: './organizer-dashboard.component.html',
  styleUrls: ['./organizer-dashboard.component.css']
})
export class OrganizerDashboardComponent implements OnInit {
  myEvents: Event[] = [];
  totalEvents = 0;
  upcomingEvents = 0;
  totalReservations = 0;
  totalRevenue = 0;

  constructor(
    private eventService: EventService,
    private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.eventService.getMyEvents().subscribe({
      next: (events) => {
        this.myEvents = events;
        this.totalEvents = events.length;
        this.upcomingEvents = events.filter(e => 
          new Date(e.eventDate) > new Date()
        ).length;
        this.calculateStatistics();
      },
      error: (err) => console.error('Error loading events:', err)
    });
  }

  calculateStatistics(): void {
    // Calculate total reservations and revenue for all events
    this.myEvents.forEach(event => {
      if (event.id) {
        this.reservationService.getReservationsByEvent(event.id).subscribe({
          next: (reservations) => {
            this.totalReservations += reservations.length;
            // Assuming each reservation has tickets with prices
            reservations.forEach(res => {
              res.tickets?.forEach(ticket => {
                this.totalRevenue += ticket.price;
              });
            });
          }
        });
      }
    });
  }
}