import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { EventService } from '../../../core/services/event.service';
import { Event, Category } from '../../../core/models/event';

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  templateUrl: './event-form.component.html',
  styleUrls: ['./event-form.component.css']
})
export class EventFormComponent implements OnInit {
  eventForm: FormGroup;
  loading = false;
  error = '';
  isEditMode = false;
  eventId: number | null = null;

  categories: Category[] = [
    { id: 1, name: 'Conférence' },
    { id: 2, name: 'Concert' },
    { id: 3, name: 'Formation' },
    { id: 4, name: 'Festival' },
    { id: 5, name: 'Sport' },
    { id: 6, name: 'Exposition' },
    { id: 7, name: 'Théâtre' }
  ];

  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.eventForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      eventDate: ['', Validators.required],
      location: ['', Validators.required],
      capacity: [0, [Validators.required, Validators.min(1)]],
      availableTickets: [0, [Validators.min(0)]],
      imageUrl: [''],
      categoryIds: [[], Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEditMode = true;
      this.eventId = +id;
      this.loadEvent(this.eventId);
    }
  }

  loadEvent(id: number): void {
    this.loading = true;
    this.eventService.getEventById(id).subscribe({
      next: (event) => {
        this.eventForm.patchValue({
          title: event.title,
          description: event.description,
          eventDate: new Date(event.eventDate),
          location: event.location,
          capacity: event.capacity,
          availableTickets: event.availableTickets,
          imageUrl: event.imageUrl,
          categoryIds: event.categories?.map(c => c.id) || []
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement de l\'événement';
        this.loading = false;
        console.error('Error loading event:', err);
      }
    });
  }

  onSubmit(): void {
    if (this.eventForm.invalid) {
      Object.keys(this.eventForm.controls).forEach(key => {
        this.eventForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    this.error = '';

    const eventData: Event = {
      ...this.eventForm.value,
      categories: this.eventForm.value.categoryIds.map((id: number) => ({
        id,
        name: this.categories.find(c => c.id === id)?.name || ''
      }))
    };

    const request = this.isEditMode && this.eventId
      ? this.eventService.updateEvent(this.eventId, eventData)
      : this.eventService.createEvent(eventData);

    request.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/organizer/events']);
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Erreur lors de la sauvegarde de l\'événement';
        console.error('Error saving event:', err);
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/organizer/events']);
  }
}