import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Room {
  id: string;
  name: string;
}

@Component({
  selector: 'app-room-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './room-autocomplete.component.html',
  styleUrl: './room-autocomplete.component.scss'
})
export class RoomAutocompleteComponent implements OnInit, OnChanges {
  @ViewChild('searchInput') searchInputElement!: ElementRef;
  
  @Input() roomsList: Room[] = [];
  @Input() placeholder: string = 'Type room name...';
  @Input() selectedRoom?: Room;
  
  @Output() roomSelected = new EventEmitter<Room>();
  
  searchQuery = '';
  filteredRooms: Room[] = [];
  showDropdown = false;
  highlightedIndex = -1;
  dropdownPosition = { top: 0, left: 0, width: 0 };

  ngOnInit(): void {
    this.updateFilteredRooms();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedRoom'] && changes['selectedRoom'].currentValue) {
      this.searchQuery = changes['selectedRoom'].currentValue.name || '';
    }
    if (changes['roomsList']) {
      this.updateFilteredRooms();
    }
  }

  onSearchChange(event: any): void {
    this.searchQuery = event.target.value;
    this.updateFilteredRooms();
    this.showDropdown = true;
    this.calculateDropdownPosition();
  }

  onFocus(): void {
    this.updateFilteredRooms();
    this.showDropdown = this.filteredRooms.length > 0;
    if (this.showDropdown) {
      this.calculateDropdownPosition();
    }
  }

  onBlur(): void {
    setTimeout(() => {
      this.hideDropdown();
    }, 200);
  }

  hideDropdown(): void {
    this.showDropdown = false;
    this.highlightedIndex = -1;
  }

  onKeyDown(event: KeyboardEvent): void {
    if (!this.showDropdown) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.highlightedIndex = Math.min(this.highlightedIndex + 1, this.filteredRooms.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.highlightedIndex = Math.max(this.highlightedIndex - 1, -1);
        break;
      case 'Enter':
        event.preventDefault();
        if (this.highlightedIndex >= 0) {
          this.selectRoom(this.filteredRooms[this.highlightedIndex]);
        }
        break;
      case 'Escape':
        this.showDropdown = false;
        this.highlightedIndex = -1;
        break;
    }
  }

  selectRoom(room: Room): void {
    this.searchQuery = room.name;
    this.roomSelected.emit(room);
    this.showDropdown = false;
    this.highlightedIndex = -1;
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.updateFilteredRooms();
    this.showDropdown = this.filteredRooms.length > 0;
    if (this.showDropdown) {
      this.calculateDropdownPosition();
    }
  }

  private updateFilteredRooms(): void {
    if (!this.roomsList || this.roomsList.length === 0) {
      this.filteredRooms = [];
      return;
    }

    let filtered = [...this.roomsList];

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(room => 
        room.name.toLowerCase().includes(query)
      );
    }

    this.filteredRooms = filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  private calculateDropdownPosition(): void {
    if (this.searchInputElement) {
      const rect = this.searchInputElement.nativeElement.getBoundingClientRect();
      const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      
      this.dropdownPosition = {
        top: rect.bottom + scrollY,
        left: rect.left + scrollX,
        width: Math.max(rect.width, 320)
      };
    }
  }
}
