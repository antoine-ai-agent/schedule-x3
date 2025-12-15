import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ResourceSchedulerComponent } from '../../components/resource-scheduler/resource-scheduler.component';
import { WorkOrderModalComponent, WorkOrderFormData } from '../../components/work-order-modal/work-order-modal.component';
import { SupabaseService } from '../../services/supabase.service';
import { Resource, SchedulerEvent, ResourceType } from '../../models/resource.model';

export type ViewMode = 'day' | 'week' | 'bi-weekly' | 'month' | 'recap';
export type LayoutMode = 'calendar' | 'list';

export interface StatusFilter {
  id: string;
  name: string;
  description: string;
  color: string;
  enabled: boolean;
}

@Component({
  selector: 'app-calendar-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ResourceSchedulerComponent,
    WorkOrderModalComponent
  ],
  templateUrl: './calendar-page.component.html',
  styleUrl: './calendar-page.component.scss'
})
export class CalendarPageComponent implements OnInit {
  // Current view type: photo or video
  activeTab = signal<ResourceType>('photo');
  
  // Current view mode: day, week, month
  viewMode = signal<ViewMode>('week');
  
  // Resources for each view
  photoResources: Resource[] = [];
  videoResources: Resource[] = [];
  
  // Events for each view
  photoEvents = signal<SchedulerEvent[]>([]);
  videoEvents = signal<SchedulerEvent[]>([]);
  
  // Current date for navigation
  currentDate = signal<Date>(new Date());
  
  // Loading state
  loading = signal<boolean>(false);
  
  // Modal state
  isModalOpen = signal<boolean>(false);
  selectedEvent = signal<SchedulerEvent | null>(null);
  modalFormData = signal<Partial<WorkOrderFormData> | undefined>(undefined);
  
  // Toolbar state
  searchQuery = signal<string>('');
  layoutMode = signal<LayoutMode>('calendar');
  showViewSettings = signal<boolean>(false);
  showStatusFilter = signal<boolean>(false);
  showDatePicker = signal<boolean>(false);
  showLayoutToggle = signal<boolean>(false);
  
  // List view sorting
  listSortField = signal<'date' | 'title' | 'status'>('date');
  listSortDirection = signal<'asc' | 'desc'>('desc'); // desc = newest first
  
  // Date range
  dateRangeStart = signal<Date>(new Date());
  dateRangeEnd = signal<Date>(new Date());
  
  // Status filters
  statusFilters = signal<StatusFilter[]>([
    { id: 'new', name: 'New', description: 'Newly Created Booking', color: '#E040FB', enabled: true },
    { id: 'unconfirmed', name: 'Unconfirmed', description: 'Pending confirmation', color: '#FFB300', enabled: true },
    { id: 'confirmed_without_resource', name: 'Confirmed without resource', description: 'Awaiting Review', color: '#00E676', enabled: true },
    { id: 'confirmed', name: 'Confirmed', description: 'Confirmed (will sync with Beluga)', color: '#00C853', enabled: true },
    { id: 'completed', name: 'Completed', description: 'Booking completed', color: '#2979FF', enabled: true },
    { id: 'cancelled', name: 'Cancelled', description: 'Booking Cancelled', color: '#BDBDBD', enabled: true }
  ]);
  
  // Computed: active filter count
  activeFilterCount = computed(() => {
    return this.statusFilters().filter(f => f.enabled).length;
  });
  
  // Computed: date range label
  dateRangeLabel = computed(() => {
    const start = this.dateRangeStart();
    const end = this.dateRangeEnd();
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
    
    if (this.viewMode() === 'day') {
      return start.toLocaleDateString('en-GB', options);
    }
    
    const startStr = start.toLocaleDateString('en-GB', { day: 'numeric' });
    const endStr = end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    return `${startStr} - ${endStr}`;
  });
  
  // Computed: filtered events
  filteredEvents = computed(() => {
    const events = this.activeTab() === 'photo' ? this.photoEvents() : this.videoEvents();
    const query = this.searchQuery().toLowerCase();
    const enabledStatuses = this.statusFilters().filter(f => f.enabled).map(f => f.id);
    
    return events.filter(event => {
      // Search filter
      const matchesSearch = !query || 
        event.title.toLowerCase().includes(query) ||
        event.workOrderCode?.toLowerCase().includes(query) ||
        event.description?.toLowerCase().includes(query);
      
      // Status filter (map event status to filter id)
      const statusMap: { [key: string]: string } = {
        'draft': 'new',
        'pending': 'unconfirmed',
        'confirmed_no_resource': 'confirmed_without_resource',
        'confirmed': 'confirmed',
        'completed': 'completed',
        'cancelled': 'cancelled'
      };
      const mappedStatus = statusMap[event.status] || event.status;
      const matchesStatus = enabledStatuses.includes(mappedStatus) || enabledStatuses.includes(event.status);
      
      return matchesSearch && matchesStatus;
    });
  });

