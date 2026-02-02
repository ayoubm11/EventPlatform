import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Event, Category } from '../../../core/models/event';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-event-search',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './event-search.component.html',
  styleUrls: ['./event-search.component.css']
})
export class EventSearchComponent implements OnInit {
  @Input() allEvents: Event[] = [];
  @Output() searchResults = new EventEmitter<Event[]>();

  searchForm: FormGroup;
  categories: Category[] = [];

  constructor(private fb: FormBuilder) {
    this.searchForm = this.fb.group({
      keyword: [''],
      categoryId: [''],
      location: [''],
      startDate: [''],
      endDate: ['']
    });
  }

  ngOnInit(): void {
    this.extractCategories();
    
    this.searchForm.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.onSearch();
      });
  }

  extractCategories(): void {
    const categoryMap = new Map<number, Category>();
    
    this.allEvents.forEach(event => {
      event.categories?.forEach(category => {
        if (category.id && !categoryMap.has(category.id)) {
          categoryMap.set(category.id, category);
        }
      });
    });

    this.categories = Array.from(categoryMap.values());
  }

  onSearch(): void {
    const filters = this.searchForm.value;
    let results = [...this.allEvents];

    // Filter by keyword
    if (filters.keyword) {
      const keyword = filters.keyword.toLowerCase();
      results = results.filter(event =>
        event.title.toLowerCase().includes(keyword) ||
        event.description?.toLowerCase().includes(keyword) ||
        event.location.toLowerCase().includes(keyword)
      );
    }

    // Filter by category
    if (filters.categoryId) {
      results = results.filter(event =>
        event.categories?.some(cat => cat.id === filters.categoryId)
      );
    }

    // Filter by location
    if (filters.location) {
      const location = filters.location.toLowerCase();
      results = results.filter(event =>
        event.location.toLowerCase().includes(location)
      );
    }

    // Filter by date range
    if (filters.startDate) {
      results = results.filter(event =>
        new Date(event.eventDate) >= new Date(filters.startDate)
      );
    }

    if (filters.endDate) {
      results = results.filter(event =>
        new Date(event.eventDate) <= new Date(filters.endDate)
      );
    }

    this.searchResults.emit(results);
  }

  resetSearch(): void {
    this.searchForm.reset();
    this.searchResults.emit(this.allEvents);
  }
}