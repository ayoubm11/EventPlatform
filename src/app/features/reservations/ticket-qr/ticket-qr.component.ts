import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Reservation } from '../../../core/models/reservation';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-ticket-qr',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './ticket-qr.component.html',
  styleUrls: ['./ticket-qr.component.css']
})
export class TicketQrComponent implements OnInit {
  qrCodeDataUrl = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { reservation: Reservation },
    public dialogRef: MatDialogRef<TicketQrComponent>
  ) {}

  ngOnInit(): void {
    this.generateQRCode();
  }

  async generateQRCode(): Promise<void> {
    try {
      const qrData = JSON.stringify({
        reservationId: this.data.reservation.id,
        eventId: this.data.reservation.eventId,
        userId: this.data.reservation.userKeycloakId,
        timestamp: new Date().toISOString()
      });

      this.qrCodeDataUrl = await QRCode.toDataURL(qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  }

  downloadTicket(): void {
    const link = document.createElement('a');
    link.href = this.qrCodeDataUrl;
    link.download = `ticket-${this.data.reservation.id}.png`;
    link.click();
  }

  printTicket(): void {
    window.print();
  }
}