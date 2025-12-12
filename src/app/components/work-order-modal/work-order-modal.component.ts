import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface WorkOrderFormData {
  id?: number;
  code: string;
  status: 'draft' | 'pending' | 'confirmed' | 'cancelled';
  genre: string;
  title: string;
  shortTitle: string;
  description: string;
  comment: string;
  startAt: string;
  endAt: string;
  clientId?: number;
  clientName: string;
  commissionerId?: number;
  commissionerName: string;
  internalNotes: string;
  locationId?: number;
  locationName: string;
  roomId?: number;
  roomName: string;
  mainResourceId: string;
  mainResourceType: string;
  // Staff assignments
  staffAssignments: StaffAssignment[];
  // P-Numbers
  pNumbers: PNumberItem[];
}

export interface StaffAssignment {
  id?: number;
  staffId: number;
  staffName: string;
  roleId: number;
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
}

export interface SelectOption {
  id: number | string;
  name: string;
}

@Component({
  selector: 'app-work-order-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './work-order-modal.component.html',
  styleUrl: './work-order-modal.component.scss'
})
export class WorkOrderModalComponent implements OnInit, OnChanges {
  @Input() isOpen = false;
  @Input() workOrderId?: number;
  @Input() initialData?: Partial<WorkOrderFormData>;
  
  // Dropdown options
  @Input() clients: SelectOption[] = [];
  @Input() commissioners: SelectOption[] = [];
  @Input() locations: SelectOption[] = [];
  @Input() rooms: SelectOption[] = [];
  @Input() staff: SelectOption[] = [];
  @Input() roles: SelectOption[] = [];
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<WorkOrderFormData>();
  @Output() delete = new EventEmitter<number>();

  formData: WorkOrderFormData = this.getEmptyForm();
  
  statusOptions = [
    { id: 'draft', name: 'Draft', color: '#9E9E9E' },
    { id: 'pending', name: 'Pending', color: '#FFC107' },
    { id: 'confirmed', name: 'Confirmed', color: '#4CAF50' },
    { id: 'cancelled', name: 'Cancelled', color: '#F44336' }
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

  ngOnInit(): void {
    if (this.initialData) {
      this.formData = { ...this.getEmptyForm(), ...this.initialData };
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData) {
      this.formData = { ...this.getEmptyForm(), ...this.initialData };
    }
    if (changes['isOpen'] && this.isOpen) {
      this.activeSection = 'details';
    }
  }

  private getEmptyForm(): WorkOrderFormData {
    const now = new Date();
    const startAt = this.formatDateTime(now);
    const endAt = this.formatDateTime(new Date(now.getTime() + 2 * 60 * 60 * 1000));
    
    return {
      code: '',
      status: 'draft',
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
      pNumbers: []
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
    this.save.emit(this.formData);
  }

  onDelete(): void {
    if (this.formData.id && confirm('Are you sure you want to delete this work order?')) {
      this.delete.emit(this.formData.id);
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.onClose();
    }
  }

  // Staff management
  addStaffAssignment(): void {
    this.formData.staffAssignments.push({
      staffId: 0,
      staffName: '',
      roleId: 0,
      roleName: 'Photographer',
      isMain: this.formData.staffAssignments.length === 0,
      startAt: this.formData.startAt,
      endAt: this.formData.endAt
    });
  }

  removeStaffAssignment(index: number): void {
    this.formData.staffAssignments.splice(index, 1);
  }

  // P-Number management
  addPNumber(): void {
    this.formData.pNumbers.push({
      code: '',
      title: '',
      isLinked: false
    });
  }

  removePNumber(index: number): void {
    this.formData.pNumbers.splice(index, 1);
  }

  linkToPNumber(index: number): void {
    this.formData.pNumbers[index].isLinked = true;
  }

  getStatusColor(status: string): string {
    const option = this.statusOptions.find(s => s.id === status);
    return option?.color || '#9E9E9E';
  }

  setSection(section: string): void {
    this.activeSection = section;
  }
}
