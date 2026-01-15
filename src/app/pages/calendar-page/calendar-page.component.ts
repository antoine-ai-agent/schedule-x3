import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ResourceSchedulerComponent } from '../../components/resource-scheduler/resource-scheduler.component';
import { WorkOrderSectionComponent, WorkOrderFormData } from '../../components/work-order-section/work-order-section.component';
import { SupabaseService } from '../../services/supabase.service';
import { NotificationService } from '../../services/notification.service';
import { Resource, SchedulerEvent, ResourceType } from '../../models/resource.model';
import { GroupByField } from '../../models/event.model';
import jsPDF from 'jspdf';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';

export type ViewMode = 'day' | 'week' | 'bi-weekly' | 'month' | 'recap';
export type LayoutMode = 'calendar' | 'list';

export interface StatusFilter {
  id: string;
  name: string;
  description: string;
  color: string;
  enabled: boolean;
}

export interface RoomVisibilityFilter {
  id: string;
  name: string;
  visible: boolean;
  role?: string; // Optional role for person filters in video mode
}

@Component({
  selector: 'app-calendar-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ResourceSchedulerComponent,
    WorkOrderSectionComponent
  ],
  templateUrl: './calendar-page.component.html',
  styleUrl: './calendar-page.component.scss'
})
export class CalendarPageComponent implements OnInit {
  // Current view type: photo or video
  activeTab = signal<ResourceType>('photo');
  
  // Current view mode: day, week, month
  viewMode = signal<ViewMode>('week');
  
  // Notification state
  notification = signal<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Resources for each view
  photoResources: Resource[] = [];
  videoResources: Resource[] = [];
  
  // Staff and roles data
  staffList: any[] = [];
  rolesList: any[] = [];
  
  // Client data
  clientsList: any[] = [];
  
  // Location and services data
  locationsList: any[] = [];
  servicesList: any[] = [];
  roomsList: any[] = [];
  commissionersList: any[] = [];
  
  // Events for each view
  photoEvents = signal<SchedulerEvent[]>([]);
  videoEvents = signal<SchedulerEvent[]>([]);
  
  // Current date for navigation
  currentDate = signal<Date>(new Date());
  
  // Loading state
  loading = signal<boolean>(false);
  
  // Work order section state
  showWorkOrderSection = signal<boolean>(false);
  selectedEvent = signal<SchedulerEvent | null>(null);
  modalFormData = signal<Partial<WorkOrderFormData> | undefined>(undefined);
  
  // Toolbar state
  searchQuery = signal<string>('');
  layoutMode = signal<LayoutMode>('calendar');
  showViewSettings = signal<boolean>(false);
  showStatusFilter = signal<boolean>(false);
  showDatePicker = signal<boolean>(false);
  showLayoutToggle = signal<boolean>(false);
  showGroupBy = signal<boolean>(false);
  groupByField = signal<GroupByField>('none');
  private groupByFirstTime = signal<boolean>(true);
  private lastGroupByState = signal<GroupByField>('none');
  showRoomVisibility = signal<boolean>(false);
  roomVisibilityFilters = signal<RoomVisibilityFilter[]>([]);
  
  // Separate room visibility state for each tab
  private photoRoomVisibility = signal<RoomVisibilityFilter[]>([]);
  private videoRoomVisibility = signal<RoomVisibilityFilter[]>([]);
  
  // Person filter
  showPersonFilter = signal<boolean>(false);
  personFilters = signal<RoomVisibilityFilter[]>([]);
  
  // Commissioner filter
  showCommissionerFilter = signal<boolean>(false);
  commissionerFilters = signal<RoomVisibilityFilter[]>([]);
  
  // Show cancelled events toggle
  showCancelled = signal<boolean>(false);
  
  // Custom resource order (stores resource IDs in desired order)
  private photoResourceOrder = signal<string[]>([]);
  private videoResourceOrder = signal<string[]>([]);
  reorderMode = signal<boolean>(false);
  
  // Minimal view mode (compact cards without resource, commissioner, time)
  minimalView = signal<boolean>(false);
  
  // List view sorting
  listSortField = signal<'date' | 'title' | 'status'>('date');
  listSortDirection = signal<'asc' | 'desc'>('desc'); // desc = newest first
  
  // Global sorting (for both calendar and list view)
  sortField = signal<'date' | 'title' | 'status' | 'resource' | 'assignee'>('date');
  sortDirection = signal<'asc' | 'desc'>('desc');
  showSort = signal<boolean>(false);
  
  // Date range
  dateRangeStart = signal<Date>(new Date());
  dateRangeEnd = signal<Date>(new Date());
  
  // Status filters (disabled by default = show all, enabled = filter active)
  statusFilters = signal<StatusFilter[]>([
    { id: 'new', name: 'NEW', description: 'Newly Created Booking', color: '#CE93D8', enabled: false },
    { id: 'unconfirmed', name: 'UNCONFIRMED', description: 'Pending confirmation', color: '#FFB300', enabled: false },
    { id: 'pending_approval', name: 'PENDING APPROVAL', description: 'Pending approval from planning team', color: '#FFEB3B', enabled: false },
    { id: 'first_hold', name: 'FIRST HOLD', description: 'First level hold', color: '#BCAAA4', enabled: false },
    { id: 'second_hold', name: 'SECOND HOLD', description: 'Second level hold', color: '#8D6E63', enabled: false },
    { id: 'third_hold', name: 'THIRD HOLD', description: 'Third level hold', color: '#6D4C41', enabled: false },
    { id: 'fourth_hold', name: 'FOURTH HOLD', description: 'Fourth level hold', color: '#4E342E', enabled: false },
    { id: 'confirmed', name: 'CONFIRMED', description: 'Confirmed (will sync with Beluga)', color: '#00C853', enabled: false },
    { id: 'reconciled', name: 'RECONCILED', description: 'Booking reconciled', color: '#4FC3F7', enabled: false },
    { id: 'completed', name: 'COMPLETED', description: 'Booking completed', color: '#2979FF', enabled: false },
    { id: 'cancelled', name: 'CANCELLED', description: 'Booking Cancelled', color: '#757575', enabled: false }
  ]);
  
