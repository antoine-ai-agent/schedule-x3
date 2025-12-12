import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResourceSchedulerComponent } from '../../components/resource-scheduler/resource-scheduler.component';
import { WorkOrderModalComponent, WorkOrderFormData } from '../../components/work-order-modal/work-order-modal.component';
import { SupabaseService } from '../../services/supabase.service';
import { Resource, SchedulerEvent, ResourceType } from '../../models/resource.model';

export type ViewMode = 'day' | 'week' | 'month';

@Component({
  selector: 'app-calendar-page',
  standalone: true,
  imports: [
    CommonModule,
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

  constructor(private supabaseService: SupabaseService) {}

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
  
  onModalClose(): void {
    this.isModalOpen.set(false);
    this.selectedEvent.set(null);
    this.modalFormData.set(undefined);
  }
  
  async onModalSave(formData: WorkOrderFormData): Promise<void> {
    console.log('Saving work order:', formData);
    // TODO: Implement save to Supabase
    this.isModalOpen.set(false);
    await this.loadData(); // Refresh data
  }
  
  async onModalDelete(workOrderId: number): Promise<void> {
    console.log('Deleting work order:', workOrderId);
    // TODO: Implement delete from Supabase
    this.isModalOpen.set(false);
    await this.loadData(); // Refresh data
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
    return this.activeTab() === 'photo' ? this.photoEvents() : this.videoEvents();
  }
}
