import { Component, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StaffAutocompleteComponent, Staff, Role } from '../staff-autocomplete/staff-autocomplete.component';

export interface PNumberEditData {
  id?: string;  // Changed from number to string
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

export interface HistoryEntry {
  time: string;
  name: string;
  update: string;
  by: string;
  note: string;
}

@Component({
  selector: 'app-p-number-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './p-number-edit-modal.component.html',
  styleUrl: './p-number-edit-modal.component.scss'
})
export class PNumberEditModalComponent {
  @Input() isOpen = false;
  @Input() pNumberData?: PNumberEditData;
  @Input() staff: Staff[] = [];
  @Input() roles: Role[] = [];
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<PNumberEditData>();

  activeTab = 'general'; // 'general' | 'more-details' | 'history'
  
  // Form State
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

  // Resource management
  resourceSearchInput = '';
  selectedTitleLanguage = 'EN';
  selectedDescriptionLanguage = 'EN';
  filteredResources: Staff[] = [];
  showDropdown = false;
  dropdownStyle: { [key: string]: string } = {};

  // More details data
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

  // Sample staff data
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

  ngOnChanges(): void {
    if (this.pNumberData) {
      this.initializeForm(this.pNumberData);
    }
  }

  private initializeForm(data: PNumberEditData): void {
    console.log('🔍 MODAL INITIALIZE - Raw data from database:', JSON.stringify(data, null, 2));
    
    this.pNumberEditForm = {
      belugaNumber: data.belugaNumber || data.code,
      updateNumber: data.updateNumber || false,
      publishedInPortal: data.publishedInPortal || false,
      publishedInUpcoming: data.publishedInUpcoming || false,
      titles: data.titles || [{ language: 'EN', text: data.title }],
      descriptions: data.descriptions || [{ language: 'EN', text: '' }],
      assignedResources: data.assignedResources || [],
      placeholderLabel: data.placeholderLabel || '',
      cooperators: data.cooperators || [],
      notes: data.notes || []
    };
    
    console.log('🔍 MODAL INITIALIZE - Form data after processing:', JSON.stringify(this.pNumberEditForm, null, 2));
  }

  onClose(): void {
    this.close.emit();
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  // General Tab Methods
  addTitle(): void {
    const availableLanguages = ['EN', 'FR', 'DE', 'ES'];
    const usedLanguages = this.pNumberEditForm.titles.map(t => t.language);
    const nextLanguage = availableLanguages.find(lang => !usedLanguages.includes(lang)) || 'EN';
    
    this.pNumberEditForm.titles.push({
      language: nextLanguage,
      text: ''
    });
    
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

  removeDescription(index: number): void {
    if (this.pNumberEditForm.descriptions.length > 1) {
      this.pNumberEditForm.descriptions.splice(index, 1);
      this.updateSelectedDescriptionLanguage();
    }
  }

  updateSelectedTitleLanguage(): void {
    this.selectedTitleLanguage = this.getDefaultLanguageForTitle();
  }

  updateSelectedDescriptionLanguage(): void {
    this.selectedDescriptionLanguage = this.getDefaultLanguageForDescription();
  }

  isLanguageUsedInTitle(language: string, currentIndex: number): boolean {
    return this.pNumberEditForm.titles.some((title, index) => 
      title.language === language && index !== currentIndex
    );
  }

  isLanguageUsedInDescription(language: string, currentIndex: number): boolean {
    return this.pNumberEditForm.descriptions.some((desc, index) => 
      desc.language === language && index !== currentIndex
    );
  }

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
    return {
      ...this.dropdownStyle,
      'z-index': '10000'
    };
  }

  addResourceFromInput(): void {
    if (!this.resourceSearchInput.trim()) {
      return;
    }

    const searchTerm = this.resourceSearchInput.toLowerCase().trim();
    let matchedStaff = this.availableStaff.find(staff => 
      !this.pNumberEditForm.assignedResources.includes(staff.id) &&
      staff.name.toLowerCase() === searchTerm
    );

    if (!matchedStaff && this.filteredResources.length > 0) {
      matchedStaff = this.filteredResources[0];
    }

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
    setTimeout(() => {
      this.showDropdown = false;
    }, 200);
  }

  // More Details Tab Methods
  onLanguageSelectionChange(): void {
    // Handle language selection changes
  }

  selectCommonLanguages(): void {
    this.availableLanguages.forEach(lang => {
      if (['INT', 'EN', 'FR', 'DE'].includes(lang.code)) {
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

  onCooperatorRoleChange(): void {
    // Handle cooperator role change
  }

  onCooperatorSelected(selected: { staff: Staff; role: Role }): void {
    const existingIds = this.getAssignedCooperatorIds();
    
    if (existingIds.includes(selected.staff.id)) {
      return;
    }

    this.pNumberEditForm.cooperators.push({
      name: selected.staff.name,
      roleId: selected.role.id,
      roleName: selected.role.label
    });
  }

  getAssignedCooperatorIds(): string[] {
    return this.pNumberEditForm.cooperators.map(c => c.name);
  }

  removeCooperator(index: number): void {
    this.pNumberEditForm.cooperators.splice(index, 1);
  }

  // Save and Cancel Methods
  onSave(): void {
    const updatedData: PNumberEditData = {
      id: this.pNumberData?.id,
      code: this.pNumberData?.code || '',
      title: this.pNumberEditForm.titles[0]?.text || this.pNumberData?.title || '',
      titles: this.pNumberEditForm.titles,
      descriptions: this.pNumberEditForm.descriptions,
      belugaNumber: this.pNumberEditForm.belugaNumber,
      updateNumber: this.pNumberEditForm.updateNumber,
      publishedInPortal: this.pNumberEditForm.publishedInPortal,
      publishedInUpcoming: this.pNumberEditForm.publishedInUpcoming,
      assignedResources: this.pNumberEditForm.assignedResources,
      placeholderLabel: this.pNumberEditForm.placeholderLabel,
      cooperators: this.pNumberEditForm.cooperators,
      notes: this.pNumberEditForm.notes,
      isLinked: this.pNumberData?.isLinked || false
    };

    this.save.emit(updatedData);
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.onClose();
    }
  }
}