  // Computed: active filter count
  activeFilterCount = computed(() => {
    return this.statusFilters().filter(f => f.enabled).length;
  });
  
  // Computed: visible rooms count
  visibleRoomsCount = computed(() => {
    return this.roomVisibilityFilters().filter(r => r.visible).length;
  });
  
  // Computed: total rooms count
  totalRoomsCount = computed(() => {
    return this.roomVisibilityFilters().length;
  });
  
  // Computed: active person filter count (number of checked persons)
  activePersonFilterCount = computed(() => {
    return this.personFilters().filter(p => p.visible).length;
  });
  
  // Computed: total person count
  totalPersonCount = computed(() => {
    return this.personFilters().length;
  });
  
  // Computed: visible resources based on room visibility filters
  visibleResources = computed(() => {
    const allResources = this.activeTab() === 'photo' ? this.photoResources : this.videoResources;
    const visibilityFilters = this.roomVisibilityFilters();
    
    // If no filters set yet, return all resources
    if (visibilityFilters.length === 0) {
      return allResources;
    }
    
    // Filter resources based on visibility
    return allResources.filter(resource => {
      const filter = visibilityFilters.find(f => f.id === resource.id);
      return filter ? filter.visible : true;
    });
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
    const visibilityFilters = this.roomVisibilityFilters();
    const enabledPersons = this.personFilters().filter(f => f.visible).map(f => f.id);
    const enabledCommissioners = this.commissionerFilters().filter(f => f.visible).map(f => f.id);
    
    return events.filter(event => {
      // Search filter
      const matchesSearch = !query || 
        event.title.toLowerCase().includes(query) ||
        event.workOrderCode?.toLowerCase().includes(query) ||
        event.description?.toLowerCase().includes(query);
      
      // Cancelled events filter (hide cancelled unless showCancelled is true)
      const matchesCancelledFilter = this.showCancelled() || event.status !== 'cancelled';
      
      // Room visibility filter
      let matchesRoomVisibility = true;
      if (visibilityFilters.length > 0) {
        const roomFilter = visibilityFilters.find(f => f.id === event.resourceId);
        matchesRoomVisibility = roomFilter ? roomFilter.visible : true;
      }
      
      // Person filter (similar to status filter - unchecked = show all, checked = filter)
      let matchesPerson = true;
      if (enabledPersons.length > 0) {
        // Check if any staff assignment matches the selected persons
        matchesPerson = event.staffAssignments?.some(sa => 
          enabledPersons.includes(sa.staffId)
        ) || false;
      }
      
      // Commissioner filter (unchecked = show all, checked = filter)
      let matchesCommissioner = true;
      if (enabledCommissioners.length > 0) {
        matchesCommissioner = event.commissionerId ? enabledCommissioners.includes(event.commissionerId) : false;
      }
      
      // If no status filter is active, show all events (opt-in behavior)
      if (enabledStatuses.length === 0) {
        return matchesSearch && matchesCancelledFilter && matchesRoomVisibility && matchesPerson && matchesCommissioner;
      }
      
      // Status filter (direct mapping since we now use the same status IDs)
      const matchesStatus = enabledStatuses.includes(event.status);
      
      return matchesSearch && matchesCancelledFilter && matchesStatus && matchesRoomVisibility && matchesPerson && matchesCommissioner;
    });
  });

  private notificationService = inject(NotificationService);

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
      
      // Load staff and roles
      const [staff, roles, locations, services, rooms, commissioners] = await Promise.all([
        this.supabaseService.getStaff(),
        this.supabaseService.getRoles(),
        this.supabaseService.getLocations(),
        this.supabaseService.getServices(),
        this.supabaseService.getRooms(),
        this.supabaseService.getCommissioners()
      ]);
      
      this.staffList = staff;
      this.rolesList = roles;
      this.locationsList = locations;
      this.servicesList = services;
      this.roomsList = rooms;
      this.commissionersList = commissioners;
      
