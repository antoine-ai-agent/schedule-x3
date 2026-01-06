import { Component, Output, EventEmitter, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notification-dropdown',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-dropdown.component.html',
  styleUrl: './notification-dropdown.component.scss'
})
export class NotificationDropdownComponent implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);
  private subscription?: Subscription;
  
  isOpen = false;
  @Output() dropdownOpen = new EventEmitter<void>();
  
  notifications = [
    {
      id: 1,
      title: 'New booking request',
      message: 'Meeting room A1 requested for tomorrow',
      time: '5 minutes ago',
      read: false,
      type: 'booking'
    },
    {
      id: 2,
      title: 'Booking confirmed',
      message: 'Your booking for Conference Room has been confirmed',
      time: '1 hour ago',
      read: false,
      type: 'success'
    },
    {
      id: 3,
      title: 'Reminder',
      message: 'Meeting in Room B2 starts in 30 minutes',
      time: '2 hours ago',
      read: true,
      type: 'reminder'
    }
  ];

  ngOnInit() {
    this.subscription = this.notificationService.notification$.subscribe(notification => {
      this.addNotification(notification.title, notification.message, notification.type);
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  toggleDropdown() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.dropdownOpen.emit();
    }
  }

  markAsRead(notificationId: number) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
  }

  markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
  }

  get unreadCount() {
    return this.notifications.filter(n => !n.read).length;
  }

  closeDropdown() {
    this.isOpen = false;
  }

  addNotification(title: string, message: string, type: 'booking' | 'success' | 'reminder' = 'booking') {
    const newNotification = {
      id: Date.now(),
      title,
      message,
      time: 'Just now',
      read: false,
      type
    };
    this.notifications.unshift(newNotification);
  }
}