  constructor(private supabaseService: SupabaseService) {
    this.updateDateRange();
  }

  ngOnInit(): void {
    this.loadData();
  }

  async loadData(): Promise<void> {
    this.loading.set(true);
    try {
      // Load resources from Supabase
      const [photoRes, videoRes] = await Promise.all([
        this.supabaseService.getResources('photo'),
        this.supabaseService.getResources('video')
      ]);
      
      this.photoResources = photoRes;
      this.videoResources = videoRes;
      
      // Load work orders (events) from Supabase
      const [photoEvents, videoEvents] = await Promise.all([
        this.supabaseService.getWorkOrders('photo'),
        this.supabaseService.getWorkOrders('video')
      ]);
      
      this.photoEvents.set(photoEvents);
      this.videoEvents.set(videoEvents);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      this.loading.set(false);
    }
  }

  setActiveTab(tab: ResourceType): void {
    this.activeTab.set(tab);
  }

  async onEventDrop(data: { event: SchedulerEvent; newResourceId: string; newStart: string; newEnd: string }): Promise<void> {
    const tab = this.activeTab();
    const events = tab === 'photo' ? this.photoEvents() : this.videoEvents();
    
    // Update locally first (optimistic update)
    const updatedEvent: SchedulerEvent = {
      ...data.event,
      resourceId: data.newResourceId,
      start: data.newStart,
      end: data.newEnd
    };
    
    const updatedEvents = events.map(e => 
      e.id === data.event.id ? updatedEvent : e
    );
    
    if (tab === 'photo') {
      this.photoEvents.set(updatedEvents);
    } else {
      this.videoEvents.set(updatedEvents);
    }
    
    // Save to Supabase
    if (updatedEvent.workOrderId) {
      const result = await this.supabaseService.updateWorkOrder(updatedEvent);
      if (!result) {
        console.error('Failed to save event to database');
        // Revert on failure
        if (tab === 'photo') {
          this.photoEvents.set(events);
        } else {
          this.videoEvents.set(events);
        }
      } else {
        console.log('Event saved successfully:', result);
      }
    }
  }

  onEventClick(event: SchedulerEvent): void {
    console.log('Event clicked:', event);
    this.selectedEvent.set(event);
    
    // Convert SchedulerEvent to WorkOrderFormData
    const formData: Partial<WorkOrderFormData> = {
      id: event.workOrderId,
      code: event.workOrderCode || '',
      status: event.status,
      title: event.title,
      description: event.description || '',
      startAt: this.convertToDateTimeLocal(event.start),
      endAt: this.convertToDateTimeLocal(event.end),
      mainResourceId: event.resourceId,
      mainResourceType: this.activeTab(),
      staffAssignments: event.assignee ? [{
        staffId: 0,
        staffName: event.assignee,
        roleId: 0,
        roleName: 'Photographer',
        isMain: true,
        startAt: this.convertToDateTimeLocal(event.start),
        endAt: this.convertToDateTimeLocal(event.end)
      }] : [],
      pNumbers: []
    };
    
    this.modalFormData.set(formData);
    this.isModalOpen.set(true);
  }
  
  onNewBooking(): void {
    this.selectedEvent.set(null);
    this.modalFormData.set(undefined);
    this.isModalOpen.set(true);
  }
  
  onEventDuplicate(event: SchedulerEvent): void {
    console.log('Duplicating event:', event);
    
    // Open modal with duplicated data (don't add to list yet - wait for save)
    const formData: Partial<WorkOrderFormData> = {
      code: '', // New code will be generated
      status: 'new',
      title: `${event.title} (Copy)`,
      description: event.description || '',
      startAt: this.convertToDateTimeLocal(event.start),
      endAt: this.convertToDateTimeLocal(event.end),
      mainResourceId: event.resourceId,
      mainResourceType: this.activeTab(),
      clientName: event.client || '',
      staffAssignments: event.assignee ? [{
        staffId: 0,
        staffName: event.assignee,
        roleId: 0,
        roleName: 'Photographer',
        isMain: true,
        startAt: this.convertToDateTimeLocal(event.start),
        endAt: this.convertToDateTimeLocal(event.end)
      }] : [],
      pNumbers: []
    };
    
    this.selectedEvent.set(null);
    this.modalFormData.set(formData);
    this.isModalOpen.set(true);
  }
  
