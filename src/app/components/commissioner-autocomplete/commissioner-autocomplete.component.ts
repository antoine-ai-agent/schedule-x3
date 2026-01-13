import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Commissioner {
  id: string;
  name: string;
  portfolio?: string;
}

@Component({
  selector: 'app-commissioner-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commissioner-autocomplete.component.html',
  styleUrl: './commissioner-autocomplete.component.scss'
})
export class CommissionerAutocompleteComponent implements OnInit, OnChanges {
  @ViewChild('searchInput') searchInputElement!: ElementRef;
  
  @Input() commissionersList: Commissioner[] = [];
  @Input() placeholder: string = 'Type commissioner name...';
  @Input() selectedCommissioner?: Commissioner;
  
  @Output() commissionerSelected = new EventEmitter<Commissioner>();
  
  searchQuery = '';
  filteredCommissioners: Commissioner[] = [];
  showDropdown = false;
  highlightedIndex = -1;
  dropdownPosition = { top: 0, left: 0, width: 0 };

  ngOnInit(): void {
    this.updateFilteredCommissioners();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedCommissioner'] && changes['selectedCommissioner'].currentValue) {
      this.searchQuery = changes['selectedCommissioner'].currentValue.name || '';
    }
    if (changes['commissionersList']) {
      this.updateFilteredCommissioners();
    }
  }

  onSearchChange(event: any): void {
    this.searchQuery = event.target.value;
    this.updateFilteredCommissioners();
    this.showDropdown = true;
    this.calculateDropdownPosition();
  }

  onFocus(): void {
    this.updateFilteredCommissioners();
    this.showDropdown = this.filteredCommissioners.length > 0;
    if (this.showDropdown) {
      this.calculateDropdownPosition();
    }
  }

  onBlur(): void {
    setTimeout(() => {
      this.showDropdown = false;
      this.highlightedIndex = -1;
    }, 200);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (!this.showDropdown) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.highlightedIndex = Math.min(this.highlightedIndex + 1, this.filteredCommissioners.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.highlightedIndex = Math.max(this.highlightedIndex - 1, -1);
        break;
      case 'Enter':
        event.preventDefault();
        if (this.highlightedIndex >= 0) {
          this.selectCommissioner(this.filteredCommissioners[this.highlightedIndex]);
        }
        break;
      case 'Escape':
        this.showDropdown = false;
        this.highlightedIndex = -1;
        break;
    }
  }

  selectCommissioner(commissioner: Commissioner): void {
    this.searchQuery = commissioner.name;
    this.commissionerSelected.emit(commissioner);
    this.showDropdown = false;
    this.highlightedIndex = -1;
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.updateFilteredCommissioners();
    this.showDropdown = this.filteredCommissioners.length > 0;
    if (this.showDropdown) {
      this.calculateDropdownPosition();
    }
  }

  private updateFilteredCommissioners(): void {
    if (!this.commissionersList || this.commissionersList.length === 0) {
      this.filteredCommissioners = [];
      return;
    }

    let filtered = [...this.commissionersList];

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(commissioner => 
        commissioner.name.toLowerCase().includes(query)
      );
    }

    this.filteredCommissioners = filtered.sort((a, b) => a.name.localeCompare(b.name));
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
