import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Location {
  id: string;
  name: string;
  address: string;
}

@Component({
  selector: 'app-location-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './location-autocomplete.component.html',
  styleUrl: './location-autocomplete.component.scss'
})
export class LocationAutocompleteComponent implements OnInit, OnChanges {
  @ViewChild('searchInput') searchInputElement!: ElementRef;
  
  @Input() locationsList: Location[] = [];
  @Input() placeholder: string = 'Type location name...';
  @Input() selectedLocation?: Location;
  
  @Output() locationSelected = new EventEmitter<Location>();
  
  searchQuery = '';
  filteredLocations: Location[] = [];
  showDropdown = false;
  highlightedIndex = -1;
  dropdownPosition = { top: 0, left: 0, width: 0 };

  ngOnInit(): void {
    this.updateFilteredLocations();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedLocation'] && changes['selectedLocation'].currentValue) {
      this.searchQuery = changes['selectedLocation'].currentValue.name || '';
    }
    if (changes['locationsList']) {
      this.updateFilteredLocations();
    }
  }

  onSearchChange(event: any): void {
    this.searchQuery = event.target.value;
    this.updateFilteredLocations();
    this.showDropdown = true;
    this.calculateDropdownPosition();
  }

  onFocus(): void {
    this.updateFilteredLocations();
    this.showDropdown = this.filteredLocations.length > 0;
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
        this.highlightedIndex = Math.min(this.highlightedIndex + 1, this.filteredLocations.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.highlightedIndex = Math.max(this.highlightedIndex - 1, -1);
        break;
      case 'Enter':
        event.preventDefault();
        if (this.highlightedIndex >= 0) {
          this.selectLocation(this.filteredLocations[this.highlightedIndex]);
        }
        break;
      case 'Escape':
        this.showDropdown = false;
        this.highlightedIndex = -1;
        break;
    }
  }

  selectLocation(location: Location): void {
    this.searchQuery = location.name;
    this.locationSelected.emit(location);
    this.showDropdown = false;
    this.highlightedIndex = -1;
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.updateFilteredLocations();
    this.showDropdown = this.filteredLocations.length > 0;
    if (this.showDropdown) {
      this.calculateDropdownPosition();
    }
  }

  private updateFilteredLocations(): void {
    if (!this.locationsList || this.locationsList.length === 0) {
      this.filteredLocations = [];
      return;
    }

    let filtered = [...this.locationsList];

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(location => 
        location.name.toLowerCase().includes(query) ||
        location.address.toLowerCase().includes(query)
      );
    }

    this.filteredLocations = filtered.sort((a, b) => a.name.localeCompare(b.name));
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