  onModalClose(): void {
    this.isModalOpen.set(false);
    this.selectedEvent.set(null);
    this.modalFormData.set(undefined);
    // Don't reload data on close - keep current state
  }
  
  async onModalSave(formData: WorkOrderFormData): Promise<void> {
    console.log('Saving work order:', formData);
    
    // Get workOrderId from formData (set when editing existing event)
    const workOrderId = formData.id;
    
    // Determine resource ID - use form data or default based on active tab
    const resourceId = formData.mainResourceId || 
      (this.activeTab() === 'photo' ? 'unassigned-photo' : 'unassigned-video');
    
    // Close modal immediately for better UX
    this.isModalOpen.set(false);
    this.selectedEvent.set(null);
    this.modalFormData.set(undefined);
    
    if (workOrderId) {
      // UPDATE existing work order
      console.log('Updating existing work order:', workOrderId);
      const updatedEvent = await this.supabaseService.updateWorkOrderFromForm(workOrderId, {
        title: formData.title,
        description: formData.description,
        status: formData.status,
        startAt: formData.startAt.replace('T', ' '),
        endAt: formData.endAt.replace('T', ' '),
        mainResourceId: resourceId
      });
      
      if (updatedEvent) {
        console.log('Event updated in database:', updatedEvent);
        // Reload data to reflect changes
        await this.loadData();
      } else {
        console.error('Failed to update event in database');
      }
    } else {
      // CREATE new work order
      console.log('Creating new work order');
      const savedEvent = await this.supabaseService.createWorkOrder({
        title: formData.title || 'Untitled Event',
        description: formData.description,
        status: formData.status || 'new',
        startAt: formData.startAt.replace('T', ' '),
        endAt: formData.endAt.replace('T', ' '),
        mainResourceId: resourceId,
        mainResourceType: this.activeTab(),
        clientName: formData.clientName
      });
      
      if (savedEvent) {
        console.log('Event saved to database:', savedEvent);
        // Reload data to get the new event with proper ID
        await this.loadData();
      } else {
        console.error('Failed to save event to database');
      }
    }
  }
  
  private getStatusColor(status: string): string {
    switch (status) {
      case 'new': return '#E040FB';
      case 'unconfirmed': return '#FFB300';
      case 'confirmed_without_resource': return '#00E676';
      case 'confirmed': return '#00C853';
      case 'completed': return '#2979FF';
      case 'cancelled': return '#BDBDBD';
      default: return '#9E9E9E';
    }
  }
  
  async onModalDelete(workOrderId: string): Promise<void> {
    console.log('Deleting work order:', workOrderId);
    
    // Close modal immediately
    this.isModalOpen.set(false);
    this.selectedEvent.set(null);
    this.modalFormData.set(undefined);
    
    // Delete from Supabase
    const success = await this.supabaseService.deleteWorkOrder(workOrderId);
    
    if (success) {
      console.log('Work order deleted successfully');
      // Reload data to reflect deletion
      await this.loadData();
    } else {
      console.error('Failed to delete work order');
    }
  }
  
  private convertToDateTimeLocal(dateStr: string): string {
    // Convert "2024-12-15 09:00" to "2024-12-15T09:00"
    return dateStr.replace(' ', 'T');
  }

  async onSave(): Promise<void> {
    console.log('All changes are auto-saved on drag & drop');
    // Could add additional save logic here if needed
  }

  onDateChange(date: Date): void {
    this.currentDate.set(date);
  }

