import { Component, EventEmitter, Output, Input, ViewChild, ElementRef, AfterViewInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

export interface Resource {
  id: string;
  name: string;
  role: string;
  level: number;
  location: string;
  available: boolean;
  avatar?: string;
  bookings?: BookingBlock[];
}

export interface BookingBlock {
  id: string;
  startTime: number;
  endTime: number;
  title: string;
  location: string;
  color?: string;
}

export interface ResourceFilters {
  find: string;
  location: string;
  level: number;
  availableOnly: boolean;
  roles: string[];
  tags: string[];
}

export type ViewMode = 'description' | 'type' | 'category' | 'extended';

@Component({
  selector: 'app-resource-list-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './resource-list-modal.component.html',
  styleUrl: './resource-list-modal.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class ResourceListModalComponent implements AfterViewInit, OnDestroy {
  @ViewChild('scheduleGridContainer') scheduleGridContainer!: ElementRef;
  
  @Input() set isOpen(value: boolean) {
    this._isOpen = value;
    if (value) {
      this.openModal();
    } else {
      this.closeModal();
    }
  }
  
  get isOpen(): boolean {
    return this._isOpen;
  }
  
  protected _isOpen = false;
  @Input() resources: Resource[] = [];
  @Input() availableRoles: string[] = ['Cameramen', 'Photographers', 'Directors', 'Sound Engineers', 'Lighting Technicians'];
  
  @Output() close = new EventEmitter<void>();
  @Output() apply = new EventEmitter<Resource>();
  @Output() manageUsers = new EventEmitter<void>();

  // Modal state
  isModalOpen = false;
  
  // Scroll state for shadow management
  private scrollSubscription?: Subscription;
  hasHorizontalScroll = false;
  
  // Filter state
  filters: ResourceFilters = {
    find: '',
    location: '',
    level: 3,
    availableOnly: true,
    roles: [],
    tags: []
  };

  // View mode
  viewMode: ViewMode = 'description';
  viewModes: { value: ViewMode; label: string }[] = [
    { value: 'description', label: 'By Description' },
    { value: 'type', label: 'By Type' },
    { value: 'category', label: 'By Category' },
    { value: 'extended', label: 'Extended' }
  ];

  // UI state
  selectedResource: Resource | null = null;
  roleDropdownOpen = false;
  tagInput = '';

  // Time slots for schedule grid
  timeSlots = Array.from({ length: 25 }, (_, i) => i.toString().padStart(2, '0'));
  
  // Sample data
  sampleResources: Resource[] = [
    {
      id: '1',
      name: 'Abderrahime Idrissi',
      role: 'Cameramen',
      level: 3,
      location: 'Berlemont, Brussels',
      available: true,
      bookings: [
        {
          id: 'b1',
          startTime: 9,
          endTime: 12,
          title: 'Studio B: Interview',
          location: 'Studio B',
          color: '#3b82f6'
        }
      ]
    },
    {
      id: '2',
      name: 'Brianna Chen',
      role: 'Cameramen',
      level: 2,
      location: 'Berlemont, Brussels',
      available: true,
      bookings: [
        {
          id: 'b2',
          startTime: 14,
          endTime: 17,
          title: 'Studio A: Interior Shoot',
          location: 'Studio A',
          color: '#10b981'
        }
      ]
    },
    {
      id: '3',
      name: 'Diana Wong Dumont',
      role: 'Cameramen',
      level: 3,
      location: 'Berlemont, Brussels',
      available: false,
      bookings: []
    }
  ];

  constructor() {
    this.resources = this.sampleResources;
  }

  ngAfterViewInit(): void {
    this.setupScrollListener();
  }

  ngOnDestroy(): void {
    if (this.scrollSubscription) {
      this.scrollSubscription.unsubscribe();
    }
  }

  // Setup scroll listener for dynamic shadow
  private setupScrollListener(): void {
    // Multiple attempts to ensure DOM is ready
    const attempts = [100, 300, 500, 1000];
    
    attempts.forEach((delay, index) => {
      setTimeout(() => {
        if (this.scheduleGridContainer) {
          const container = this.scheduleGridContainer.nativeElement;
          
          // Check if we can find fixed columns
          const fixedColumns = container.querySelectorAll('.fixed-column');
          
          if (fixedColumns.length > 0) {
            console.log('Found fixed columns:', fixedColumns.length);
            
            // Check initial scroll state
            this.updateScrollState(container);
            
            // Add scroll listener
            container.addEventListener('scroll', () => {
              this.updateScrollState(container);
            });
            
            // Stop trying after successful setup
            return;
          } else {
            console.log('Fixed columns not found, attempt', index + 1);
          }
        }
      }, delay);
    });
  }

  private updateScrollState(container: HTMLElement): void {
    const wasScrolling = this.hasHorizontalScroll;
    this.hasHorizontalScroll = container.scrollLeft > 0;
    
    // Update shadow classes on fixed columns
    this.updateFixedColumnShadows();
  }

  private updateFixedColumnShadows(): void {
    if (!this.scheduleGridContainer) return;
    
    const container = this.scheduleGridContainer.nativeElement;
    const fixedColumns = container.querySelectorAll('.fixed-column');
    
    console.log('Updating shadows for', fixedColumns.length, 'columns, scroll:', this.hasHorizontalScroll);
    
    fixedColumns.forEach((column: Element, index: number) => {
      const element = column as HTMLElement;
      if (this.hasHorizontalScroll) {
        element.style.boxShadow = '2px 0 4px rgba(0, 0, 0, 0.08)';
        console.log('Applied shadow to column', index);
      } else {
        element.style.boxShadow = 'none';
        console.log('Removed shadow from column', index);
      }
    });
  }

  // Modal control
  openModal(): void {
    this.isModalOpen = true;
    document.body.style.overflow = 'hidden';
    // Move modal to body to ensure it covers everything
    setTimeout(() => {
      const modalElement = document.querySelector('.resource-list-modal-overlay');
      if (modalElement && modalElement.parentNode !== document.body) {
        document.body.appendChild(modalElement);
      }
      // Setup scroll listener after modal is fully rendered
      setTimeout(() => {
        this.setupScrollListener();
      }, 200);
    }, 0);
  }

  closeModal(): void {
    this.isModalOpen = false;
    document.body.style.overflow = '';
    this.close.emit();
  }

  // Filter methods
  onFindChange(): void {
    // Filters update local state only
  }

  onLocationChange(): void {
    // Filters update local state only
  }

  onLevelChange(level: number): void {
    this.filters.level = level;
  }

  onAvailableOnlyChange(): void {
    // Filters update local state only
  }

  // Role management
  toggleRoleDropdown(): void {
    this.roleDropdownOpen = !this.roleDropdownOpen;
  }

  addRole(role: string): void {
    if (!this.filters.roles.includes(role)) {
      this.filters.roles.push(role);
    }
    this.roleDropdownOpen = false;
  }

  removeRole(role: string): void {
    const index = this.filters.roles.indexOf(role);
    if (index > -1) {
      this.filters.roles.splice(index, 1);
    }
  }

  // Tags management
  addTags(): void {
    if (this.tagInput.trim()) {
      const newTags = this.tagInput.split(',').map(tag => tag.trim()).filter(tag => tag);
      this.filters.tags = [...new Set([...this.filters.tags, ...newTags])];
      this.tagInput = '';
    }
  }

  removeTag(tag: string): void {
    const index = this.filters.tags.indexOf(tag);
    if (index > -1) {
      this.filters.tags.splice(index, 1);
    }
  }

  // View mode
  setViewMode(mode: ViewMode): void {
    this.viewMode = mode;
  }

  // Resource selection
  selectResource(resource: Resource): void {
    this.selectedResource = resource;
  }

  // Actions
  onManageUsers(): void {
    this.manageUsers.emit();
  }

  onApply(): void {
    if (this.selectedResource) {
      this.apply.emit(this.selectedResource);
    }
    this.closeModal();
  }

  onClose(): void {
    this.closeModal();
  }

  // Helper methods
  parseInt(value: string): number {
    return parseInt(value, 10);
  }

  // Get filtered resources
  getFilteredResources(): Resource[] {
    return this.resources.filter(resource => {
      // Find filter
      if (this.filters.find && !resource.name.toLowerCase().includes(this.filters.find.toLowerCase())) {
        return false;
      }
      
      // Location filter
      if (this.filters.location && !resource.location.toLowerCase().includes(this.filters.location.toLowerCase())) {
        return false;
      }
      
      // Level filter
      if (this.filters.level && resource.level !== this.filters.level) {
        return false;
      }
      
      // Available only filter
      if (this.filters.availableOnly && !resource.available) {
        return false;
      }
      
      // Role filter
      if (this.filters.roles.length > 0 && !this.filters.roles.includes(resource.role)) {
        return false;
      }
      
      // Tags filter (simplified - would need resource.tags in real implementation)
      if (this.filters.tags.length > 0) {
        // This would need actual tags on resources
      }
      
      return true;
    });
  }

  getBookingBlocksForTime(resource: Resource, hour: number): BookingBlock[] {
    if (!resource.bookings) return [];
    return resource.bookings.filter(booking => 
      booking.startTime <= hour && booking.endTime > hour
    );
  }

  getBookingStyle(booking: BookingBlock): object {
    const width = ((booking.endTime - booking.startTime) * 100) + '%';
    const left = (booking.startTime * 100) + '%';
    
    return {
      position: 'absolute',
      left: left,
      width: width,
      height: '24px',
      backgroundColor: booking.color || '#3b82f6',
      borderRadius: '4px',
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px',
      fontSize: '11px',
      color: 'white',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    };
  }
}
