import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-bookings-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bookings-page.component.html',
  styleUrl: './bookings-page.component.scss'
})
export class BookingsPageComponent {
  bookings = [
    {
      id: 1,
      title: 'Team Meeting',
      room: 'Conference Room A',
      date: '2024-01-15',
      time: '09:00 - 10:00',
      status: 'confirmed',
      organizer: 'John Doe',
      attendees: 8
    },
    {
      id: 2,
      title: 'Client Presentation',
      room: 'Meeting Room B',
      date: '2024-01-15',
      time: '14:00 - 16:00',
      status: 'pending',
      organizer: 'Jane Smith',
      attendees: 5
    },
    {
      id: 3,
      title: 'Workshop',
      room: 'Training Room',
      date: '2024-01-16',
      time: '10:00 - 12:00',
      status: 'confirmed',
      organizer: 'Mike Johnson',
      attendees: 15
    },
    {
      id: 4,
      title: 'Board Meeting',
      room: 'Executive Room',
      date: '2024-01-17',
      time: '15:00 - 17:00',
      status: 'cancelled',
      organizer: 'Sarah Wilson',
      attendees: 6
    }
  ];

  filters = {
    status: 'all',
    room: 'all',
    dateRange: 'week'
  };

  rooms = [
    { id: 'all', name: 'All Rooms' },
    { id: 'room-a', name: 'Conference Room A' },
    { id: 'room-b', name: 'Meeting Room B' },
    { id: 'training', name: 'Training Room' },
    { id: 'executive', name: 'Executive Room' }
  ];

  onFilterChange(filterType: string, value: string) {
    this.filters[filterType as keyof typeof this.filters] = value;
  }

  getFilteredBookings() {
    return this.bookings.filter(booking => {
      if (this.filters.status !== 'all' && booking.status !== this.filters.status) {
        return false;
      }
      if (this.filters.room !== 'all' && !booking.room.toLowerCase().includes(this.filters.room)) {
        return false;
      }
      return true;
    });
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'confirmed':
        return 'status-confirmed';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  }
}