      // Initialize room visibility filters
      this.initializeRoomVisibilityFilters();
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      this.loading.set(false);
    }
  }

  setActiveTab(tab: ResourceType): void {
    this.activeTab.set(tab);
    // Reinitialize room visibility filters for the new tab
    this.initializeRoomVisibilityFilters();
    // Reinitialize person filters for the new tab
    this.personFilters.set([]);
  }

  async onEventDrop(data: { event: SchedulerEvent; newResourceId: string; newStart: string; newEnd: string }): Promise<void> {
    const tab = this.activeTab();
    const events = tab === 'photo' ? this.photoEvents() : this.videoEvents();
    
    // For photo events, update staff assignment when dropping on a new photographer
    let updatedStaffAssignments = data.event.staffAssignments;
    if (tab === 'photo' && data.newResourceId !== data.event.resourceId) {
      // Find the new photographer
      const newPhotographer = this.staffList.find(s => s.id === data.newResourceId);
      if (newPhotographer) {
        // Replace the photographer assignment
        updatedStaffAssignments = [{
          staffId: newPhotographer.id,
          staffName: newPhotographer.name,
          roleName: 'Photographer',
          isMain: true,
          startAt: data.newStart,
          endAt: data.newEnd,
          isTimeSubmitted: false
        }];
      }
    }
    
    // Update locally first (optimistic update)
    const updatedEvent: SchedulerEvent = {
      ...data.event,
      resourceId: data.newResourceId,
      start: data.newStart,
      end: data.newEnd,
      staffAssignments: updatedStaffAssignments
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
    console.log('Event clicked - genre:', event.genre);
    console.log('Event clicked - client:', event.client);
    console.log('🔍 ON EVENT CLICK - Event P-numbers from list:', JSON.stringify(event.pNumbers, null, 2));
    
    // Safety check: ensure event has required properties
    if (!event) {
      console.error('❌ ON EVENT CLICK: No event provided');
      return;
    }
    
    this.selectedEvent.set(event);
    
    // Convert SchedulerEvent to WorkOrderFormData
    const formData: Partial<WorkOrderFormData> = {
      id: event.workOrderId,
      code: event.workOrderCode || '',
      status: event.status,
      genre: event.genre || '',
      title: event.title,
      description: event.description || '',
      comment: event.comment || '',
      internalNotes: event.internalNotes || '',
      startAt: this.convertToDateTimeLocal(event.start),
      endAt: this.convertToDateTimeLocal(event.end),
      mainResourceId: event.resourceId,
      mainResourceType: this.activeTab(),
      clientName: event.client || '',
      staffAssignments: event.staffAssignments?.map(sa => ({
        staffId: sa.staffId,
        staffName: sa.staffName,
        roleId: sa.roleName ? sa.roleName.toLowerCase().replace(/\s+/g, '-') : '',
        roleName: sa.roleName || '',
        isMain: sa.isMain,
        startAt: sa.startAt || this.convertToDateTimeLocal(event.start),
        endAt: sa.endAt || this.convertToDateTimeLocal(event.end),
        isTimeSubmitted: sa.isTimeSubmitted
      })) || (event.assignee ? [{
        staffId: '',
        staffName: event.assignee,
        roleId: '',
        roleName: 'Photographer',
        isMain: true,
        startAt: this.convertToDateTimeLocal(event.start),
        endAt: this.convertToDateTimeLocal(event.end)
      }] : []),
      roomName: event.roomName || '',
      roomId: event.roomId || '',
      locationName: event.locationName || '',
      locationId: event.locationId || '',
      commissionerName: event.commissionerName || '',
      commissionerId: event.commissionerId || '',
      pNumbers: event.pNumbers?.map(pn => ({
        id: pn.id || 'pn-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        code: pn.code,
        title: pn.title,
        isLinked: pn.isLinked || false,
        titles: pn.titles,
        descriptions: pn.descriptions,
        belugaNumber: pn.belugaNumber,
        updateNumber: pn.updateNumber,
        publishedInPortal: pn.publishedInPortal,
        publishedInUpcoming: pn.publishedInUpcoming,
        assignedResources: pn.assignedResources,
        placeholderLabel: pn.placeholderLabel,
        cooperators: pn.cooperators,
        notes: pn.notes
      })) || []
    };
    
    console.log('🔍 ON EVENT CLICK - Form data P-numbers after mapping:', JSON.stringify(formData.pNumbers, null, 2));
    
    this.modalFormData.set(formData);
    this.showWorkOrderSection.set(true);
  }

  onNewBooking(): void {
    this.selectedEvent.set(null);
    this.modalFormData.set(undefined);
    this.showWorkOrderSection.set(true);
  }
  
  onEventDuplicate(event: SchedulerEvent): void {
    console.log('Duplicating event:', event);
    
    // Open modal with duplicated data (don't add to list yet - wait for save)
    const formData: Partial<WorkOrderFormData> = {
      code: '', // New code will be generated
      status: 'new',
      genre: event.genre || '',
      title: `${event.title} (Copy)`,
      description: event.description || '',
      comment: event.comment || '',
      internalNotes: event.internalNotes || '',
      startAt: this.convertToDateTimeLocal(event.start),
      endAt: this.convertToDateTimeLocal(event.end),
      mainResourceId: event.resourceId,
      mainResourceType: this.activeTab(),
      clientName: event.client || '',
      staffAssignments: event.staffAssignments?.map(sa => ({
        staffId: sa.staffId,
        staffName: sa.staffName,
        roleId: sa.roleName.toLowerCase().replace(/\s+/g, '-'),
        roleName: sa.roleName,
        isMain: sa.isMain,
        startAt: this.convertToDateTimeLocal(event.start),
        endAt: this.convertToDateTimeLocal(event.end)
      })) || (event.assignee ? [{
        staffId: '',
        staffName: event.assignee,
        roleId: '',
        roleName: 'Photographer',
        isMain: true,
        startAt: this.convertToDateTimeLocal(event.start),
        endAt: this.convertToDateTimeLocal(event.end)
      }] : []),
      roomName: event.roomName || '',
      roomId: event.roomId || '',
      locationName: event.locationName || '',
      locationId: event.locationId || '',
      commissionerName: event.commissionerName || '',
      commissionerId: event.commissionerId || '',
      pNumbers: event.pNumbers?.map(pn => ({
        id: pn.id || 'pn-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        code: pn.code,
        title: pn.title,
        isLinked: pn.isLinked || false,
        titles: pn.titles,
        descriptions: pn.descriptions,
        belugaNumber: pn.belugaNumber,
        updateNumber: pn.updateNumber,
        publishedInPortal: pn.publishedInPortal,
        publishedInUpcoming: pn.publishedInUpcoming,
        assignedResources: pn.assignedResources,
        placeholderLabel: pn.placeholderLabel,
        cooperators: pn.cooperators,
        notes: pn.notes
      })) || [],
      attachments: event.attachments?.map(att => ({
        id: att.id,
        fileName: att.fileName,
        url: att.url,
        fileSize: 0, // Default value since not stored in SchedulerEvent
        fileType: 'application/octet-stream' // Default value
      })) || []
    };
    
    this.selectedEvent.set(null);
    this.modalFormData.set(formData);
    this.showWorkOrderSection.set(true);
  }
  
  hideWorkOrderSection(): void {
    this.showWorkOrderSection.set(false);
    this.selectedEvent.set(null);
    this.modalFormData.set(undefined);
    // Don't reload data on close - keep current state
  }

  onModalClose(): void {
    this.hideWorkOrderSection();
  }
  
  async onWorkOrderSave(formData: WorkOrderFormData): Promise<void> {
    console.log('Calendar onWorkOrderSave - formData:', formData);
    console.log('Calendar onWorkOrderSave - formData.genre:', formData.genre);
    console.log('Calendar onWorkOrderSave - formData.clientName:', formData.clientName);
    const workOrderId = formData.id;
    const resourceId = formData.mainResourceId;
    
    // Close section immediately for better UX
    this.showWorkOrderSection.set(false);
    this.selectedEvent.set(null);
    this.modalFormData.set(undefined);
    
    if (workOrderId) {
      // UPDATE existing work order
      console.log('Updating existing work order:', workOrderId);
      const updatedEvent = await this.supabaseService.updateWorkOrderFromForm(workOrderId, {
        title: formData.title,
        description: formData.description,
        status: formData.status,
        genre: formData.genre,
        startAt: formData.startAt.replace('T', ' '),
        endAt: formData.endAt.replace('T', ' '),
        mainResourceId: resourceId,
        clientName: formData.clientName,
        comment: formData.comment,
        internalNotes: formData.internalNotes,
        attachments: formData.attachments,
        roomName: formData.roomName,
        roomId: formData.roomId,
        locationName: formData.locationName,
        locationId: formData.locationId,
        commissionerName: formData.commissionerName,
        commissionerId: formData.commissionerId,
        staffAssignments: formData.staffAssignments,
        pNumbers: formData.pNumbers
      });
      
      if (updatedEvent) {
        console.log('🔍 EVENT UPDATED IN DATABASE - Full event data:', JSON.stringify(updatedEvent, null, 2));
        console.log('🔍 EVENT UPDATED IN DATABASE - P-numbers specifically:', JSON.stringify(updatedEvent.pNumbers, null, 2));
        
        // Update only the specific event instead of reloading all data
        this.updateEventInList(updatedEvent);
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
        clientName: formData.clientName,
        genre: formData.genre,
        comment: formData.comment,
        internalNotes: formData.internalNotes,
        attachments: formData.attachments,
        roomName: formData.roomName,
        roomId: formData.roomId,
        locationName: formData.locationName,
        locationId: formData.locationId,
        commissionerName: formData.commissionerName,
        commissionerId: formData.commissionerId,
        staffAssignments: formData.staffAssignments,
        pNumbers: formData.pNumbers
      });
      
      if (savedEvent) {
        console.log('Event saved to database:', savedEvent);
        // Add only the new event instead of reloading all data
        this.addEventToList(savedEvent);
        // Show success notification
        this.showNotification('New booking created successfully!', 'success', 'Booking Created');
      } else {
        console.error('Failed to save event to database');
        this.showNotification('Failed to create booking. Please try again.', 'error', 'Booking Error');
      }
    }
  }

  private updateEventInList(updatedEvent: SchedulerEvent): void {
    const events = this.activeTab() === 'photo' ? this.photoEvents() : this.videoEvents();
    const index = events.findIndex(e => e.id === updatedEvent.id);
    
    console.log('🔍 UPDATE EVENT IN LIST - Updated event P-numbers:', JSON.stringify(updatedEvent.pNumbers, null, 2));
    
    if (index !== -1) {
      const updatedEvents = [...events];
      updatedEvents[index] = updatedEvent;
      
      if (this.activeTab() === 'photo') {
        this.photoEvents.set(updatedEvents);
      } else {
        this.videoEvents.set(updatedEvents);
      }
      
      // Also update modalFormData if this is the currently selected event
      const currentModalData = this.modalFormData();
      if (currentModalData && currentModalData.id === updatedEvent.id) {
        console.log('🔍 UPDATE EVENT IN LIST - Updating modalFormData for current event');
        
        // Convert SchedulerEvent to Partial<WorkOrderFormData> with proper type mapping
        const convertedFormData: Partial<WorkOrderFormData> = {
          id: updatedEvent.id,
          title: updatedEvent.title,
          startAt: updatedEvent.start.replace(' ', 'T'),
          endAt: updatedEvent.end.replace(' ', 'T'),
          mainResourceId: updatedEvent.resourceId,
          status: updatedEvent.status,
          clientName: updatedEvent.client,
          genre: updatedEvent.genre,
          comment: updatedEvent.comment,
          internalNotes: updatedEvent.internalNotes,
          roomName: updatedEvent.roomName,
          roomId: updatedEvent.roomId,
          locationName: updatedEvent.locationName,
          locationId: updatedEvent.locationId,
          commissionerName: updatedEvent.commissionerName,
          commissionerId: updatedEvent.commissionerId,
          staffAssignments: updatedEvent.staffAssignments?.map(sa => ({
            id: sa.staffId, // Use staffId as id
            staffId: sa.staffId,
            staffName: sa.staffName,
            roleId: sa.staffId, // Use staffId as roleId fallback
            roleName: sa.roleName,
            isMain: sa.isMain,
            startAt: sa.startAt,
            endAt: sa.endAt,
            isTimeSubmitted: sa.isTimeSubmitted
          })),
          pNumbers: updatedEvent.pNumbers
        };
        
        // Create a new object reference to trigger change detection
        this.modalFormData.set(convertedFormData);
        console.log('🔍 UPDATE EVENT IN LIST - ModalFormData updated:', JSON.stringify(this.modalFormData()?.pNumbers, null, 2));
      }
    }
  }

  private addEventToList(newEvent: SchedulerEvent): void {
    const events = this.activeTab() === 'photo' ? this.photoEvents() : this.videoEvents();
    const updatedEvents = [...events, newEvent];
    
    if (this.activeTab() === 'photo') {
      this.photoEvents.set(updatedEvents);
    } else {
      this.videoEvents.set(updatedEvents);
    }
  }
  
  async onWorkOrderDelete(workOrderId: string): Promise<void> {
    console.log('Deleting work order:', workOrderId);
    
    // Close section immediately
    this.showWorkOrderSection.set(false);
    this.selectedEvent.set(null);
    this.modalFormData.set(undefined);
    
    // Delete from Supabase
    const success = await this.supabaseService.deleteWorkOrder(workOrderId);
    
    if (success) {
      console.log('Work order deleted successfully');
      // Show success notification
      this.showNotification('Booking deleted successfully!', 'success', 'Booking Deleted');
      // Reload data to reflect deletion
      await this.loadData();
    } else {
      console.error('Failed to delete work order');
      this.showNotification('Failed to delete booking. Please try again.', 'error', 'Delete Error');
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
    const resources = this.visibleResources();
    
    // If reorder mode is active or custom order exists, apply custom ordering
    const customOrder = this.activeTab() === 'photo' 
      ? this.photoResourceOrder() 
      : this.videoResourceOrder();
    
    if (customOrder.length > 0) {
      // Sort resources according to custom order
      const ordered = customOrder
        .map(id => resources.find(r => r.id === id))
        .filter((r): r is Resource => r !== undefined);
      
      // Add any new resources that aren't in the custom order yet
      const unordered = resources.filter(r => !customOrder.includes(r.id));
      return [...ordered, ...unordered];
    }
    
    return resources;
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
    console.log('closeAllDropdowns called');
    this.showViewSettings.set(false);
    this.showStatusFilter.set(false);
    this.showDatePicker.set(false);
    this.showGroupBy.set(false);
    this.showSort.set(false);
    this.showRoomVisibility.set(false);
    this.showPersonFilter.set(false);
    this.showCommissionerFilter.set(false);
  }
  
  setLayoutMode(mode: LayoutMode): void {
    this.layoutMode.set(mode);
    // Don't reset group by when switching layout modes - preserve user's choice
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
    this.customDateRangeSet.set(true);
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
  
  // Global sort methods (for both calendar and list view)
  toggleSort(): void {
    this.showSort.update(v => !v);
    this.showViewSettings.set(false);
    this.showStatusFilter.set(false);
    this.showDatePicker.set(false);
    this.showGroupBy.set(false);
    this.showRoomVisibility.set(false);
  }

  setSortField(field: 'date' | 'title' | 'status' | 'resource' | 'assignee'): void {
    if (this.sortField() === field) {
      this.toggleSortDirection();
    } else {
      this.sortField.set(field);
      this.sortDirection.set('desc');
    }
    // Also update list sort for compatibility
    if (field === 'date' || field === 'title' || field === 'status') {
      this.listSortField.set(field);
      this.listSortDirection.set(this.sortDirection());
    }
    this.closeAllDropdowns();
  }

  toggleSortDirection(): void {
    this.sortDirection.update(dir => dir === 'asc' ? 'desc' : 'asc');
    this.listSortDirection.set(this.sortDirection());
  }

  resetSort(): void {
    this.sortField.set('date');
    this.sortDirection.set('desc');
    this.listSortField.set('date');
    this.listSortDirection.set('desc');
    this.closeAllDropdowns();
  }

  getSortLabel(): string {
    const field = this.sortField();
    const dir = this.sortDirection();
    const fieldLabel = field === 'date' ? 'Date' : 
                      field === 'title' ? 'Title' : 
                      field === 'status' ? 'Status' : 
                      field === 'resource' ? 'Resource' : 'Assignee';
    return `${fieldLabel} ${dir === 'desc' ? '↓' : '↑'}`;
  }

  // Sorting for both calendar and list view
  getSortedEvents(): SchedulerEvent[] {
    const events = [...this.getCurrentEvents()];
    const field = this.sortField();
    const direction = this.sortDirection();
    
    events.sort((a, b) => {
      let comparison = 0;
      
      if (field === 'date') {
        comparison = new Date(a.start).getTime() - new Date(b.start).getTime();
      } else if (field === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (field === 'status') {
        comparison = a.status.localeCompare(b.status);
      } else if (field === 'resource') {
        const resourceA = this.getResourceNameById(a.resourceId);
        const resourceB = this.getResourceNameById(b.resourceId);
        comparison = resourceA.localeCompare(resourceB);
      } else if (field === 'assignee') {
        comparison = (a.assignee || '').localeCompare(b.assignee || '');
      }
      
      return direction === 'asc' ? comparison : -comparison;
    });
    
    return events;
  }
  
  // Get active (enabled) filters untuk ditampilkan sebagai chips
  getActiveFilters(): StatusFilter[] {
    return this.statusFilters().filter(f => f.enabled);
  }
  
  // Get active filter names as comma-separated string
  getActiveFilterNames(): string {
    return this.getActiveFilters().map(f => f.name).join(', ');
  }
  
  // Get active person filter names as comma-separated string
  getActivePersonFilterNames(): string {
    return this.getActivePersonFilters().map(f => f.name).join(', ');
  }
  
  // Get active commissioner filter names as comma-separated string
  getActiveCommissionerFilterNames(): string {
    return this.getActiveCommissionerFilters().map(f => f.name).join(', ');
  }

  // Remove filter chip (disable the status filter)
  removeFilterChip(statusId: string): void {
    this.statusFilters.update(filters =>
      filters.map(f => f.id === statusId ? { ...f, enabled: false } : f)
    );
  }

  // Clear all status filters (disable all to show everything)
  clearAllFilters(): void {
    this.statusFilters.update(filters =>
      filters.map(f => ({ ...f, enabled: false }))
    );
  }
  
  // Check if any filter is active (search, date, status, group by, sort, room visibility, person, commissioner)
  hasActiveFilters(): boolean {
    return !!this.searchQuery() || 
           this.hasCustomDateRange() || 
           this.getActiveFilters().length > 0 || 
           this.groupByField() !== 'none' ||
           (this.sortField() !== 'date' || this.sortDirection() !== 'desc') ||
           this.hasHiddenRooms() ||
           this.getActivePersonFilters().length > 0 ||
           this.getActiveCommissionerFilters().length > 0;
  }
  
  // Clear search query
  clearSearch(): void {
    this.searchQuery.set('');
  }
  
  // Track if user has set a custom date range
  private customDateRangeSet = signal<boolean>(false);
  
  // Check if custom date range is set
  hasCustomDateRange(): boolean {
    return this.customDateRangeSet();
  }
  
  // Get date range text for chip
  getDateRangeChipText(): string {
    const start = this.dateRangeStart();
    const end = this.dateRangeEnd();
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
    const startStr = start.toLocaleDateString('en-GB', options);
    const endStr = end.toLocaleDateString('en-GB', options);
    return `${startStr} - ${endStr}`;
  }
  
  // Reset date range to default (current week based on view mode)
  resetDateRange(): void {
    this.customDateRangeSet.set(false);
    this.currentDate.set(new Date());
    this.updateDateRange();
  }
  
  // Clear all chips (search, date, status filters, group by, sort, room visibility, and cancelled)
  clearAllChips(): void {
    console.log('clearAllChips called');
    this.searchQuery.set('');
    this.customDateRangeSet.set(false);
    this.currentDate.set(new Date());
    this.updateDateRange();
    this.statusFilters.update(filters =>
      filters.map(f => ({ ...f, enabled: false }))
    );
    this.resetGroupBy();
    this.resetSort();
    this.showAllRooms();
    this.personFilters.set([]);
    this.commissionerFilters.set([]);
    this.showCancelled.set(false);
  }

  onShowCancelledToggle(): void {
    this.showCancelled.update(v => !v);
  }

  // Group By methods
  toggleGroupBy(): void {
    this.showGroupBy.update(v => !v);
    this.showViewSettings.set(false);
    this.showStatusFilter.set(false);
    this.showDatePicker.set(false);
    this.showRoomVisibility.set(false);
    
    // Don't auto-set default on first activation - let user choose
    // Only restore last state if it's not 'none'
    if (this.showGroupBy() && this.groupByFirstTime() && this.lastGroupByState() !== 'none') {
      this.groupByField.set(this.lastGroupByState());
      this.groupByFirstTime.set(false);
    }
  }

  setGroupByField(field: GroupByField): void {
    this.lastGroupByState.set(field);
    this.groupByField.set(field);
    this.groupByFirstTime.set(false);
    this.closeAllDropdowns();
  }

  resetGroupBy(): void {
    this.groupByField.set('none');
    this.closeAllDropdowns();
  }

  toggleMinimalView(): void {
    this.minimalView.update(v => !v);
  }

  toggleReorderMode(): void {
    this.reorderMode.update(v => !v);
    this.showViewSettings.set(false);
    this.showStatusFilter.set(false);
    this.showDatePicker.set(false);
    this.showRoomVisibility.set(false);
    this.showGroupBy.set(false);
    
    // Initialize custom order if not set
    if (this.reorderMode()) {
      const currentOrder = this.activeTab() === 'photo' 
        ? this.photoResourceOrder() 
        : this.videoResourceOrder();
      
      if (currentOrder.length === 0) {
        const resources = this.getCurrentResources();
        const initialOrder = resources.map(r => r.id);
        
        if (this.activeTab() === 'photo') {
          this.photoResourceOrder.set(initialOrder);
        } else {
          this.videoResourceOrder.set(initialOrder);
        }
      }
    }
  }
  
  // Reorder resources by drag & drop
  onResourceReorder(fromIndex: number, toIndex: number): void {
    const resources = this.getCurrentResources();
    const reordered = [...resources];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    
    const newOrder = reordered.map(r => r.id);
    
    if (this.activeTab() === 'photo') {
      this.photoResourceOrder.set(newOrder);
    } else {
      this.videoResourceOrder.set(newOrder);
    }
  }
  
  // Drag & drop event handlers
  private draggedIndex: number | null = null;
  
  onDragStart(event: DragEvent, index: number): void {
    this.draggedIndex = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/html', (event.target as HTMLElement).innerHTML);
    }
    (event.target as HTMLElement).classList.add('dragging');
  }
  
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }
  
  onDrop(event: DragEvent, dropIndex: number): void {
    event.preventDefault();
    if (this.draggedIndex !== null && this.draggedIndex !== dropIndex) {
      this.onResourceReorder(this.draggedIndex, dropIndex);
    }
  }
  
  onDragEnd(event: DragEvent): void {
    (event.target as HTMLElement).classList.remove('dragging');
    this.draggedIndex = null;
  }

  getGroupByLabel(): string {
    const field = this.groupByField();
    const labels: Record<GroupByField, string> = {
      'none': 'None',
      'status': 'Status',
      'resource': 'Room',
      'date': 'Date',
      'assignee': 'Person'
    };
    return labels[field] || 'None';
  }

  isGroupByEnabled(): boolean {
    return this.groupByField() !== 'none';
  }

  // Group events by date for the default grouped view
  getGroupedEventsByDate(): { date: Date; formattedDate: string; dayNumber: number; events: SchedulerEvent[]; hasAlert: boolean; alertMessage?: string }[] {
    const events = this.getSortedEvents();
    const groupedByDate = new Map<string, SchedulerEvent[]>();
    
    // Group events by date string
    events.forEach(event => {
      const dateKey = this.formatListDate(event.start);
      if (!groupedByDate.has(dateKey)) {
        groupedByDate.set(dateKey, []);
      }
      groupedByDate.get(dateKey)!.push(event);
    });

    // Convert to sorted array and format
    const result: { date: Date; formattedDate: string; dayNumber: number; events: SchedulerEvent[]; hasAlert: boolean; alertMessage?: string }[] = [];
    
    groupedByDate.forEach((events, dateKey) => {
      const firstEvent = events[0];
      const eventDate = new Date(firstEvent.start);
      const dayNumber = eventDate.getDate();
      
      // Check if any events need alert
      const hasAlert = events.some(event => 
        (event.status as string) === 'unconfirmed' || 
        (event.status as string) === 'new' ||
        (event.status as string) === 'pending_approval'
      );
      
      // Generate alert message based on events
      let alertMessage: string | undefined;
      if (hasAlert) {
        const unconfirmedEvents = events.filter(e => (e.status as string) === 'unconfirmed');
        const newEvents = events.filter(e => (e.status as string) === 'new');
        
        if (unconfirmedEvents.length > 0) {
          alertMessage = `${unconfirmedEvents.length} unconfirmed event(s) need attention`;
        } else if (newEvents.length > 0) {
          alertMessage = `${newEvents.length} new event(s) pending review`;
        }
      }
      
      result.push({
        date: eventDate,
        formattedDate: dateKey,
        dayNumber,
        events,
        hasAlert,
        alertMessage
      });
    });

    // Sort by date ascending
    return result.sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  getGroupedEvents(): { key: string; events: SchedulerEvent[] }[] {
    const events = this.getSortedEvents();
    const field = this.groupByField();
    const groupedMap = new Map<string, SchedulerEvent[]>();

    if (field === 'none') {
      return [{ key: 'All Events', events: events }];
    }

    events.forEach(event => {
      let groupKey = '';

      switch (field) {
        case 'status':
          groupKey = this.getStatusLabel(event.status);
          break;
        case 'resource':
          groupKey = this.getResourceNameById(event.resourceId);
          break;
        case 'date':
          groupKey = this.formatListDate(event.start);
          break;
        case 'assignee':
          groupKey = event.assignee || 'Unassigned';
          break;
        default:
          groupKey = 'Other';
      }

      if (!groupedMap.has(groupKey)) {
        groupedMap.set(groupKey, []);
      }
      groupedMap.get(groupKey)!.push(event);
    });

    // Convert Map to array of objects
    const result: { key: string; events: SchedulerEvent[] }[] = [];
    groupedMap.forEach((events, key) => {
      result.push({ key, events });
    });
    return result;
  }

  getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'new': 'NEW',
      'unconfirmed': 'UNCONFIRMED',
      'pending_approval': 'PENDING APPROVAL',
      'first_hold': 'FIRST HOLD',
      'second_hold': 'SECOND HOLD',
      'third_hold': 'THIRD HOLD',
      'fourth_hold': 'FOURTH HOLD',
      'confirmed': 'CONFIRMED',
      'reconciled': 'RECONCILED',
      'completed': 'COMPLETED',
      'cancelled': 'CANCELLED'
    };
    return statusLabels[status] || status;
  }

  // Format date for group header (e.g., "Sep 2025")
  formatGroupHeaderDate(date: Date): string {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
  }

  // Get all dates in range for empty groups
  getAllDatesInRange(): { date: Date; formattedDate: string; dayNumber: number }[] {
    const dates: { date: Date; formattedDate: string; dayNumber: number }[] = [];
    const start = new Date(this.dateRangeStart());
    const end = new Date(this.dateRangeEnd());
    
    // Generate all dates in range
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0]; // Convert to YYYY-MM-DD format
      dates.push({
        date: new Date(d),
        formattedDate: this.formatListDate(dateStr),
        dayNumber: d.getDate()
      });
    }
    
    return dates;
  }

  // Getter methods for modal data
  get clients() {
    return this.clientsList;
  }

  get commissioners() {
    return this.commissionersList;
  }

  get locations() {
    return this.locationsList;
  }

  get rooms() {
    return this.roomsList;
  }

  get staff() {
    return this.staffList;
  }

  get roles() {
    return this.rolesList;
  }

  get services() {
    return this.servicesList;
  }
  
  // Room Visibility methods
  initializeRoomVisibilityFilters(): void {
    const currentTab = this.activeTab();
    // Get all resources directly without filtering to avoid circular dependency
    const allResources = currentTab === 'photo' ? this.photoResources : this.videoResources;
    
    // Check if we already have saved state for this tab
    const savedState = currentTab === 'photo' ? this.photoRoomVisibility() : this.videoRoomVisibility();
    
    if (savedState.length > 0) {
      // Restore saved state
      this.roomVisibilityFilters.set(savedState);
    } else {
      // Initialize with all visible
      const filters: RoomVisibilityFilter[] = allResources.map(resource => ({
        id: resource.id,
        name: resource.name,
        visible: true
      }));
      this.roomVisibilityFilters.set(filters);
      
      // Save initial state
      if (currentTab === 'photo') {
        this.photoRoomVisibility.set(filters);
      } else {
        this.videoRoomVisibility.set(filters);
      }
    }
  }
  
  toggleRoomVisibility(): void {
    this.showRoomVisibility.update(v => !v);
    this.showViewSettings.set(false);
    this.showStatusFilter.set(false);
    this.showDatePicker.set(false);
    this.showGroupBy.set(false);
    this.showSort.set(false);
  }
  
  toggleRoomVisibilityItem(roomId: string): void {
    this.roomVisibilityFilters.update(filters =>
      filters.map(f => f.id === roomId ? { ...f, visible: !f.visible } : f)
    );
    
    // Save state for current tab
    this.saveRoomVisibilityState();
  }
  
  // Check if any rooms are hidden
  hasHiddenRooms(): boolean {
    const filters = this.roomVisibilityFilters();
    return filters.length > 0 && filters.some(f => !f.visible);
  }
  
  // Get list of hidden rooms for chip display
  getHiddenRooms(): RoomVisibilityFilter[] {
    return this.roomVisibilityFilters().filter(f => !f.visible);
  }
  
  // Get count of hidden rooms
  getHiddenRoomsCount(): number {
    return this.getHiddenRooms().length;
  }
  
  showAllRooms(): void {
    this.roomVisibilityFilters.update(filters =>
      filters.map(f => ({ ...f, visible: true }))
    );
    this.saveRoomVisibilityState();
    this.closeAllDropdowns();
  }
  
  hideAllRooms(): void {
    this.roomVisibilityFilters.update(filters =>
      filters.map(f => ({ ...f, visible: false }))
    );
    this.saveRoomVisibilityState();
  }
  
  // Person Filter methods
  togglePersonFilter(): void {
    this.showPersonFilter.update(v => !v);
    this.showViewSettings.set(false);
    this.showStatusFilter.set(false);
    this.showDatePicker.set(false);
    this.showGroupBy.set(false);
    this.showSort.set(false);
    this.showRoomVisibility.set(false);
    
    // Initialize person filters if not already done
    if (this.personFilters().length === 0) {
      this.initializePersonFilters();
    }
  }
  
  initializePersonFilters(): void {
    const currentTab = this.activeTab();
    
    if (currentTab === 'photo') {
      // Photo mode: show only photographers (all unchecked by default)
      const photographers = this.staffList.filter(s => s.role === 'Photographer' && s.active);
      this.personFilters.set(photographers.map(p => ({
        id: p.id,
        name: p.name,
        visible: false
      })));
    } else {
      // Video mode: show all staff except photographers (all unchecked by default) with roles
      const nonPhotographers = this.staffList.filter(s => s.role !== 'Photographer' && s.active);
      this.personFilters.set(nonPhotographers.map(p => ({
        id: p.id,
        name: p.name,
        visible: false,
        role: p.role // Include role for video mode
      })));
    }
  }
  
  togglePersonFilterItem(personId: string): void {
    this.personFilters.update(filters =>
      filters.map(f => f.id === personId ? { ...f, visible: !f.visible } : f)
    );
  }
  
  hasHiddenPersons(): boolean {
    const filters = this.personFilters();
    return filters.length > 0 && filters.some(f => !f.visible);
  }
  
  showAllPersons(): void {
    this.personFilters.update(filters =>
      filters.map(f => ({ ...f, visible: true }))
    );
    this.closeAllDropdowns();
  }
  
  getActivePersonFilters(): RoomVisibilityFilter[] {
    return this.personFilters().filter(f => f.visible);
  }
  
  hideAllPersons(): void {
    this.personFilters.update(filters =>
      filters.map(f => ({ ...f, visible: false }))
    );
  }
  
  // Commissioner filter methods
  toggleCommissionerFilter(): void {
    this.showCommissionerFilter.update(v => !v);
    this.showViewSettings.set(false);
    this.showStatusFilter.set(false);
    this.showDatePicker.set(false);
    this.showRoomVisibility.set(false);
    this.showPersonFilter.set(false);
    
    if (this.showCommissionerFilter() && this.commissionerFilters().length === 0) {
      this.initializeCommissionerFilters();
    }
  }
  
  initializeCommissionerFilters(): void {
    const commissioners = this.commissionersList.map(c => ({
      id: c.id,
      name: c.name,
      visible: false
    }));
    this.commissionerFilters.set(commissioners);
  }
  
  toggleCommissionerFilterItem(commissionerId: string): void {
    this.commissionerFilters.update(filters =>
      filters.map(f => f.id === commissionerId ? { ...f, visible: !f.visible } : f)
    );
  }
  
  getActiveCommissionerFilters(): RoomVisibilityFilter[] {
    return this.commissionerFilters().filter(f => f.visible);
  }
  
  activeCommissionerFilterCount = computed(() => this.getActiveCommissionerFilters().length);
  totalCommissionerCount = computed(() => this.commissionerFilters().length);
  
  hasHiddenCommissioners(): boolean {
    const filters = this.commissionerFilters();
    return filters.length > 0 && filters.some(f => !f.visible);
  }
  
  showAllCommissioners(): void {
    this.commissionerFilters.update(filters =>
      filters.map(f => ({ ...f, visible: true }))
    );
    this.closeAllDropdowns();
  }
  
  hideAllCommissioners(): void {
    this.commissionerFilters.update(filters =>
      filters.map(f => ({ ...f, visible: false }))
    );
  }
  
  private saveRoomVisibilityState(): void {
    const currentTab = this.activeTab();
    const currentState = this.roomVisibilityFilters();
    
    if (currentTab === 'photo') {
      this.photoRoomVisibility.set(currentState);
    } else {
      this.videoRoomVisibility.set(currentState);
    }
  }
  
  // Export functions
  exportToPDF(): void {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(16);
    doc.text('Event List Report', 14, 20);
    
    // Add date
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Add table headers
    const headers = ['Resource', 'Title', 'Date', 'Time', 'Assignee', 'Status'];
    const events = this.getSortedEvents();
    const data = events.map(event => [
      this.getResourceNameById(event.resourceId),
      event.title,
      this.formatListDate(event.start),
      this.formatListTime(event.start, event.end),
      event.assignee || 'N/A',
      event.status
    ]);
    
    // Create table
    let yPosition = 40;
    doc.setFontSize(10);
    
    // Headers
    headers.forEach((header, index) => {
      doc.text(header, 14 + index * 30, yPosition);
    });
    
    yPosition += 10;
    
    // Data rows
    data.forEach((row) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      
      row.forEach((cell, index) => {
        doc.text(String(cell), 14 + index * 30, yPosition);
      });
      
      yPosition += 8;
    });
    
    // Save PDF
    doc.save('event-list.pdf');
  }

  exportToCSV(): void {
    const events = this.getSortedEvents();
    const data = events.map(event => ({
      Resource: this.getResourceNameById(event.resourceId),
      Title: event.title,
      Date: this.formatListDate(event.start),
      Time: this.formatListTime(event.start, event.end),
      Assignee: event.assignee || 'N/A',
      Status: event.status
    }));
    
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Events');
    
    const excelBuffer = XLSX.write(workbook, { bookType: 'csv', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'event-list.csv');
  }

  exportToDOC(): void {
    const events = this.getSortedEvents();
    let htmlContent = `
      <html>
        <head>
          <title>Event List Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            table { border-collapse: collapse; width: 100%; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .date { font-size: 12px; color: #666; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <h1>Event List Report</h1>
          <div class="date">Generated: ${new Date().toLocaleDateString()}</div>
          <table>
            <thead>
              <tr>
                <th>Resource</th>
                <th>Title</th>
                <th>Date</th>
                <th>Time</th>
                <th>Assignee</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
    `;
    
    events.forEach(event => {
      htmlContent += `
        <tr>
          <td>${this.getResourceNameById(event.resourceId)}</td>
          <td>${event.title}</td>
          <td>${this.formatListDate(event.start)}</td>
          <td>${this.formatListTime(event.start, event.end)}</td>
          <td>${event.assignee || 'N/A'}</td>
          <td>${event.status}</td>
        </tr>
      `;
    });
    
    htmlContent += `
            </tbody>
          </table>
        </body>
      </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'application/msword' });
    saveAs(blob, 'event-list.doc');
  }

  // Show notification
  private showNotification(message: string, type: 'success' | 'error' | 'info' = 'success', title?: string): void {
    // Show toast notification
    this.notification.set({ message, type });
    
    // Also add to notification dropdown
    const notificationType = type === 'success' ? 'success' : type === 'error' ? 'booking' : 'reminder';
    const notificationTitle = title || (type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Information');
    
    this.notificationService.addNotification(
      notificationTitle,
      message,
      notificationType
    );
    
    // Auto-hide toast notification after 3 seconds
    setTimeout(() => {
      this.notification.set(null);
    }, 3000);
  }
}
