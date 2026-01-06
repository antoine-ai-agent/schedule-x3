import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Service {
  id: string;
  name: string;
  clientId?: string;
}

@Component({
  selector: 'app-service-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './service-autocomplete.component.html',
  styleUrl: './service-autocomplete.component.scss'
})
export class ServiceAutocompleteComponent implements OnInit, OnChanges {
  @ViewChild('searchInput') searchInputElement!: ElementRef;
  
  @Input() servicesList: Service[] = [];
  @Input() placeholder: string = 'Type service name...';
  @Input() existingServiceId?: string; // Currently selected service ID to exclude
  @Input() selectedService?: Service; // Currently selected service for display
  
  @Output() serviceSelected = new EventEmitter<Service>();
  
  searchQuery = '';
  filteredServices: Service[] = [];
  showDropdown = false;
  highlightedIndex = -1;
  dropdownPosition = { top: 0, left: 0, width: 0 };

  ngOnInit(): void {
    console.log('ServiceAutocomplete - servicesList:', this.servicesList);
    this.updateFilteredServices();
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log('ServiceAutocomplete - ngOnChanges:', changes);
    if (changes['selectedService'] && changes['selectedService'].currentValue) {
      this.searchQuery = changes['selectedService'].currentValue.name || '';
    }
    if (changes['servicesList'] || changes['existingServiceId']) {
      this.updateFilteredServices();
    }
  }

  onSearchChange(event: any): void {
    this.searchQuery = event.target.value;
    this.highlightedIndex = -1;
    this.updateFilteredServices();
    this.showDropdown = this.filteredServices.length > 0;
    if (this.showDropdown) {
      this.calculateDropdownPosition();
    }
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.updateFilteredServices();
    this.showDropdown = this.filteredServices.length > 0;
    if (this.showDropdown) {
      this.calculateDropdownPosition();
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (!this.showDropdown) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.highlightedIndex = Math.min(this.highlightedIndex + 1, this.filteredServices.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.highlightedIndex = Math.max(this.highlightedIndex - 1, -1);
        break;
      case 'Enter':
        event.preventDefault();
        if (this.highlightedIndex >= 0) {
          this.selectService(this.filteredServices[this.highlightedIndex]);
        }
        break;
      case 'Escape':
        this.hideDropdown();
        break;
    }
  }

  selectService(service: Service): void {
    console.log('ServiceAutocomplete - selectService:', service);
    this.searchQuery = service.name;
    this.serviceSelected.emit(service);
    this.hideDropdown();
  }

  private updateFilteredServices(): void {
    let filtered = this.servicesList.filter(service => 
      service.id !== this.existingServiceId
    );

    // Filter by search query (service name)
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(service => 
        service.name.toLowerCase().includes(query)
      );
    }

    this.filteredServices = filtered.sort((a, b) => a.name.localeCompare(b.name));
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
    this.updateFilteredServices();
    if (this.filteredServices.length > 0) {
      this.showDropdown = true;
      this.calculateDropdownPosition();
    }
  }

  onBlur(): void {
    // Delay hiding dropdown to allow click events
    setTimeout(() => this.hideDropdown(), 200);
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
}
