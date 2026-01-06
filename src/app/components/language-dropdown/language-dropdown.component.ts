import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-language-dropdown',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './language-dropdown.component.html',
  styleUrl: './language-dropdown.component.scss'
})
export class LanguageDropdownComponent {
  isOpen = false;
  @Output() dropdownOpen = new EventEmitter<void>();
  currentLanguage = 'en';
  
  languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' }
  ];

  get currentLanguageData() {
    return this.languages.find(lang => lang.code === this.currentLanguage) || this.languages[0];
  }

  toggleDropdown() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.dropdownOpen.emit();
    }
  }

  selectLanguage(languageCode: string) {
    this.currentLanguage = languageCode;
    this.isOpen = false;
    // Here you would typically implement language switching logic
    console.log('Language changed to:', languageCode);
  }

  closeDropdown() {
    this.isOpen = false;
  }
}