  // Change view mode (day/week/month)
  setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
  }

  // Go to day view for a specific date (when clicking on day header)
  goToDayView(date: Date): void {
    this.currentDate.set(date);
    this.viewMode.set('day');
  }

  getCurrentResources(): Resource[] {
    return this.activeTab() === 'photo' ? this.photoResources : this.videoResources;
  }

  getCurrentEvents(): SchedulerEvent[] {
    return this.filteredEvents();
  }
  
  // Toolbar methods
  onSearchChange(query: string): void {
    this.searchQuery.set(query);
  }
  
  toggleViewSettings(): void {
    this.showViewSettings.update(v => !v);
    this.showStatusFilter.set(false);
    this.showDatePicker.set(false);
  }
  
  toggleStatusFilter(): void {
    this.showStatusFilter.update(v => !v);
    this.showViewSettings.set(false);
  }
  
  toggleDatePicker(): void {
    this.showDatePicker.update(v => !v);
    this.showViewSettings.set(false);
    this.showStatusFilter.set(false);
  }
  
  closeAllDropdowns(): void {
    this.showViewSettings.set(false);
    this.showStatusFilter.set(false);
    this.showDatePicker.set(false);
  }
  
  setLayoutMode(mode: LayoutMode): void {
    this.layoutMode.set(mode);
    this.closeAllDropdowns();
  }
  
  toggleStatusFilterItem(statusId: string): void {
    this.statusFilters.update(filters => 
      filters.map(f => f.id === statusId ? { ...f, enabled: !f.enabled } : f)
    );
  }
  
  applyStatusFilters(): void {
    this.showStatusFilter.set(false);
  }
  
  // Date range methods
  updateDateRange(): void {
    const current = this.currentDate();
    const mode = this.viewMode();
    
    if (mode === 'day') {
      this.dateRangeStart.set(new Date(current));
      this.dateRangeEnd.set(new Date(current));
    } else if (mode === 'week') {
      const start = new Date(current);
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1);
      start.setDate(diff);
      
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      
      this.dateRangeStart.set(start);
      this.dateRangeEnd.set(end);
    } else if (mode === 'bi-weekly') {
      const start = new Date(current);
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1);
      start.setDate(diff);

      const end = new Date(start);
      end.setDate(start.getDate() + 13);

      this.dateRangeStart.set(start);
      this.dateRangeEnd.set(end);
    } else if (mode === 'month' || mode === 'recap') {
      const start = new Date(current.getFullYear(), current.getMonth(), 1);
      const end = new Date(current.getFullYear(), current.getMonth() + 1, 0);
      
      this.dateRangeStart.set(start);
      this.dateRangeEnd.set(end);
    }
  }
  
  onDateRangeChange(startDate: string, endDate: string): void {
    if (startDate) {
      this.dateRangeStart.set(new Date(startDate));
      this.currentDate.set(new Date(startDate));
    }
    if (endDate) {
      this.dateRangeEnd.set(new Date(endDate));
    }
    this.showDatePicker.set(false);
  }
  
  formatDateForInput(date: Date): string {
    return date.toISOString().split('T')[0];
  }
  
  // List view helpers
  formatListDate(dateStr: string): string {
    const [datePart] = dateStr.split(' ');
    const [year, month, day] = datePart.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  
  formatListTime(start: string, end: string): string {
    const startTime = start.split(' ')[1] || '00:00';
    const endTime = end.split(' ')[1] || '00:00';
    return `${startTime} - ${endTime}`;
  }
  
  getResourceNameById(resourceId: string): string {
    const resources = this.getCurrentResources();
    const resource = resources.find(r => r.id === resourceId);
    return resource?.name || 'Unassigned';
  }
  
  // Sorting for list view
  getSortedEvents(): SchedulerEvent[] {
    const events = [...this.getCurrentEvents()];
    const field = this.listSortField();
    const direction = this.listSortDirection();
    
    events.sort((a, b) => {
      let comparison = 0;
      
      if (field === 'date') {
        comparison = a.start.localeCompare(b.start);
      } else if (field === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (field === 'status') {
        comparison = a.status.localeCompare(b.status);
      }
      
      return direction === 'asc' ? comparison : -comparison;
    });
    
    return events;
  }
  
  toggleSortDirection(): void {
    this.listSortDirection.update(dir => dir === 'asc' ? 'desc' : 'asc');
  }
  
  setSortField(field: 'date' | 'title' | 'status'): void {
    if (this.listSortField() === field) {
      this.toggleSortDirection();
    } else {
      this.listSortField.set(field);
      this.listSortDirection.set('desc');
    }
  }
  
  getSortLabel(): string {
    const field = this.listSortField();
    const dir = this.listSortDirection();
    const fieldLabel = field === 'date' ? 'Date' : field === 'title' ? 'Title' : 'Status';
    return `${fieldLabel} ${dir === 'desc' ? '↓' : '↑'}`;
  }
}
