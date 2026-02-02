import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';


interface User {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
  enabled: boolean;
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  loading = false;
  error = '';
  displayedColumns: string[] = ['username', 'email', 'name', 'roles', 'status', 'actions'];

  constructor(
    private http: HttpClient,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    // Simuler le chargement des utilisateurs depuis Keycloak
    this.http.get<User[]>('http://localhost:8080/api/admin/users').subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des utilisateurs';
        this.loading = false;
        console.error('Error loading users:', err);
        // Données de démonstration
        this.users = [
          {
            id: '1',
            username: 'admin',
            email: 'admin@example.com',
            firstName: 'Admin',
            lastName: 'User',
            roles: ['ADMIN'],
            enabled: true
          },
          {
            id: '2',
            username: 'organizer1',
            email: 'organizer@example.com',
            firstName: 'John',
            lastName: 'Organizer',
            roles: ['ORGANIZER'],
            enabled: true
          }
        ];
        this.loading = false;
      }
    });
  }

  toggleUserStatus(user: User): void {
    user.enabled = !user.enabled;
    // Appel API pour mettre à jour le statut
    this.http.patch(`http://localhost:8080/api/admin/users/${user.id}/status`, {
      enabled: user.enabled
    }).subscribe({
      next: () => {
        console.log('User status updated');
      },
      error: (err) => {
        console.error('Error updating user status:', err);
        user.enabled = !user.enabled; // Rollback
      }
    });
  }

  deleteUser(user: User): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.username} ?`)) {
      this.http.delete(`http://localhost:8080/api/admin/users/${user.id}`).subscribe({
        next: () => {
          this.loadUsers();
        },
        error: (err) => {
          console.error('Error deleting user:', err);
        }
      });
    }
  }
}