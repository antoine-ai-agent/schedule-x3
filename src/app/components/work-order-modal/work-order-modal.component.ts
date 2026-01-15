import { Component, OnInit, OnChanges, Input, Output, EventEmitter, SimpleChanges, ViewChild, ElementRef, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StaffAutocompleteComponent, Staff, Role } from '../staff-autocomplete/staff-autocomplete.component';
import { LocationAutocompleteComponent, Location } from '../location-autocomplete/location-autocomplete.component';
import { CommissionerAutocompleteComponent, Commissioner } from '../commissioner-autocomplete/commissioner-autocomplete.component';
import { RoomAutocompleteComponent, Room } from '../room-autocomplete/room-autocomplete.component';
import { EventStatus, STATUS_CONFIG } from '../../models/resource.model';

export interface WorkOrderFormData {
  id?: string; // UUID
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
  // Staff assignments
  staffAssignments: StaffAssignment[];
  // P-Numbers
  pNumbers: PNumberItem[];
  // Attachments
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
}

export interface PNumberItem {
  id?: number;
  code: string;
  title: string;
  isLinked: boolean;
  // Multi-language support
  titles?: { language: string; text: string }[];
  descriptions?: { language: string; text: string }[];
  belugaNumber?: string;
  updateNumber?: boolean;
  publishedInPortal?: boolean;
  publishedInUpcoming?: boolean;
  assignedResources?: string[];
  // More details properties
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

export interface HistoryEntry {
  time: string;
  name: string;
  update: string;
  by: string;
  note: string;
}

export interface SelectOption {
  id: number | string;
  name: string;
}

@Component({
  selector: 'app-work-order-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, StaffAutocompleteComponent, LocationAutocompleteComponent, CommissionerAutocompleteComponent, RoomAutocompleteComponent],
  templateUrl: './work-order-modal.component.html',
  styleUrl: './work-order-modal.component.scss'
})
export class WorkOrderModalComponent implements OnInit, OnChanges {
  @Input() isOpen = false;
  @Input() workOrderId?: string; // UUID
  @Input() initialData?: Partial<WorkOrderFormData>;
  
  // Dropdown options
  @Input() clients: SelectOption[] = [];
  @Input() commissioners: SelectOption[] = [];
  @Input() locations: any[] = [];
  @Input() rooms: any[] = [];
  @Input() staff: Staff[] = [];
  @Input() roles: Role[] = [];
  @Input() services: any[] = [];
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<WorkOrderFormData>();
  @Output() delete = new EventEmitter<string>();

  formData: WorkOrderFormData = this.getEmptyForm();
  
  // Autocomplete selected objects
  selectedRoom?: Room;
  selectedLocation?: Location;
  selectedCommissioner?: Commissioner;
  
  // Status dropdown state
  isStatusDropdownOpen = false;
  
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

  activeSection = 'details'; // 'details' | 'resources' | 'pnumbers'
  showDeleteConfirm = false;
  
  // Modal Navigation State (Single Modal Pattern)
  modalView = 'workorder'; // 'workorder' | 'pnumber-edit'
  modalTitle = ''; // Dynamic title based on view
  activeTab = 'general'; // 'general' | 'more-details' | 'history'
  
  // P-Number Edit State
  editingPNumberIndex = -1;
  editingPNumber: PNumberItem | null = null;
  
  // Form State for P-Number Edit
  pNumberEditForm = {
    belugaNumber: '',
    updateNumber: false,
    publishedInPortal: false,
    publishedInUpcoming: false,
    titles: [{ language: 'EN', text: '' }],
    descriptions: [{ language: 'EN', text: '' }],
    assignedResources: [] as string[],
    placeholderLabel: '',
    cooperators: [] as Array<{ name: string; roleId: string; roleName: string }>,
    notes: [] as Array<{ language: string; text: string }>
  };
  
  @ViewChild('inputContainer') inputContainer!: ElementRef;

  // Additional state
  resourceSearchInput = '';
  selectedTitleLanguage = 'EN';
  selectedDescriptionLanguage = 'EN';
  filteredResources: Staff[] = [];
  showDropdown = false;
  dropdownStyle: { [key: string]: string } = {};

