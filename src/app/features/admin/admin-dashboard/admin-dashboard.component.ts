import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { EventService } from '../../../core/services/event.service';
import { PaymentService } from '../../../core/services/payment.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatGridListModule
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  totalEvents = 0;
  totalUsers = 0;
  totalRevenue = 0;
  totalPayments = 0;

  constructor(
    private eventService: EventService,
    private paymentService: PaymentService
  ) {}

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.eventService.getAllEvents().subscribe({
      next: (events) => {
        this.totalEvents = events.length;
      }
    });

    this.paymentService.getAllPayments().subscribe({
      next: (payments) => {
        this.totalPayments = payments.length;
        this.totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
      }
    });
  }
}