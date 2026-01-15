import { Component, OnInit, OnChanges, Input, Output, EventEmitter, SimpleChanges, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StaffAutocompleteComponent, Staff, Role } from '../staff-autocomplete/staff-autocomplete.component';
import { LocationAutocompleteComponent, Location } from '../location-autocomplete/location-autocomplete.component';
import { CommissionerAutocompleteComponent, Commissioner } from '../commissioner-autocomplete/commissioner-autocomplete.component';
import { RoomAutocompleteComponent, Room } from '../room-autocomplete/room-autocomplete.component';
import { ResourceListModalComponent, Resource } from '../resource-list-modal/resource-list-modal.component';
import { PNumberModalService, PNumberModalSaveEvent } from '../../services/p-number-modal.service';
import { DeleteModalService } from '../../services/delete-modal.service';
import { EventStatus, SchedulerEvent } from '../../models/resource.model';
import { Subscription } from 'rxjs';

export interface WorkOrderFormData {
  id?: string;
  code: string;
  status: EventStatus;
  genre: string;
  title: string;
  shortTitle: string;
  description: string;
  comment: string;
  startAt: string;
  endAt: string;
  clientId?: string;
  clientName: string;
  commissionerId?: string;
  commissionerName: string;
  internalNotes: string;
  locationId?: string;
  locationName: string;
  roomId?: string;
  roomName: string;
  mainResourceId: string;
  mainResourceType: string;
  staffAssignments: StaffAssignment[];
  pNumbers: PNumberItem[];
  attachments: AttachmentItem[];
}

export interface StaffAssignment {
  id?: string;
  staffId: string;
  staffName: string;
  roleId: string;
  roleName: string;
  isMain: boolean;
  startAt: string;
  endAt: string;
  isTimeSubmitted?: boolean;
}

export interface PNumberItem {
  id: string;  // Changed from number to string to match SchedulerEvent
  code: string;
  title: string;
  isLinked: boolean;
  titles?: { language: string; text: string }[];
  descriptions?: { language: string; text: string }[];
  belugaNumber?: string;
  updateNumber?: boolean;
  publishedInPortal?: boolean;
  publishedInUpcoming?: boolean;
  assignedResources?: string[];
  placeholderLabel?: string;
  cooperators?: Array<{ name: string; roleId: string; roleName: string }>;
  notes?: Array<{ language: string; text: string }>;
}

export interface AttachmentItem {
  id?: string;
  fileName: string;
  url: string;
  fileSize: number;
  fileType: string;
}

export interface SelectOption {
  id: number | string;
  name: string;
}

