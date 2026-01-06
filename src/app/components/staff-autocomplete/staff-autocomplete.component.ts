import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ElementRef, ViewChild, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Staff {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar: string;
  active: boolean;
}

export interface Role {
  id: string;
  code: string;
  label: string;
  isMainRole: boolean;
}

@Component({
  selector: 'app-staff-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './staff-autocomplete.component.html',
  styleUrl: './staff-autocomplete.component.scss'
})
export class StaffAutocompleteComponent implements OnInit, OnChanges {
  @ViewChild('dropdown') dropdownElement!: ElementRef;
  @ViewChild('searchInput') searchInputElement!: ElementRef;
  
  @Input() staffList: Staff[] = [];
  @Input() placeholder: string = 'Type staff name...';
  @Input() existingAssignments: string[] = []; // Array of staff IDs to exclude
  
  @Output() staffSelected = new EventEmitter<{ staff: Staff; role: Role }>();
  
  searchQuery = '';
  filteredStaff: Staff[] = [];
  showDropdown = false;
  highlightedIndex = -1;
  dropdownPosition = { top: 0, left: 0, width: 0 };

  ngOnInit(): void {
    this.updateFilteredStaff();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['staffList'] || changes['existingAssignments']) {
      this.updateFilteredStaff();
    }
  }

  onSearchChange(event: any): void {
    this.searchQuery = event.target.value;
    this.highlightedIndex = -1;
    this.updateFilteredStaff();
    this.showDropdown = this.filteredStaff.length > 0;
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.updateFilteredStaff();
    this.showDropdown = this.filteredStaff.length > 0;
  }

  onKeyDown(event: KeyboardEvent): void {
    if (!this.showDropdown) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.highlightedIndex = Math.min(this.highlightedIndex + 1, this.filteredStaff.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.highlightedIndex = Math.max(this.highlightedIndex - 1, 0);
        break;
      case 'Enter':
        event.preventDefault();
        if (this.highlightedIndex >= 0) {
          this.selectStaff(this.filteredStaff[this.highlightedIndex]);
        }
        break;
      case 'Escape':
        this.hideDropdown();
        break;
    }
  }

  selectStaff(staff: Staff): void {
    // Create role from staff's current role
    const staffRole: Role = {
      id: staff.role.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, ''),
      code: staff.role.toUpperCase().replace(/\s+/g, '_'),
      label: staff.role,
      isMainRole: false
    };

    this.staffSelected.emit({ staff, role: staffRole });
    this.reset();
  }

  // Helper method to get reliable avatar URL
  getAvatarUrl(staff: Staff): string {
    if (staff.avatar && staff.avatar.trim() !== '') {
      return staff.avatar;
    }
    
    // Generate consistent avatar based on staff name
    const seed = staff.name.replace(/\s+/g, '').toLowerCase();
    return `https://picsum.photos/seed/${seed}/100/100.jpg`;
  }

  private updateFilteredStaff(): void {
    let filtered = this.staffList.filter(staff => 
      staff.active && !this.existingAssignments.includes(staff.id)
    );

    // Filter by search query (name or role)
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(staff => 
        staff.name.toLowerCase().includes(query) ||
        staff.role.toLowerCase().includes(query)
      );
    }

    this.filteredStaff = filtered.sort((a, b) => a.name.localeCompare(b.name));
    this.calculateDropdownPosition();
  }

  private calculateDropdownPosition(): void {
    if (this.searchInputElement) {
      const rect = this.searchInputElement.nativeElement.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const dropdownHeight = 300; // max-height from CSS
      const topSpace = rect.bottom;
      const bottomSpace = viewportHeight - rect.top;
      
      let top = rect.bottom + window.scrollY;
      
      // If dropdown would go below viewport, position above input
      if (topSpace + dropdownHeight > viewportHeight && bottomSpace > dropdownHeight) {
        top = rect.top + window.scrollY - dropdownHeight;
      }
      
      this.dropdownPosition = {
        top: top,
        left: rect.left + window.scrollX,
        width: Math.max(rect.width, 320) // Ensure minimum width
      };
    }
  }

  hideDropdown(): void {
    this.showDropdown = false;
    this.highlightedIndex = -1;
  }

  reset(): void {
    this.searchQuery = '';
    this.hideDropdown();
  }

  onFocus(): void {
    this.updateFilteredStaff();
    if (this.filteredStaff.length > 0) {
      this.showDropdown = true;
    }
  }

  onBlur(): void {
    // Delay hiding dropdown to allow click events
    setTimeout(() => this.hideDropdown(), 200);
  }
}
