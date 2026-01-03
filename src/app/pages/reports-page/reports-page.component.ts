import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports-page.component.html',
  styleUrl: './reports-page.component.scss'
})
export class ReportsPageComponent {
  reports = [
    {
      id: 1,
      name: 'Weekly Booking Summary',
      type: 'weekly',
      description: 'Comprehensive overview of all bookings for the current week',
      lastGenerated: '2024-01-15',
      status: 'ready',
      format: 'PDF',
      size: '2.4 MB'
    },
    {
      id: 2,
      name: 'Resource Utilization',
      type: 'monthly',
      description: 'Analysis of resource usage patterns and efficiency',
      lastGenerated: '2024-01-14',
      status: 'ready',
      format: 'Excel',
      size: '1.8 MB'
    },
    {
      id: 3,
      name: 'User Activity Report',
      type: 'monthly',
      description: 'Detailed breakdown of user booking patterns',
      lastGenerated: '2024-01-13',
      status: 'generating',
      format: 'PDF',
      size: '3.1 MB'
    },
    {
      id: 4,
      name: 'Annual Summary',
      type: 'yearly',
      description: 'Year-over-year comparison and trends',
      lastGenerated: '2023-12-31',
      status: 'ready',
      format: 'PDF',
      size: '5.2 MB'
    }
  ];

  reportTemplates = [
    {
      id: 1,
      name: 'Custom Booking Report',
      description: 'Create a custom report with specific date ranges and filters',
      icon: 'calendar',
      category: 'bookings'
    },
    {
      id: 2,
      name: 'Resource Performance',
      description: 'Analyze resource efficiency and utilization',
      icon: 'chart',
      category: 'resources'
    },
    {
      id: 3,
      name: 'User Analytics',
      description: 'Deep dive into user behavior and patterns',
      icon: 'users',
      category: 'users'
    },
    {
      id: 4,
      name: 'Financial Summary',
      description: 'Revenue and cost analysis reports',
      icon: 'dollar',
      category: 'financial'
    }
  ];

  selectedCategory = 'all';
  dateRange = {
    start: '',
    end: ''
  };

  onCategoryChange(category: string) {
    this.selectedCategory = category;
  }

  onDateRangeChange(type: 'start' | 'end', value: string) {
    this.dateRange[type] = value;
  }

  generateReport(reportId: number) {
    console.log('Generating report:', reportId);
  }

  downloadReport(reportId: number) {
    console.log('Downloading report:', reportId);
  }

  deleteReport(reportId: number) {
    this.reports = this.reports.filter(report => report.id !== reportId);
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'ready':
        return 'status-ready';
      case 'generating':
        return 'status-generating';
      case 'error':
        return 'status-error';
      default:
        return '';
    }
  }

  getFilteredReports() {
    return this.reports.filter(report => {
      if (this.selectedCategory === 'all') return true;
      return report.type === this.selectedCategory;
    });
  }
}
