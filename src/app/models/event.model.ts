export type EventStatus = 'draft' | 'pending' | 'confirmed' | 'cancelled';

export interface CalendarEvent {
  id: string;
  title: string;
  start: string; // ISO date string format: YYYY-MM-DD HH:mm
  end: string;   // ISO date string format: YYYY-MM-DD HH:mm
  status: EventStatus;
  description?: string;
  location?: string;
}

export type ViewMode = 'day' | 'week' | 'bi-weekly' | 'month' | 'recap';
export type SortOrder = 'newest' | 'oldest';
export type LayoutMode = 'calendar' | 'list';
export type GroupByField = 'none' | 'status' | 'resource' | 'date' | 'assignee';

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface CalendarFilters {
  searchTerm: string;
  selectedView: ViewMode;
  dateRange: DateRange;
  selectedStatuses: EventStatus[];
  sortOrder: SortOrder;
  layoutMode: LayoutMode;
  showCancelled: boolean;
}
