import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Booking {
  id: number;
  title: string;
  room: string;
  date: string;
  time: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  organizer: string;
  attendees: number;
}

export interface Resource {
  id: number;
  name: string;
  type: 'room' | 'equipment';
  capacity?: number;
  status: 'available' | 'occupied' | 'maintenance' | 'in-use';
  location: string;
  equipment?: string[];
  bookingsToday: number;
  image?: string;
}

export interface Report {
  id: number;
  name: string;
  type: 'weekly' | 'monthly' | 'yearly';
  description: string;
  lastGenerated: string;
  status: 'ready' | 'generating' | 'error';
  format: 'PDF' | 'Excel';
  size: string;
}

export interface SystemStats {
  totalBookings: number;
  activeResources: number;
  pendingReports: number;
  systemHealth: string;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private bookingsSubject = new BehaviorSubject<Booking[]>([]);
  private resourcesSubject = new BehaviorSubject<Resource[]>([]);
  private reportsSubject = new BehaviorSubject<Report[]>([]);
  private statsSubject = new BehaviorSubject<SystemStats>({
    totalBookings: 156,
    activeResources: 24,
    pendingReports: 8,
    systemHealth: '98%'
  });

  constructor() {
    this.initializeData();
  }

  // Bookings
  getBookings(): Observable<Booking[]> {
    return this.bookingsSubject.asObservable();
  }

  addBooking(booking: Omit<Booking, 'id'>): void {
    const currentBookings = this.bookingsSubject.value;
    const newBooking: Booking = {
      ...booking,
      id: Math.max(...currentBookings.map(b => b.id), 0) + 1
    };
    this.bookingsSubject.next([...currentBookings, newBooking]);
    this.updateStats();
  }

  updateBooking(id: number, updates: Partial<Booking>): void {
    const currentBookings = this.bookingsSubject.value;
    const updatedBookings = currentBookings.map(booking =>
      booking.id === id ? { ...booking, ...updates } : booking
    );
    this.bookingsSubject.next(updatedBookings);
    this.updateStats();
  }

  deleteBooking(id: number): void {
    const currentBookings = this.bookingsSubject.value;
    this.bookingsSubject.next(currentBookings.filter(booking => booking.id !== id));
    this.updateStats();
  }

  // Resources
  getResources(): Observable<Resource[]> {
    return this.resourcesSubject.asObservable();
  }

  addResource(resource: Omit<Resource, 'id'>): void {
    const currentResources = this.resourcesSubject.value;
    const newResource: Resource = {
      ...resource,
      id: Math.max(...currentResources.map(r => r.id), 0) + 1
    };
    this.resourcesSubject.next([...currentResources, newResource]);
    this.updateStats();
  }

  updateResource(id: number, updates: Partial<Resource>): void {
    const currentResources = this.resourcesSubject.value;
    const updatedResources = currentResources.map(resource =>
      resource.id === id ? { ...resource, ...updates } : resource
    );
    this.resourcesSubject.next(updatedResources);
    this.updateStats();
  }

  deleteResource(id: number): void {
    const currentResources = this.resourcesSubject.value;
    this.resourcesSubject.next(currentResources.filter(resource => resource.id !== id));
    this.updateStats();
  }

  // Reports
  getReports(): Observable<Report[]> {
    return this.reportsSubject.asObservable();
  }

  addReport(report: Omit<Report, 'id'>): void {
    const currentReports = this.reportsSubject.value;
    const newReport: Report = {
      ...report,
      id: Math.max(...currentReports.map(r => r.id), 0) + 1
    };
    this.reportsSubject.next([...currentReports, newReport]);
    this.updateStats();
  }

  updateReport(id: number, updates: Partial<Report>): void {
    const currentReports = this.reportsSubject.value;
    const updatedReports = currentReports.map(report =>
      report.id === id ? { ...report, ...updates } : report
    );
    this.reportsSubject.next(updatedReports);
    this.updateStats();
  }

  deleteReport(id: number): void {
    const currentReports = this.reportsSubject.value;
    this.reportsSubject.next(currentReports.filter(report => report.id !== id));
    this.updateStats();
  }

  // Stats
  getStats(): Observable<SystemStats> {
    return this.statsSubject.asObservable();
  }

  private updateStats(): void {
    const bookings = this.bookingsSubject.value;
    const resources = this.resourcesSubject.value;
    const reports = this.reportsSubject.value;

    const stats: SystemStats = {
      totalBookings: bookings.length,
      activeResources: resources.filter(r => r.status === 'available' || r.status === 'occupied').length,
      pendingReports: reports.filter(r => r.status === 'generating').length,
      systemHealth: '98%'
    };

    this.statsSubject.next(stats);
  }

  private initializeData(): void {
    // Initialize sample bookings
    const sampleBookings: Booking[] = [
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
      }
    ];

    // Initialize sample resources
    const sampleResources: Resource[] = [
      {
        id: 1,
        name: 'Conference Room A',
        type: 'room',
        capacity: 20,
        status: 'available',
        location: 'Floor 1',
        equipment: ['Projector', 'Whiteboard', 'Video Conference'],
        bookingsToday: 2
      },
      {
        id: 2,
        name: 'Meeting Room B',
        type: 'room',
        capacity: 8,
        status: 'occupied',
        location: 'Floor 2',
        equipment: ['TV Screen', 'Whiteboard'],
        bookingsToday: 4
      },
      {
        id: 3,
        name: 'Portable Projector',
        type: 'equipment',
        status: 'available',
        location: 'Storage Room',
        bookingsToday: 1
      }
    ];

    // Initialize sample reports
    const sampleReports: Report[] = [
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
      }
    ];

    this.bookingsSubject.next(sampleBookings);
    this.resourcesSubject.next(sampleResources);
    this.reportsSubject.next(sampleReports);
    this.updateStats();
  }
}