  // More details tab properties
  availableLanguages = [
    { code: 'INT', selected: true, disabled: false },
    { code: 'EN', selected: true, disabled: false },
    { code: 'FR', selected: false, disabled: true },
    { code: 'DE', selected: false, disabled: false },
    { code: 'IT', selected: false, disabled: false },
    { code: 'ES', selected: false, disabled: false },
    { code: 'EL', selected: false, disabled: false },
    { code: 'PT', selected: false, disabled: false },
    { code: 'NL', selected: false, disabled: false },
    { code: 'DA', selected: false, disabled: false },
    { code: 'FI', selected: false, disabled: false },
    { code: 'SV', selected: false, disabled: false },
    { code: 'CS', selected: false, disabled: false },
    { code: 'ET', selected: false, disabled: false },
    { code: 'LV', selected: false, disabled: false },
    { code: 'LT', selected: false, disabled: false },
    { code: 'HU', selected: false, disabled: false },
    { code: 'MT', selected: false, disabled: false },
    { code: 'PL', selected: false, disabled: false },
    { code: 'SK', selected: false, disabled: false },
    { code: 'SL', selected: false, disabled: false },
    { code: 'BG', selected: false, disabled: false },
    { code: 'RO', selected: false, disabled: false },
    { code: 'GA', selected: false, disabled: false },
    { code: 'HR', selected: false, disabled: false }
  ];

  cooperatorRoles = [
    { id: 'photographer', name: 'Photographer' },
    { id: 'videographer', name: 'Videographer' },
    { id: 'cameraman', name: 'Cameraman' },
    { id: 'director', name: 'Director' },
    { id: 'producer', name: 'Producer' },
    { id: 'sound_engineer', name: 'Sound Engineer' },
    { id: 'lighting_technician', name: 'Lighting Technician' },
    { id: 'video_editor', name: 'Video Editor' },
    { id: 'technical_assistant', name: 'Technical Assistant' },
    { id: 'production_assistant', name: 'Production Assistant' },
    { id: 'journalist', name: 'Journalist' },
    { id: 'translator', name: 'Translator' }
  ];

  noteLanguages = [
    { code: 'EN', name: 'English' },
    { code: 'FR', name: 'French' },
    { code: 'DE', name: 'German' },
    { code: 'ES', name: 'Spanish' }
  ];

  selectedCooperatorRole = '';
  selectedNoteLanguage = '';
  newNoteText = '';

  // Sample history data
  historyEntries: HistoryEntry[] = [
    {
      time: 'Automatic Update on 30/10/2025 - 10:46:30',
      name: 'Previews',
      update: 'Array Updated',
      by: 'VANTAGE',
      note: 'https://api.prd.commavservices.eu/thumbnal1-281535/019ade6c-dd74-716e-8dc2-db9920604912/% (SIZE)'
    },
    {
      time: 'Update on 02/10/2025 - 10:46:01',
      name: 'hls',
      update: 'Field Updated',
      by: 'Fredic D\'HONDT',
      note: 'ECJ ruling in case C-34/24 Stichting Right to Consumer Justice and Stichting App Stores Claims (Area of Freedom, Security and Justice) regarding an abuse of dominant position through sales on an online platform and the territorial jurisdiction'
    },
    {
      time: 'Update on 02/10/2025 - 10:46:00',
      name: 'duration',
      update: 'Field Updated',
      by: '00:00:00',
      note: 'Duration updated to 00:00:19'
    },
    {
      time: 'Update on 02/12/2025 - 00:00:19',
      name: 'Cell value',
      update: 'Field Updated',
      by: '02/12/2025 00:00:19',
      note: 'Cell value modified in spreadsheet'
    },
    {
      time: 'Automatic Update on 01/11/2025 - 15:30:45',
      name: 'Metadata',
      update: 'Array Updated',
      by: 'VANTAGE',
      note: 'https://api.prd.commavservices.eu/metadata-281535/019ade6c-dd74-716e-8dc2-db9920604912/metadata.json'
    }
  ];

