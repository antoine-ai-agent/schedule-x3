import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss'
})
export class DashboardPageComponent {
  stats = [
    { label: 'Total Bookings', value: 156, change: '+12%', positive: true },
    { label: 'Active Resources', value: 24, change: '+3', positive: true },
    { label: 'Pending Reports', value: 8, change: '-2', positive: true },
    { label: 'System Health', value: '98%', change: '+1%', positive: true }
  ];

  recentActivities = [
    { id: 1, type: 'booking', description: 'New booking for Conference Room A', time: '2 mins ago', status: 'success' },
    { id: 2, type: 'resource', description: 'Resource Projector updated', time: '15 mins ago', status: 'info' },
    { id: 3, type: 'report', description: 'Weekly report generated', time: '1 hour ago', status: 'success' },
    { id: 4, type: 'system', description: 'System maintenance completed', time: '2 hours ago', status: 'warning' }
  ];

  quickActions = [
    { icon: 'calendar', label: 'New Booking', route: '/calendar' },
    { icon: 'document', label: 'Generate Report', route: '/reports' },
    { icon: 'settings', label: 'Manage Resources', route: '/resources' },
    { icon: 'user', label: 'User Settings', route: '/settings' }
  ];
}
