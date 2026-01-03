import { Component, HostListener, ViewChild } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NotificationDropdownComponent } from '../notification-dropdown/notification-dropdown.component';
import { LanguageDropdownComponent } from '../language-dropdown/language-dropdown.component';
import { PNumberEditModalComponent, PNumberEditData } from '../p-number-edit-modal/p-number-edit-modal.component';
import { PNumberModalService } from '../../services/p-number-modal.service';
import { DeleteModalService, DeleteModalRequest } from '../../services/delete-modal.service';
import { Staff, Role } from '../staff-autocomplete/staff-autocomplete.component';
import { Subject } from 'rxjs';

// Delete Modal State Interface
interface DeleteModalState {
  showDeleteConfirm: boolean;
  workOrderId?: string;
  onDeleteCallback?: () => void;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NotificationDropdownComponent, LanguageDropdownComponent, PNumberEditModalComponent],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss'
})
export class AppShellComponent {
  isSidebarOpen = true;
  isIconOnlyMode = false;
  unreadNotificationCount = 2;
  isNotificationsOpen = false;
  isLanguageOpen = false;
  currentLanguage = 'EN';
  
  // P-Number Modal Data
  modalData = {
    isOpen: false,
    pNumberData: undefined as PNumberEditData | undefined,
    staff: [] as Staff[],
    roles: [] as Role[]
  };

  // Delete Modal State
  deleteModalState: DeleteModalState = {
    showDeleteConfirm: false
  };

  constructor(
    private pNumberModalService: PNumberModalService,
    private deleteModalService: DeleteModalService
  ) {
    // Subscribe to modal data changes
    this.pNumberModalService.modalData$.subscribe(data => {
      this.modalData = {
        isOpen: data.isOpen,
        pNumberData: data.pNumberData,
        staff: data.staff,
        roles: data.roles
      };
    });

    // Subscribe to delete modal requests
    this.deleteModalService.deleteModal$.subscribe(request => {
      if (request) {
        this.deleteModalState = {
          showDeleteConfirm: true,
          workOrderId: request.workOrderId,
          onDeleteCallback: request.onDeleteCallback
        };
      } else {
        this.deleteModalState = {
          showDeleteConfirm: false
        };
      }
    });
  }

  @ViewChild('notificationDropdown') notificationDropdown?: NotificationDropdownComponent;
  @ViewChild('languageDropdown') languageDropdown?: LanguageDropdownComponent;

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar() {
    this.isSidebarOpen = false;
  }

  toggleIconMode() {
    // Jika sidebar sedang hidden, buka dulu sebelum toggle icon mode
    if (!this.isSidebarOpen) {
      this.isSidebarOpen = true;
    }
    this.isIconOnlyMode = !this.isIconOnlyMode;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const clickedInsideDropdown = this.isClickInsideElement(event);
    
    // Close dropdowns when clicking outside
    if (!clickedInsideDropdown) {
      if (this.notificationDropdown) {
        this.notificationDropdown.closeDropdown();
      }
      if (this.languageDropdown) {
        this.languageDropdown.closeDropdown();
      }
    }
  }

  onNotificationOpen() {
    // Close language dropdown when notification opens
    if (this.languageDropdown) {
      this.languageDropdown.closeDropdown();
    }
  }

  onLanguageOpen() {
    // Close notification dropdown when language opens  
    if (this.notificationDropdown) {
      this.notificationDropdown.closeDropdown();
    }
  }

  private isClickInsideElement(event: MouseEvent): boolean {
    const element = event.target as HTMLElement;
    return element.closest('.notification-dropdown, .language-dropdown') !== null;
  }

  // P-Number Modal Methods
  onPNumberModalClose(): void {
    this.pNumberModalService.closeModal();
  }

  onPNumberModalSave(updatedData: PNumberEditData): void {
    this.pNumberModalService.saveModal(updatedData);
  }

  // Delete Modal Methods - App Level
  cancelDelete(): void {
    this.deleteModalService.hideDeleteConfirm();
  }

  confirmDelete(): void {
    if (this.deleteModalState.onDeleteCallback) {
      this.deleteModalState.onDeleteCallback();
    }
    this.cancelDelete();
  }

  // Notifications data
  notifications = [
    {
      id: 1,
      title: 'New booking request',
      time: '5 minutes ago',
      read: false
    },
    {
      id: 2,
      title: 'Booking confirmed',
      time: '1 hour ago',
      read: false
    },
    {
      id: 3,
      title: 'Meeting reminder',
      time: '2 hours ago',
      read: true
    },
    {
      id: 4,
      title: 'Schedule updated',
      time: '1 day ago',
      read: true
    }
  ];

  // Languages data
  languages = [
    { code: 'EN', name: 'English', flag: '🇺🇸' },
    { code: 'ID', name: 'Bahasa Indonesia', flag: '🇮🇩' },
    { code: 'FR', name: 'Français', flag: '🇫🇷' },
    { code: 'DE', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'ES', name: 'Español', flag: '🇪🇸' },
    { code: 'ZH', name: '中文', flag: '🇨🇳' },
    { code: 'JA', name: '日本語', flag: '🇯🇵' },
    { code: 'AR', name: 'العربية', flag: '🇸🇦' }
  ];

  toggleNotifications(): void {
    this.isNotificationsOpen = !this.isNotificationsOpen;
    if (this.isNotificationsOpen) {
      this.isLanguageOpen = false;
    }
  }

  toggleLanguage(): void {
    this.isLanguageOpen = !this.isLanguageOpen;
    if (this.isLanguageOpen) {
      this.isNotificationsOpen = false;
    }
  }

  toggleLabels(): void {
    this.isIconOnlyMode = !this.isIconOnlyMode;
  }

  showLabels(): boolean {
    return !this.isIconOnlyMode;
  }

  markNotificationAsRead(notificationId: number): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.updateUnreadCount();
    }
  }

  selectLanguage(languageCode: string): void {
    this.currentLanguage = languageCode;
    this.isLanguageOpen = false;
    console.log('Language changed to:', languageCode);
  }

  private updateUnreadCount(): void {
    this.unreadNotificationCount = this.notifications.filter(n => !n.read).length;
  }
}