  // Sample data for autocomplete (replace with actual data from service)
  availableStaff: Staff[] = [
    { id: 'staff-1', name: 'Nina Paterson', role: 'Photographer', email: 'nina.paterson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=nina', active: true },
    { id: 'staff-2', name: 'Sigrid Johansson', role: 'Photographer', email: 'sigrid.johansson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=sigrid', active: true },
    { id: 'staff-3', name: 'Astrid Lindgren', role: 'Video Editor', email: 'astrid.lindgren@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=astrid', active: true },
    { id: 'staff-4', name: 'Michael Schmidt', role: 'Director', email: 'michael.schmidt@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=michael', active: true },
    { id: 'staff-5', name: 'Cyril Dumont', role: 'Sound Engineer', email: 'cyril.dumont@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=cyril', active: true },
    { id: 'staff-6', name: 'Rochelle', role: 'Videographer', email: 'rochelle@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=rochelle', active: true },
    { id: 'staff-7', name: 'Yang Mao', role: 'Photographer', email: 'yang.mao@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=yangmao', active: true },
    { id: 'staff-8', name: 'Mariana Ionescu', role: 'Cameraman', email: 'mariana.ionescu@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=mariana', active: true },
    { id: 'staff-9', name: 'Pierre Dubois', role: 'Videographer', email: 'pierre.dubois@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=pierre', active: true },
    { id: 'staff-10', name: 'Elena Rodriguez', role: 'Lighting Technician', email: 'elena.rodriguez@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=elena', active: true },
    { id: 'staff-11', name: 'Thomas Anderson', role: 'Producer', email: 'thomas.anderson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=thomas', active: true },
    { id: 'staff-12', name: 'Sophie Laurent', role: 'Technical Assistant', email: 'sophie.laurent@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=sophie', active: true }
  ];

  // Computed property for existing staff assignments
  get existingStaffIds(): string[] {
    return this.formData.staffAssignments.map(sa => sa.staffId);
  }

  ngOnInit(): void {
    console.log('WorkOrderModal ngOnInit - commissioners:', this.commissioners);
    console.log('WorkOrderModal ngOnInit - locations:', this.locations);
    console.log('WorkOrderModal ngOnInit - rooms:', this.rooms);
    // Load saved data from localStorage
    this.loadFromLocalStorage();
    console.log('WorkOrderModal ngOnInit - staff:', this.staff);
    console.log('WorkOrderModal ngOnInit - roles:', this.roles);
    
    if (this.initialData) {
      this.formData = { ...this.getEmptyForm(), ...this.initialData };
    }
    this.syncSelectedWithFormData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData) {
      this.formData = { ...this.getEmptyForm(), ...this.initialData };
      this.syncSelectedWithFormData();
    }
    if (changes['isOpen'] && this.isOpen) {
      // Reset form for new booking (no initialData)
      if (!this.initialData) {
        this.resetForm();
      }
      // Reset modal state
      this.modalView = 'workorder';
      this.modalTitle = '';
      this.activeTab = 'general';
      this.editingPNumberIndex = -1;
      this.editingPNumber = null;
      this.activeSection = 'details';
    }
  }

  resetForm(): void {
    this.formData = this.getEmptyForm();
  }

