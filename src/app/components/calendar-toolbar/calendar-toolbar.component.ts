import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  CalendarFilters, 
  DateRange, 
  EventStatus, 
  LayoutMode, 
  SortOrder, 
  ViewMode 
} from '../../models/event.model';

@Component({
  selector: 'app-calendar-toolbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calendar-toolbar.component.html',
  styleUrl: './calendar-toolbar.component.scss'
})
export class CalendarToolbarComponent {
  @Input() filters!: CalendarFilters;
  @Output() filtersChange = new EventEmitter<Partial<CalendarFilters>>();
  @Output() clearFilters = new EventEmitter<void>();

  showOverflowMenu = false;
  
  readonly viewOptions: { value: ViewMode; label: string }[] = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Weekly' },
    { value: 'bi-weekly', label: 'Bi-weekly' },
    { value: 'month', label: 'Month' },
    { value: 'recap', label: 'Recap' }
  ];

  readonly statusOptions: EventStatus[] = ['draft', 'pending', 'confirmed', 'cancelled'];

  readonly sortOptions: { value: SortOrder; label: string }[] = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' }
  ];

  onSearchChange(value: string): void {
    this.filtersChange.emit({ searchTerm: value });
  }

  onViewChange(value: ViewMode): void {
    this.filtersChange.emit({ selectedView: value });
  }

  onDateRangeChange(type: 'start' | 'end', value: string): void {
    const newRange: DateRange = { ...this.filters.dateRange };
    newRange[type] = value ? new Date(value) : null;
    this.filtersChange.emit({ dateRange: newRange });
  }

  onStatusToggle(status: EventStatus): void {
    const current = [...this.filters.selectedStatuses];
    const index = current.indexOf(status);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(status);
    }
    this.filtersChange.emit({ selectedStatuses: current });
  }

  onSortChange(value: SortOrder): void {
    this.filtersChange.emit({ sortOrder: value });
  }

  onLayoutChange(value: LayoutMode): void {
    this.filtersChange.emit({ layoutMode: value });
  }

  onShowCancelledToggle(checked: boolean): void {
    this.filtersChange.emit({ showCancelled: checked });
  }

  toggleOverflowMenu(): void {
    this.showOverflowMenu = !this.showOverflowMenu;
  }

  closeOverflowMenu(): void {
    this.showOverflowMenu = false;
  }

  isStatusSelected(status: EventStatus): boolean {
    return this.filters.selectedStatuses.includes(status);
  }

  formatDateForInput(date: Date | null): string {
    if (!date) return '';
    return date.toISOString().split('T')[0];
  }

  getActiveFiltersCount(): number {
    let count = 0;
    if (this.filters.dateRange.start || this.filters.dateRange.end) count++;
    if (this.filters.selectedStatuses.length > 0 && 
        this.filters.selectedStatuses.length < this.statusOptions.length) count++;
    return count;
  }

  onClearFilters(): void {
    this.clearFilters.emit();
    this.closeOverflowMenu();
  }
}