@Component({
  selector: 'app-work-order-section',
  standalone: true,
  imports: [CommonModule, FormsModule, StaffAutocompleteComponent, LocationAutocompleteComponent, CommissionerAutocompleteComponent, RoomAutocompleteComponent, ResourceListModalComponent],
  templateUrl: './work-order-section.component.html',
  styleUrl: './work-order-section.component.scss'
})
export class WorkOrderSectionComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild(ResourceListModalComponent) resourceListModal!: ResourceListModalComponent;
  
  @Input() workOrderId?: string;
  @Input() initialData?: Partial<WorkOrderFormData>;
  
  @Input() clients: SelectOption[] = [];
  @Input() commissioners: SelectOption[] = [];
  @Input() locations: any[] = [];
  @Input() rooms: any[] = [];
  @Input() staff: Staff[] = [];
  @Input() roles: Role[] = [];
  @Input() services: any[] = [];
  
  // Default roles data (fallback when input is empty)
  defaultRoles: Role[] = [
    { id: 'role-1', code: 'PHOTO', label: 'Photographer', isMainRole: true },
    { id: 'role-2', code: 'VIDEO', label: 'Video Editor', isMainRole: false },
    { id: 'role-3', code: 'DIRECTOR', label: 'Director', isMainRole: false },
    { id: 'role-4', code: 'SOUND', label: 'Sound Engineer', isMainRole: false },
    { id: 'role-5', code: 'CAMERA', label: 'Cameraman', isMainRole: false },
    { id: 'role-6', code: 'LIGHTING', label: 'Lighting Technician', isMainRole: false },
    { id: 'role-7', code: 'PRODUCER', label: 'Producer', isMainRole: false },
    { id: 'role-8', code: 'ASSISTANT', label: 'Technical Assistant', isMainRole: false }
  ];
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<WorkOrderFormData>();
  @Output() delete = new EventEmitter<string>();
  @Output() pNumberEdit = new EventEmitter<{ index: number; pNumber: any }>();

  formData: WorkOrderFormData = this.getEmptyForm();
  
  timeValidationError: string | null = null;
  
  private saveSubscription?: Subscription;
  
  constructor(
    private pNumberModalService: PNumberModalService,
    private deleteModalService: DeleteModalService
  ) {
    // Subscribe to modal save events
    this.saveSubscription = this.pNumberModalService.saveEvent$.subscribe(event => {
      if (event) {
        this.handlePNumberSave(event);
      }
    });
  }
  
  selectedRoom?: Room;
  selectedLocation?: Location;
  selectedCommissioner?: Commissioner;
  selectedStaffIndex: number | null = null;
  pendingReplaceStaff?: { staff: Staff; role: Role };
  showResourceListModal = false;
  
  isStatusDropdownOpen = false;
  activeSection = 'details';
  showDeleteConfirm = false;
  modalView = 'workorder';
  modalTitle = '';

  statusOptions = [
    { id: 'new', name: 'NEW', description: 'Newly Created Booking', color: '#CE93D8' },
    { id: 'unconfirmed', name: 'UNCONFIRMED', description: 'Pending confirmation', color: '#FFB300' },
    { id: 'pending_approval', name: 'PENDING APPROVAL', description: 'Pending approval from planning team', color: '#FFEB3B' },
    { id: 'first_hold', name: 'FIRST HOLD', description: 'First level hold', color: '#BCAAA4' },
    { id: 'second_hold', name: 'SECOND HOLD', description: 'Second level hold', color: '#8D6E63' },
    { id: 'third_hold', name: 'THIRD HOLD', description: 'Third level hold', color: '#6D4C41' },
    { id: 'fourth_hold', name: 'FOURTH HOLD', description: 'Fourth level hold', color: '#4E342E' },
    { id: 'confirmed', name: 'CONFIRMED', description: 'Confirmed (will sync with Beluga)', color: '#00C853' },
    { id: 'reconciled', name: 'RECONCILED', description: 'Booking reconciled', color: '#4FC3F7' },
    { id: 'completed', name: 'COMPLETED', description: 'Booking completed', color: '#2979FF' },
    { id: 'cancelled', name: 'CANCELLED', description: 'Booking Cancelled', color: '#757575' }
  ];

  genreOptions = [
    'Visit, Conference, Portrait, Activities',
    'Press Briefing',
    'Press Conference',
    'Interview',
    'Meeting',
    'Event Coverage',
    'Building Shot',
    'Commission'
  ];

  // Staff data (same as modal)
  availableStaff: Staff[] = [
    { id: 'staff-1', name: 'Nina Paterson', role: 'Photographer', email: 'nina.paterson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=nina', active: true },
    { id: 'staff-2', name: 'Sigrid Johansson', role: 'Photographer', email: 'sigrid.johansson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=sigrid', active: true },
    { id: 'staff-3', name: 'Astrid Lindgren', role: 'Video Editor', email: 'astrid.lindgren@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=astrid', active: true },
    { id: 'staff-4', name: 'Michael Schmidt', role: 'Director', email: 'michael.schmidt@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=michael', active: true },
    { id: 'staff-5', name: 'Cyril Dumont', role: 'Sound Engineer', email: 'cyril.dumont@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=cyril', active: true },
    { id: 'staff-6', name: 'Elena Rodriguez', role: 'Photographer', email: 'elena.rodriguez@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=elena', active: true },
    { id: 'staff-7', name: 'Pierre Dubois', role: 'Video Editor', email: 'pierre.dubois@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=pierre', active: true },
    { id: 'staff-8', name: 'Maria Silva', role: 'Photographer', email: 'maria.silva@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=maria', active: true }
  ];

  get existingStaffIds(): string[] {
    return this.formData.staffAssignments.map(sa => sa.staffId);
  }

  ngOnInit(): void {
    if (this.initialData) {
      this.formData = { ...this.getEmptyForm(), ...this.initialData };
      this.initializeTimeSubmittedStatus();
    }
    this.syncSelectedWithFormData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData) {
      console.log('🔍 NG_ON_CHANGES - Initial data received:', JSON.stringify(this.initialData.pNumbers, null, 2));
      
      this.formData = { ...this.getEmptyForm(), ...this.initialData };
      this.initializeTimeSubmittedStatus();
      this.syncSelectedWithFormData();
      
      console.log('🔍 NG_ON_CHANGES - FormData after sync:', JSON.stringify(this.formData.pNumbers, null, 2));
    }
  }

  // Initialize isTimeSubmitted based on existing time data
  private initializeTimeSubmittedStatus(): void {
    if (this.formData.staffAssignments) {
      this.formData.staffAssignments.forEach(assignment => {
        // If startAt and endAt exist and are not empty, mark as submitted
        if (assignment.startAt && assignment.startAt.trim() !== '' && 
            assignment.endAt && assignment.endAt.trim() !== '') {
          assignment.isTimeSubmitted = true;
        } else {
          assignment.isTimeSubmitted = false;
        }
      });
    }
  }

  private getEmptyForm(): WorkOrderFormData {
    const now = new Date();
    const startAt = this.formatDateTime(now);
    const endAt = this.formatDateTime(new Date(now.getTime() + 2 * 60 * 60 * 1000));
    
    return {
      id: undefined,
      code: '',
      status: 'new',
      genre: '',
      title: '',
      shortTitle: '',
      description: '',
      comment: '',
      startAt,
      endAt,
      clientName: '',
      commissionerName: '',
      internalNotes: '',
      locationName: '',
      roomName: '',
      mainResourceId: '',
      mainResourceType: 'photo',
      staffAssignments: [],
      pNumbers: [
        // Sample P-Number for testing
        {
          id: 'pn-sample-1',  // Changed from number to string
          code: 'P-067889',
          title: 'ECJ ruling in case C-34/24',
          isLinked: true,
          titles: [
            { language: 'EN', text: 'ECJ ruling in case C-34/24 Stichting Right to Consumer Justice' },
            { language: 'FR', text: 'Arrêt de la CJUE dans l\'affaire C-34/24 Stichting Right to Consumer Justice' }
          ],
          descriptions: [
            { language: 'EN', text: 'Area of Freedom, Security and Justice regarding an abuse of dominant position through sales on an online platform and the territorial jurisdiction' }
          ],
          belugaNumber: 'P-067889',
          updateNumber: false,
          publishedInPortal: true,
          publishedInUpcoming: false,
          assignedResources: ['staff-1', 'staff-3'],
          placeholderLabel: 'ECJ ruling case C-34/24',
          cooperators: [
            { name: 'Nina Paterson', roleId: 'role-1', roleName: 'Photographer' },
            { name: 'Michael Schmidt', roleId: 'role-3', roleName: 'Director' }
          ],
          notes: [
            { language: 'EN', text: 'Important case for consumer rights protection' }
          ]
        }
      ],
      attachments: []
    };
  }

  private formatDateTime(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  onClose(): void {
    this.close.emit();
  }

  onSave(): void {
    console.log('🔥 SAVE WORK ORDER - Processing staff assignment time data');
    console.log('📋 ORIGINAL FORM DATA BEFORE PROCESSING:', JSON.stringify(this.formData, null, 2));
    
    // Process staff assignment time data
    const processedFormData = {
      ...this.formData,
      staffAssignments: this.formData.staffAssignments.map(assignment => {
        let processedStartAt = assignment.startAt;
        let processedEndAt = assignment.endAt;
        
        console.log(`🔍 Processing ${assignment.staffName}:`, {
          originalStart: assignment.startAt,
          originalEnd: assignment.endAt
        });
        
        // Convert datetime format to time format if needed
        if (assignment.startAt && assignment.startAt.includes('T')) {
          const timePart = assignment.startAt.split('T')[1];
          if (timePart) {
            processedStartAt = timePart;
            console.log(`🔄 ${assignment.staffName} startAt: ${assignment.startAt} → ${processedStartAt}`);
          }
        }
        
        if (assignment.endAt && assignment.endAt.includes('T')) {
          const timePart = assignment.endAt.split('T')[1];
          if (timePart) {
            processedEndAt = timePart;
            console.log(`🔄 ${assignment.staffName} endAt: ${assignment.endAt} → ${processedEndAt}`);
          }
        }
        
        // Only provide default time if staff has been submitted but time is empty
        if (assignment.isTimeSubmitted && (!processedStartAt || processedStartAt.trim() === '')) {
          const workOrderTime = this.formData.startAt.split('T')[1];
          processedStartAt = workOrderTime || '09:00';
          console.log(`⚠️ ${assignment.staffName}: Using default start time ${processedStartAt}`);
        }
        
        if (assignment.isTimeSubmitted && (!processedEndAt || processedEndAt.trim() === '')) {
          const workOrderTime = this.formData.endAt.split('T')[1];
          processedEndAt = workOrderTime || '17:00';
          console.log(`⚠️ ${assignment.staffName}: Using default end time ${processedEndAt}`);
        }
        
        const result = {
          ...assignment,
          startAt: processedStartAt,
          endAt: processedEndAt
        };
        
        console.log(`✅ ${assignment.staffName}: Final times`, {
          startAt: result.startAt,
          endAt: result.endAt
        });
        
        return result;
      })
    };
    
    console.log('📋 PROCESSED FORM DATA BEFORE EMIT:', JSON.stringify(processedFormData, null, 2));
    console.log('🔍 FINAL P-NUMBER DATA TO SAVE:', JSON.stringify(processedFormData.pNumbers, null, 2));
    
    this.save.emit(processedFormData);
    console.log('✅ EMIT COMPLETE - P-number data should now be saved to database');
  }

  toggleStatusDropdown(): void {
    this.isStatusDropdownOpen = !this.isStatusDropdownOpen;
  }

  selectStatus(statusId: string): void {
    this.formData.status = statusId as EventStatus;
    this.isStatusDropdownOpen = false;
  }

  getSelectedStatusOption() {
    return this.statusOptions.find(s => s.id === this.formData.status) || this.statusOptions[0];
  }

  private syncSelectedWithFormData(): void {
    if (this.formData.roomId && this.formData.roomName) {
      this.selectedRoom = { id: this.formData.roomId, name: this.formData.roomName };
    } else {
      this.selectedRoom = undefined;
    }
    
    if (this.formData.locationId && this.formData.locationName) {
      this.selectedLocation = { id: this.formData.locationId, name: this.formData.locationName, address: '' };
    } else {
      this.selectedLocation = undefined;
    }
    
    if (this.formData.commissionerId && this.formData.commissionerName) {
      this.selectedCommissioner = { id: this.formData.commissionerId, name: this.formData.commissionerName };
    } else {
      this.selectedCommissioner = undefined;
    }
  }

  onLocationSelected(location: Location): void {
    this.formData.locationName = location.name;
    this.formData.locationId = location.id;
    this.selectedLocation = location;
  }

  onCommissionerSelected(commissioner: Commissioner): void {
    this.formData.commissionerName = commissioner.name;
    this.formData.commissionerId = commissioner.id;
    this.selectedCommissioner = commissioner;
  }

  onRoomSelected(room: Room): void {
    this.formData.roomName = room.name;
    this.formData.roomId = room.id;
    this.selectedRoom = room;
  }

  getFormattedRooms(): Room[] {
    return this.rooms.map(room => ({
      id: room.id || room.roomId || '',
      name: room.name || room.roomName || room.displayName || 'Unknown Room'
    }));
  }

  getFormattedLocations(): Location[] {
    return this.locations.map(location => ({
      id: location.id || location.locationId || '',
      name: location.name || location.locationName || location.displayName || 'Unknown Location',
      address: location.address || location.fullAddress || ''
    }));
  }

  getFormattedCommissioners(): Commissioner[] {
    return this.commissioners.map(commissioner => ({
      id: String(commissioner.id || ''),
      name: commissioner.name || 'Commissioner',
      portfolio: (commissioner as any).portfolio
    }));
  }

  confirmDelete(): void {
    if (this.workOrderId) {
      this.deleteModalService.showDeleteConfirm(
        this.workOrderId,
        () => {
          this.delete.emit(this.workOrderId);
        }
      );
    }
  }

  cancelDelete(): void {
    this.showDeleteConfirm = false;
  }

  onDelete(): void {
    if (this.workOrderId) {
      this.delete.emit(this.workOrderId);
    }
  }

  // Staff management methods
  addStaffAssignment(): void {
    this.formData.staffAssignments.push({
      staffId: '',
      staffName: '',
      roleId: '',
      roleName: 'Photographer',
      isMain: this.formData.staffAssignments.length === 0,
      startAt: '',
      endAt: '',
      isTimeSubmitted: false
    });
  }

  removeStaffAssignment(index: number): void {
    this.formData.staffAssignments.splice(index, 1);
    // Ensure we always have a main staff if there are assignments
    if (this.formData.staffAssignments.length > 0 && !this.formData.staffAssignments.some(sa => sa.isMain)) {
      this.formData.staffAssignments[0].isMain = true;
    }
  }

  toggleMainStaff(index: number): void {
    // Toggle main status
    const wasMain = this.formData.staffAssignments[index].isMain;
    this.formData.staffAssignments.forEach((sa, i) => {
      sa.isMain = i === index && !wasMain;
    });
  }

  getStaffAvatar(assignment: StaffAssignment): string {
    if (!assignment.staffId) {
      // Generate fallback avatar based on staff name
      const seed = assignment.staffName.replace(/\s+/g, '').toLowerCase();
      return `https://picsum.photos/seed/${seed}/100/100.jpg`;
    }
    
    const staff = this.staff.find(s => s.id === assignment.staffId);
    if (staff?.avatar && staff.avatar.trim() !== '') {
      return staff.avatar;
    }
    
    // Generate consistent avatar based on staff name
    const seed = assignment.staffName.replace(/\s+/g, '').toLowerCase();
    return `https://picsum.photos/seed/${seed}/100/100.jpg`;
  }

  onStaffSelected(selected: { staff: Staff; role: Role }): void {
    const existingStaffIds = this.formData.staffAssignments.map(sa => sa.staffId);
    
    // Check if staff already assigned
    if (existingStaffIds.includes(selected.staff.id)) {
      return;
    }

    // If we have a selected row for replacement, replace that staff
    if (this.selectedStaffIndex !== null && this.selectedStaffIndex >= 0) {
      this.replaceStaffAssignment(this.selectedStaffIndex, selected);
      return;
    }

    // Find the role that matches the staff's role
    const matchingRole = this.roles.length > 0 ? 
      this.roles.find(r => r.label === selected.staff.role) || 
      this.roles.find(r => r.code === selected.staff.role) ||
      this.roles[0] :
      this.defaultRoles.find(r => r.label === selected.staff.role) || 
      this.defaultRoles.find(r => r.code === selected.staff.role) ||
      this.defaultRoles[0];

    // Add new staff assignment with auto-selected role
    this.formData.staffAssignments.push({
      staffId: selected.staff.id,
      staffName: selected.staff.name,
      roleId: matchingRole.id,
      roleName: matchingRole.label,
      isMain: this.formData.staffAssignments.length === 0,
      startAt: '',
      endAt: '',
      isTimeSubmitted: false
    });
  }

  // P-Number management methods
  addPNumber(): void {
    const newPNumber: PNumberItem = {
      id: 'pn-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),  // Added required id
      code: this.generatePNumberCode(),
      title: '',
      isLinked: false
    };
    this.formData.pNumbers.push(newPNumber);
  }

  generatePNumberCode(): string {
    // Get the highest existing P-Number
    let maxNumber = 67889; // Default baseline: P-067889
    
    this.formData.pNumbers.forEach(pNumber => {
      if (pNumber.code) {
        const match = pNumber.code.match(/P-(\d+)/);
        if (match) {
          const num = parseInt(match[1]);
          if (num > maxNumber) {
            maxNumber = num;
          }
        }
      }
    });
    
    // Generate next number
    const nextNumber = maxNumber + 1;
    return `P-${String(nextNumber).padStart(6, '0')}`;
  }

  getSectionTitle(): string {
    // If it's a new booking (no ID), show "New Booking"
    // If it's an existing work order (has ID), show "Work Order"
    if (!this.formData.id) {
      return 'New Booking';
    }
    return 'Work Order';
  }

  getTitlePlaceholder(): string {
    // If it's a new booking, show a more generic placeholder
    // If it's an existing work order, show the original placeholder
    if (!this.formData.id) {
      return 'Enter booking title...';
    }
    return 'Participation of Henna Virkkunen, Executive Vice-President...';
  }

  getCurrentEventData(): SchedulerEvent {
    // Return the current event data from the latest source
    // This ensures we have the most up-to-date P-number data
    if (this.initialData) {
      // Convert Partial<WorkOrderFormData> to SchedulerEvent
      return {
        id: this.initialData.id || '',
        title: this.initialData.title || '',
        start: this.initialData.startAt || '',
        end: this.initialData.endAt || '',
        resourceId: this.initialData.mainResourceId || '',
        status: this.initialData.status || 'new',  // Changed from 'draft' to 'new'
        pNumbers: this.initialData.pNumbers || []
      };
    }
    
    // Fallback to formData if no initial data (should not happen in normal flow)
    if (!this.formData || !this.formData.pNumbers) {
      console.warn('⚠️ getCurrentEventData: No data available, returning empty event');
      return {
        id: '',
        title: '',
        start: '',
        end: '',
        resourceId: '',
        status: 'new',
        pNumbers: []
      };
    }
    
    return {
      id: this.formData.id || '',
      title: this.formData.title,
      start: this.formData.startAt,
      end: this.formData.endAt,
      resourceId: this.formData.mainResourceId || '',
      status: this.formData.status,
      pNumbers: this.formData.pNumbers.map(pn => ({
        id: pn.id,
        code: pn.code,
        title: pn.title,
        isLinked: pn.isLinked,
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
      }))
    };
  }

  editPNumber(index: number): void {
    // Get the most up-to-date data from the current event instead of formData
    const currentEvent = this.getCurrentEventData();
    
    // Safety check: ensure pNumbers exists and index is valid
    if (!currentEvent.pNumbers || index < 0 || index >= currentEvent.pNumbers.length) {
      console.error('❌ EDIT P-NUMBER: Invalid index or no P-numbers available', { index, pNumbersLength: currentEvent.pNumbers?.length });
      return;
    }
    
    const pNumberToEdit = currentEvent.pNumbers[index];
    
    console.log('🔍 EDIT P-NUMBER - Raw data from current event:', JSON.stringify(pNumberToEdit, null, 2));
    console.log('🔍 EDIT P-NUMBER - FormData data (old):', JSON.stringify(this.formData.pNumbers[index], null, 2));
    
    if (!pNumberToEdit) {
      console.error('❌ P-Number not found at index:', index);
      return;
    }
    
    const pNumberData = {
      id: pNumberToEdit.id,
      code: pNumberToEdit.code,
      title: pNumberToEdit.title,
      isLinked: pNumberToEdit.isLinked,
      titles: pNumberToEdit.titles || [{ language: 'EN', text: pNumberToEdit.title }],
      descriptions: pNumberToEdit.descriptions || [{ language: 'EN', text: '' }],
      belugaNumber: pNumberToEdit.belugaNumber || pNumberToEdit.code,
      updateNumber: pNumberToEdit.updateNumber || false,
      publishedInPortal: pNumberToEdit.publishedInPortal || false,
      publishedInUpcoming: pNumberToEdit.publishedInUpcoming || false,
      assignedResources: pNumberToEdit.assignedResources || [],
      placeholderLabel: pNumberToEdit.placeholderLabel || '',
      cooperators: pNumberToEdit.cooperators || [],
      notes: pNumberToEdit.notes || []
    };

    console.log('🔍 EDIT P-NUMBER - Prepared data for modal:', JSON.stringify(pNumberData, null, 2));

    // Open modal via service
    this.pNumberModalService.openModal({
      pNumberData,
      staff: this.availableStaff,
      roles: this.roles.length > 0 ? this.roles : this.defaultRoles,
      editingIndex: index
    });
  }

  removePNumber(index: number): void {
    this.formData.pNumbers.splice(index, 1);
  }

  linkToPNumber(index: number): void {
    // This would typically link to the Beluga system
    console.log('Linking P-Number at index:', index);
  }

  // File management methods
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFiles(input.files);
    }
  }

  removeAttachment(index: number): void {
    this.formData.attachments.splice(index, 1);
  }

  // Drag and Drop Methods
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const uploadArea = event.target as HTMLElement;
    if (uploadArea.classList.contains('file-upload-area')) {
      uploadArea.classList.add('drag-over');
    }
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const uploadArea = event.target as HTMLElement;
    if (uploadArea.classList.contains('file-upload-area')) {
      uploadArea.classList.remove('drag-over');
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const uploadArea = event.target as HTMLElement;
    if (uploadArea.classList.contains('file-upload-area')) {
      uploadArea.classList.remove('drag-over');
    }

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFiles(files);
    }
  }

  handleFiles(files: FileList): void {
    Array.from(files).forEach(file => {
      const attachment: AttachmentItem = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        fileName: file.name,
        url: URL.createObjectURL(file),
        fileSize: file.size,
        fileType: file.type
      };
      this.formData.attachments.push(attachment);
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  downloadFile(file: AttachmentItem): void {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Section management
  setSection(section: string): void {
    this.activeSection = section;
  }

  ngOnDestroy(): void {
    if (this.saveSubscription) {
      this.saveSubscription.unsubscribe();
    }
  }

  handlePNumberSave(event: PNumberModalSaveEvent): void {
    const { updatedData, editingIndex } = event;
    
    console.log('🔍 HANDLE P-NUMBER SAVE - Updated data from modal:', JSON.stringify(updatedData, null, 2));
    
    if (editingIndex >= 0) {
      // Update the P-Number in the form data
      this.formData.pNumbers[editingIndex] = {
        ...this.formData.pNumbers[editingIndex],
        title: updatedData.title,
        titles: updatedData.titles,
        descriptions: updatedData.descriptions,
        belugaNumber: updatedData.belugaNumber,
        updateNumber: updatedData.updateNumber,
        publishedInPortal: updatedData.publishedInPortal,
        publishedInUpcoming: updatedData.publishedInUpcoming,
        assignedResources: updatedData.assignedResources,
        placeholderLabel: updatedData.placeholderLabel,
        cooperators: updatedData.cooperators,
        notes: updatedData.notes
      };
      
      // Also update initialData to keep it in sync
      if (this.initialData && this.initialData.pNumbers) {
        this.initialData.pNumbers[editingIndex] = {
          ...this.initialData.pNumbers[editingIndex],
          title: updatedData.title,
          titles: updatedData.titles,
          descriptions: updatedData.descriptions,
          belugaNumber: updatedData.belugaNumber,
          updateNumber: updatedData.updateNumber,
          publishedInPortal: updatedData.publishedInPortal,
          publishedInUpcoming: updatedData.publishedInUpcoming,
          assignedResources: updatedData.assignedResources,
          placeholderLabel: updatedData.placeholderLabel,
          cooperators: updatedData.cooperators,
          notes: updatedData.notes
        };
        
        console.log('🔍 HANDLE P-NUMBER SAVE - Updated initialData:', JSON.stringify(this.initialData.pNumbers[editingIndex], null, 2));
      }
    }
  }

  // Helper methods
  getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  // Time management methods
  hasUnsubmittedTimeAssignments(): boolean {
    return this.formData.staffAssignments.some(assignment => !assignment.isTimeSubmitted);
  }

  submitTimeInput(): void {
    this.timeValidationError = null;
    
    // Validate all unsubmitted assignments
    const unsubmittedAssignments = this.formData.staffAssignments.filter(assignment => !assignment.isTimeSubmitted);
    
    for (const assignment of unsubmittedAssignments) {
      // Check if startAt or endAt is empty or only contains whitespace
      if (!assignment.startAt || assignment.startAt.trim() === '' || 
          !assignment.endAt || assignment.endAt.trim() === '') {
        this.timeValidationError = 'Please fill in both start and end times for all staff assignments';
        return;
      }
      
      // Validate that end time is after start time
      const startTime = assignment.startAt.trim();
      const endTime = assignment.endAt.trim();
      
      if (startTime >= endTime) {
        this.timeValidationError = 'End time must be after start time';
        return;
      }
    }
    
    // Mark all as submitted
    unsubmittedAssignments.forEach(assignment => {
      assignment.isTimeSubmitted = true;
    });
    
    this.timeValidationError = null;
  }

  cancelTimeInput(): void {
    // Remove unsubmitted assignments
    this.formData.staffAssignments = this.formData.staffAssignments.filter(assignment => assignment.isTimeSubmitted);
    this.timeValidationError = null;
  }

  editAssignmentTime(index: number): void {
    const assignment = this.formData.staffAssignments[index];
    if (assignment) {
      assignment.isTimeSubmitted = false;
    }
  }

  // Row selection methods
  selectStaffRow(index: number): void {
    // Disable selection when any assignment is being edited (time input mode)
    const hasUnsubmittedAssignments = this.formData.staffAssignments.some(assignment => !assignment.isTimeSubmitted);
    if (hasUnsubmittedAssignments) {
      return;
    }
    
    this.selectedStaffIndex = this.selectedStaffIndex === index ? null : index;
  }

  // Replace functionality
  onReplaceStaff(): void {
    if (this.selectedStaffIndex === null || this.selectedStaffIndex < 0) {
      return;
    }
    
    // Open resource list modal for replacement
    this.showResourceListModal = true;
  }

  replaceStaffAssignment(index: number, selected: { staff: Staff; role: Role }): void {
    if (index < 0 || index >= this.formData.staffAssignments.length) {
      return;
    }

    // Find the role that matches the staff's role
    const matchingRole = this.roles.length > 0 ? 
      this.roles.find(r => r.label === selected.staff.role) || 
      this.roles.find(r => r.code === selected.staff.role) ||
      this.roles[0] :
      this.defaultRoles.find(r => r.label === selected.staff.role) || 
      this.defaultRoles.find(r => r.code === selected.staff.role) ||
      this.defaultRoles[0];

    // Replace the staff assignment
    this.formData.staffAssignments[index] = {
      ...this.formData.staffAssignments[index],
      staffId: selected.staff.id,
      staffName: selected.staff.name,
      roleId: matchingRole.id,
      roleName: matchingRole.label,
      isTimeSubmitted: false // Reset time submission when replacing
    };

    // Clear selection
    this.selectedStaffIndex = null;
  }

  // Resource List Modal methods
  openResourceListModal(): void {
    this.showResourceListModal = true;
  }

  closeResourceListModal(): void {
    this.showResourceListModal = false;
  }

  onResourceSelected(resource: Resource): void {
    if (this.selectedStaffIndex !== null && this.selectedStaffIndex >= 0) {
      // Convert Resource to Staff format
      const staff: Staff = {
        id: resource.id,
        name: resource.name,
        role: resource.role,
        email: `${resource.name.toLowerCase().replace(/\s+/g, '.')}@ec.europa.eu`,
        avatar: resource.avatar || '',
        active: resource.available
      };

      const role: Role = {
        id: `role-${resource.role.toLowerCase()}`,
        code: resource.role.toUpperCase(),
        label: resource.role,
        isMainRole: false
      };

      this.replaceStaffAssignment(this.selectedStaffIndex, { staff, role });
    }
    this.closeResourceListModal();
  }
}