  private getEmptyForm(): WorkOrderFormData {
    const now = new Date();
    const startAt = this.formatDateTime(now);
    const endAt = this.formatDateTime(new Date(now.getTime() + 2 * 60 * 60 * 1000));
    
    return {
      id: undefined, // Will be set from initialData for existing events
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
      pNumbers: [],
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
    // Reset modal state
    this.modalView = 'workorder';
    this.modalTitle = '';
    this.activeTab = 'general';
    this.editingPNumberIndex = -1;
    this.editingPNumber = null;
    this.isStatusDropdownOpen = false;
    this.close.emit();
  }

  // Status dropdown methods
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

  onSave(): void {
    console.log('Modal onSave - formData:', this.formData);
    console.log('Modal onSave - formData.genre:', this.formData.genre);
    console.log('Modal onSave - formData.clientName:', this.formData.clientName);
    console.log('Modal onSave - formData.id:', this.formData.id);
    console.log('Modal onSave - room data:', { roomId: this.formData.roomId, roomName: this.formData.roomName });
    console.log('Modal onSave - location data:', { locationId: this.formData.locationId, locationName: this.formData.locationName });
    console.log('Modal onSave - commissioner data:', { commissionerId: this.formData.commissionerId, commissionerName: this.formData.commissionerName });
    this.save.emit(this.formData);
  }

  
  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.onClose();
    }
  }

  // Staff management
  addStaffAssignment(): void {
    this.formData.staffAssignments.push({
      staffId: '',
      staffName: '',
      roleId: '',
      roleName: 'Photographer',
      isMain: this.formData.staffAssignments.length === 0,
      startAt: this.formData.startAt,
      endAt: this.formData.endAt
    });
  }

  onStaffSelected(selected: { staff: Staff; role: Role }): void {
    const existingStaffIds = this.formData.staffAssignments.map(sa => sa.staffId);
    
    // Check if staff already assigned
    if (existingStaffIds.includes(selected.staff.id)) {
      return;
    }

    // Add new staff assignment
    this.formData.staffAssignments.push({
      staffId: selected.staff.id,
      staffName: selected.staff.name,
      roleId: selected.role.id,
      roleName: selected.role.label,
      isMain: this.formData.staffAssignments.length === 0,
      startAt: this.formData.startAt,
      endAt: this.formData.endAt
    });
  }

  onResourceSelected(selected: { staff: Staff; role: Role }): void {
    // Add to P-Number assigned resources
    if (this.pNumberEditForm.assignedResources.indexOf(selected.staff.id) === -1) {
      this.pNumberEditForm.assignedResources.push(selected.staff.id);
    }
  }

  // Resource Management Methods
  getResourceName(resourceId: string): string {
    const staff = this.availableStaff.find(s => s.id === resourceId);
    return staff ? staff.name : 'Unknown';
  }

  getStaffAvatarById(resourceId: string): string {
    const staff = this.availableStaff.find(s => s.id === resourceId);
    return staff ? staff.avatar : '';
  }

  onInputChange(): void {
    if (!this.resourceSearchInput.trim()) {
      this.filteredResources = [];
      this.showDropdown = false;
      return;
    }

    const searchTerm = this.resourceSearchInput.toLowerCase();
    this.filteredResources = this.availableStaff.filter(staff => 
      !this.pNumberEditForm.assignedResources.includes(staff.id) &&
      (staff.name.toLowerCase().includes(searchTerm) || 
       staff.role.toLowerCase().includes(searchTerm))
    );
    
    this.showDropdown = this.filteredResources.length > 0;
    
    // Update dropdown position for fixed positioning
    if (this.showDropdown) {
      this.updateDropdownPosition();
    }
  }

  updateDropdownPosition(): void {
    if (this.inputContainer) {
      const rect = this.inputContainer.nativeElement.getBoundingClientRect();
      this.dropdownStyle = {
        position: 'fixed',
        top: `${rect.bottom + 4}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        'z-index': '999999'
      };
    }
  }

  getDropdownStyle(): { [key: string]: string } {
    return this.dropdownStyle;
  }

  addResourceFromInput(): void {
    if (!this.resourceSearchInput.trim()) {
      return;
    }

    // Try to find exact match first
    const searchTerm = this.resourceSearchInput.toLowerCase().trim();
    let matchedStaff = this.availableStaff.find(staff => 
      !this.pNumberEditForm.assignedResources.includes(staff.id) &&
      staff.name.toLowerCase() === searchTerm
    );

    // If no exact match, try partial match
    if (!matchedStaff && this.filteredResources.length > 0) {
      matchedStaff = this.filteredResources[0];
    }

    // Add the resource if found
    if (matchedStaff) {
      this.pNumberEditForm.assignedResources.push(matchedStaff.id);
      this.resourceSearchInput = '';
      this.filteredResources = [];
      this.showDropdown = false;
    }
  }

  selectResource(resource: Staff): void {
    if (!this.pNumberEditForm.assignedResources.includes(resource.id)) {
      this.pNumberEditForm.assignedResources.push(resource.id);
      this.resourceSearchInput = '';
      this.filteredResources = [];
      this.showDropdown = false;
    }
  }

  removeResource(index: number): void {
    this.pNumberEditForm.assignedResources.splice(index, 1);
  }

  hideDropdown(): void {
    // Delay hiding to allow click on dropdown items
    setTimeout(() => {
      this.showDropdown = false;
    }, 200);
  }

  removeStaffAssignment(index: number): void {
    this.formData.staffAssignments.splice(index, 1);
  }

  toggleMainStaff(index: number): void {
    // Toggle the main status of the clicked staff
    const clickedAssignment = this.formData.staffAssignments[index];
    clickedAssignment.isMain = !clickedAssignment.isMain;
    
    // If this staff is now main, make all others not main
    if (clickedAssignment.isMain) {
      this.formData.staffAssignments.forEach((assignment, i) => {
        if (i !== index) {
          assignment.isMain = false;
        }
      });
    }
  }

  setMainStaff(index: number): void {
    this.formData.staffAssignments.forEach((assignment, i) => {
      assignment.isMain = i === index;
    });
  }

  // Helper methods for template
  getStaffById(staffId: string): Staff | undefined {
    return this.staff.find(s => s.id === staffId);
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

  getExistingStaffIds(): string[] {
    return this.formData.staffAssignments.map(sa => sa.staffId);
  }

  // Location and Service management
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

  // Helper method to ensure rooms data is in correct format
  getFormattedRooms(): Room[] {
    return this.rooms.map(room => ({
      id: room.id || room.roomId || '',
      name: room.name || room.roomName || room.displayName || 'Unknown Room'
    }));
  }

  // Helper method to ensure locations data is in correct format
  getFormattedLocations(): Location[] {
    return this.locations.map(location => ({
      id: location.id || location.locationId || '',
      name: location.name || location.locationName || location.displayName || 'Unknown Location',
      address: location.address || location.fullAddress || ''
    }));
  }

  // Helper method to ensure commissioners data is in correct format
  getFormattedCommissioners(): Commissioner[] {
    return this.commissioners.map(commissioner => ({
      id: String(commissioner.id || ''),
      name: commissioner.name || 'Commissioner'
    }));
  }


  // Helper methods for autocomplete selected objects
  getSelectedCommissioner(): Commissioner | undefined {
    if (this.formData.commissionerId && this.formData.commissionerName) {
      return { id: this.formData.commissionerId, name: this.formData.commissionerName };
    }
    return undefined;
  }

  getSelectedRoom(): Room | undefined {
    if (this.formData.roomId && this.formData.roomName) {
      return { id: this.formData.roomId, name: this.formData.roomName };
    }
    return undefined;
  }

  getSelectedLocation(): Location | undefined {
    if (this.formData.locationId && this.formData.locationName) {
      return { id: this.formData.locationId, name: this.formData.locationName, address: '' };
    }
    return undefined;
  }

  // Sync selected properties with formData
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

  clearCommissioner(): void {
    this.formData.commissionerName = '';
    this.formData.commissionerId = '';
    this.selectedCommissioner = undefined;
  }

  clearService(): void {
    this.formData.commissionerName = '';
    this.formData.commissionerId = '';
  }


  changeService(): void {
    this.clearService();
    // Focus will be handled by the autocomplete component
  }

  // P-Number management
  addPNumber(): void {
    const newPNumber = {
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
  
  // Generate next number with 6 digits padding
  const nextNumber = maxNumber + 1;
  return `P-${nextNumber.toString().padStart(6, '0')}`;
}

  removePNumber(index: number): void {
    this.formData.pNumbers.splice(index, 1);
  }

  linkToPNumber(index: number): void {
    this.formData.pNumbers[index].isLinked = true;
  }

  // Modal Navigation Methods (Advanced Implementation)
  editPNumber(index: number): void {
    this.editingPNumberIndex = index;
    this.editingPNumber = { ...this.formData.pNumbers[index] };
    
    // Initialize edit form with current SAVED data
    this.pNumberEditForm = {
      belugaNumber: this.editingPNumber.belugaNumber || this.editingPNumber.code,
      updateNumber: this.editingPNumber.updateNumber || false,
      publishedInPortal: this.editingPNumber.publishedInPortal || false,
      publishedInUpcoming: this.editingPNumber.publishedInUpcoming || false,
      titles: this.editingPNumber.titles || [{ language: 'EN', text: this.editingPNumber.title }],
      descriptions: this.editingPNumber.descriptions || [{ language: 'EN', text: '' }],
      assignedResources: this.editingPNumber.assignedResources || [],
      placeholderLabel: this.editingPNumber.placeholderLabel || '',
      cooperators: this.editingPNumber.cooperators || [],
      notes: this.editingPNumber.notes || []
    };
    
    console.log('Editing P-Number with data:', {
      original: this.editingPNumber,
      form: this.pNumberEditForm
    });
    
    // Switch modal view
    this.modalView = 'pnumber-edit';
    this.modalTitle = 'Edit P-Number';
    this.activeTab = 'general';
  }

  backToWorkOrder(): void {
    this.modalView = 'workorder';
    this.modalTitle = '';
    this.editingPNumberIndex = -1;
    this.editingPNumber = null;
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  // Title and Description Management
  addTitle(): void {
    const availableLanguages = ['EN', 'FR', 'DE', 'ES'];
    const usedLanguages = this.pNumberEditForm.titles.map(t => t.language);
    const nextLanguage = availableLanguages.find(lang => !usedLanguages.includes(lang)) || 'EN';
    
    this.pNumberEditForm.titles.push({
      language: nextLanguage,
      text: ''
    });
    
    // Update selected language to next available
    this.updateSelectedTitleLanguage();
  }

  addTitleWithSelectedLanguage(): void {
    if (this.selectedTitleLanguage && !this.pNumberEditForm.titles.some(t => t.language === this.selectedTitleLanguage)) {
      this.pNumberEditForm.titles.push({
        language: this.selectedTitleLanguage,
        text: ''
      });
      this.updateSelectedTitleLanguage();
    }
  }

  removeTitle(index: number): void {
    if (this.pNumberEditForm.titles.length > 1) {
      this.pNumberEditForm.titles.splice(index, 1);
      this.updateSelectedTitleLanguage();
    }
  }

  addDescription(): void {
    const availableLanguages = ['EN', 'FR', 'DE', 'ES'];
    const usedLanguages = this.pNumberEditForm.descriptions.map(d => d.language);
    const nextLanguage = availableLanguages.find(lang => !usedLanguages.includes(lang)) || 'EN';
    
    this.pNumberEditForm.descriptions.push({
      language: nextLanguage,
      text: ''
    });
    
    // Update selected language to next available
    this.updateSelectedDescriptionLanguage();
  }

  addDescriptionWithSelectedLanguage(): void {
    if (this.selectedDescriptionLanguage && !this.pNumberEditForm.descriptions.some(d => d.language === this.selectedDescriptionLanguage)) {
      this.pNumberEditForm.descriptions.push({
        language: this.selectedDescriptionLanguage,
        text: ''
      });
      this.updateSelectedDescriptionLanguage();
    }
  }

  // Update selected language to next available
  updateSelectedTitleLanguage(): void {
    this.selectedTitleLanguage = this.getDefaultLanguageForTitle();
  }

  updateSelectedDescriptionLanguage(): void {
    this.selectedDescriptionLanguage = this.getDefaultLanguageForDescription();
  }

  removeDescription(index: number): void {
    if (this.pNumberEditForm.descriptions.length > 1) {
      this.pNumberEditForm.descriptions.splice(index, 1);
      this.updateSelectedDescriptionLanguage();
    }
  }

  // Check if language is already used in other title items
  isLanguageUsedInTitle(language: string, currentIndex: number): boolean {
    return this.pNumberEditForm.titles.some((title, index) => 
      title.language === language && index !== currentIndex
    );
  }

  // Check if language is already used in other description items
  isLanguageUsedInDescription(language: string, currentIndex: number): boolean {
    return this.pNumberEditForm.descriptions.some((desc, index) => 
      desc.language === language && index !== currentIndex
    );
  }

  // Get default language for dropdown
  getDefaultLanguageForTitle(): string {
    const availableLanguages = ['EN', 'FR', 'DE', 'ES'];
    const usedLanguages = this.pNumberEditForm.titles.map(t => t.language);
    return availableLanguages.find(lang => !usedLanguages.includes(lang)) || 'EN';
  }

  getDefaultLanguageForDescription(): string {
    const availableLanguages = ['EN', 'FR', 'DE', 'ES'];
    const usedLanguages = this.pNumberEditForm.descriptions.map(d => d.language);
    return availableLanguages.find(lang => !usedLanguages.includes(lang)) || 'EN';
  }

  savePNumberEdit(): void {
    if (this.editingPNumberIndex >= 0 && this.editingPNumber) {
      // Update the P-Number with form data
      this.editingPNumber.title = this.pNumberEditForm.titles[0]?.text || '';
      
      // Create updated P-Number object
      const updatedPNumber = { 
        ...this.editingPNumber,
        title: this.pNumberEditForm.titles[0]?.text || this.editingPNumber.title,
        // Store multi-language data
        titles: this.pNumberEditForm.titles,
        descriptions: this.pNumberEditForm.descriptions,
        belugaNumber: this.pNumberEditForm.belugaNumber,
        updateNumber: this.pNumberEditForm.updateNumber,
        publishedInPortal: this.pNumberEditForm.publishedInPortal,
        publishedInUpcoming: this.pNumberEditForm.publishedInUpcoming,
        assignedResources: this.pNumberEditForm.assignedResources,
        // More details properties
        placeholderLabel: this.pNumberEditForm.placeholderLabel,
        cooperators: this.pNumberEditForm.cooperators,
        notes: this.pNumberEditForm.notes
      };
      
      // Update the main data structure
      this.formData.pNumbers[this.editingPNumberIndex] = updatedPNumber;
      
      // Update the editing reference as well
      this.editingPNumber = updatedPNumber;
      
      // Log the saved data for debugging
      console.log('P-Number data saved:', {
        titles: this.pNumberEditForm.titles,
        descriptions: this.pNumberEditForm.descriptions,
        belugaNumber: this.pNumberEditForm.belugaNumber,
        updateNumber: this.pNumberEditForm.updateNumber,
        publishedInPortal: this.pNumberEditForm.publishedInPortal,
        publishedInUpcoming: this.pNumberEditForm.publishedInUpcoming,
        assignedResources: this.pNumberEditForm.assignedResources,
        placeholderLabel: this.pNumberEditForm.placeholderLabel,
        cooperators: this.pNumberEditForm.cooperators,
        notes: this.pNumberEditForm.notes
      });

      // TODO: Add database integration here
      // Example: this.pNumberService.updatePNumber(this.formData.pNumbers[this.editingPNumberIndex])
      //   .subscribe(response => {
      //     console.log('P-Number updated in database:', response);
      //     // Show success message
      //     this.showSuccessMessage('P-Number updated successfully');
      //   });
      
      // For now, simulate successful save with local storage
      this.saveToLocalStorage();
      
      // Show success feedback
      this.showSaveSuccess();
    }
    
    // Return to work order view
    this.backToWorkOrder();
  }

  saveToLocalStorage(): void {
    // Save form data to localStorage for persistence
    try {
      const formDataToSave = {
        ...this.formData,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem('workOrderFormData', JSON.stringify(formDataToSave));
      console.log('Data saved to localStorage');
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  loadFromLocalStorage(): void {
    // Load form data from localStorage
    try {
      const savedData = localStorage.getItem('workOrderFormData');
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        this.formData = { ...this.formData, ...parsedData };
        console.log('Data loaded from localStorage');
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  }

  showSaveSuccess(): void {
    // Show visual feedback for successful save
    console.log('✅ P-Number saved successfully!');
    // You could also add a toast notification here
  }

  cancelPNumberEdit(): void {
    this.backToWorkOrder();
  }

  // Language selection methods
  selectCommonLanguages(): void {
    this.availableLanguages.forEach(lang => {
      if (['INT', 'EN', 'FR', 'DE'].includes(lang.code) && !lang.disabled) {
        lang.selected = true;
      }
    });
  }

  selectAllEULanguages(): void {
    this.availableLanguages.forEach(lang => {
      if (!lang.disabled) {
        lang.selected = true;
      }
    });
  }

  clearAllLanguages(): void {
    this.availableLanguages.forEach(lang => {
      if (!lang.disabled) {
        lang.selected = false;
      }
    });
  }

  onLanguageSelectionChange(): void {
    // Handle language selection changes
    console.log('Selected languages:', this.availableLanguages.filter(l => l.selected));
  }

  // Cooperators methods
  onCooperatorSelected(selected: { staff: Staff; role: Role }): void {
    if (!this.selectedCooperatorRole) {
      return;
    }

    const role = this.cooperatorRoles.find(r => r.id === this.selectedCooperatorRole);
    if (role) {
      this.pNumberEditForm.cooperators.push({
        name: selected.staff.name,
        roleId: role.id,
        roleName: role.name
      });
    }
  }

  onCooperatorRoleChange(): void {
    // Clear any existing selections when role changes
    // This could be expanded to reset the staff autocomplete
  }

  getAssignedCooperatorIds(): string[] {
    // Return array of already assigned cooperator staff IDs
    // For now, return empty array as we don't track staff IDs in cooperators
    return [];
  }

  removeCooperator(index: number): void {
    this.pNumberEditForm.cooperators.splice(index, 1);
  }

  // Notes methods
  addNote(): void {
    if (this.selectedNoteLanguage && this.newNoteText.trim()) {
      this.pNumberEditForm.notes.push({
        language: this.selectedNoteLanguage,
        text: this.newNoteText.trim()
      });
      this.newNoteText = '';
      this.selectedNoteLanguage = '';
    }
  }

  removeNote(index: number): void {
    this.pNumberEditForm.notes.splice(index, 1);
  }

  // Attachment management
  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Check if file is a document
        if (this.isDocumentFile(file)) {
          const attachment: AttachmentItem = {
            id: undefined, // Will be set after upload
            fileName: file.name,
            url: '', // Will be set after upload
            fileSize: file.size,
            fileType: file.type
          };
          
          this.formData.attachments.push(attachment);
          
          // Upload file to storage (implement this)
          this.uploadFile(file, attachment);
        } else {
          alert('Only document files are allowed (PDF, DOC, DOCX, TXT, etc.)');
        }
      }
    }
    
    // Clear input
    event.target.value = '';
  }

  removeAttachment(index: number): void {
    if (index >= 0 && index < this.formData.attachments.length) {
      const attachment = this.formData.attachments[index];
      
      // Remove from storage if uploaded
      if (attachment.id) {
        this.deleteFile(attachment.id);
      }
      
      // Remove from array
      this.formData.attachments.splice(index, 1);
    }
  }

  private isDocumentFile(file: File): boolean {
    const documentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif'
    ];
    
    return documentTypes.includes(file.type) || file.type.startsWith('image/');
  }

  private async uploadFile(file: File, attachment: AttachmentItem): Promise<void> {
    try {
      // Implement file upload logic here
      // This should upload to your storage service (Supabase, etc.)
      console.log('Uploading file:', file.name);
      
      // Example implementation:
      // const result = await this.supabaseService.uploadFile(file);
      // attachment.id = result.id;
      // attachment.url = result.url;
      
    } catch (error) {
      console.error('Error uploading file:', error);
      // Remove attachment if upload fails
      const index = this.formData.attachments.indexOf(attachment);
      if (index > -1) {
        this.formData.attachments.splice(index, 1);
      }
    }
  }

  private async deleteFile(fileId: string): Promise<void> {
    try {
      // Implement file deletion logic here
      console.log('Deleting file:', fileId);
      
      // Example implementation:
      // await this.supabaseService.deleteFile(fileId);
      
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getFileTypeLabel(fileType: string): string {
    if (fileType.includes('pdf')) return 'PDF';
    if (fileType.includes('word') || fileType.includes('document')) return 'DOC';
    if (fileType.includes('sheet') || fileType.includes('excel')) return 'XLS';
    if (fileType.includes('presentation') || fileType.includes('powerpoint')) return 'PPT';
    if (fileType.includes('text')) return 'TXT';
    return 'DOC';
  }

  getStatusColor(status: string): string {
    const option = this.statusOptions.find(s => s.id === status);
    return option?.color || '#9E9E9E';
  }

  setSection(section: string): void {
    this.activeSection = section;
  }
  
  // Delete confirmation
  confirmDelete(): void {
    this.showDeleteConfirm = true;
  }
  
  cancelDelete(): void {
    this.showDeleteConfirm = false;
  }
  
  onDelete(): void {
    if (this.workOrderId) {
      this.delete.emit(this.workOrderId);
    }
    this.showDeleteConfirm = false;
  }
}
