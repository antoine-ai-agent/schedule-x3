import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CalendarEvent, EventStatus } from '../models/event.model';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private events$ = new BehaviorSubject<CalendarEvent[]>(this.generateMockEvents());

  getEvents(): Observable<CalendarEvent[]> {
    return this.events$.asObservable();
  }

  getEventsSync(): CalendarEvent[] {
    return this.events$.getValue();
  }

  private generateMockEvents(): CalendarEvent[] {
    const statuses: EventStatus[] = ['draft', 'pending', 'confirmed', 'cancelled'];
    const events: CalendarEvent[] = [];
    
    const baseDate = new Date();
    baseDate.setHours(0, 0, 0, 0);
    
    const eventTemplates = [
      { title: 'Press Briefing', duration: 2 },
      { title: 'Team Meeting', duration: 1 },
      { title: 'Commissioner Interview', duration: 1.5 },
      { title: 'Photo Session', duration: 3 },
      { title: 'Video Recording', duration: 4 },
      { title: 'FT Connect Event', duration: 2 },
      { title: 'Brainstorming Session', duration: 1.5 },
      { title: 'Participation Meeting', duration: 2 },
      { title: 'Midday Press Conference', duration: 1 },
      { title: 'Building Tour', duration: 2 },
      { title: 'Interview with Minister', duration: 1 },
      { title: 'Editorial Review', duration: 1.5 },
      { title: 'Client Presentation', duration: 2 },
      { title: 'Technical Setup', duration: 3 },
      { title: 'Live Broadcast', duration: 2 },
      { title: 'Post-Production Review', duration: 1.5 },
      { title: 'Equipment Check', duration: 1 },
      { title: 'Script Reading', duration: 2 },
      { title: 'Rehearsal', duration: 3 },
      { title: 'Final Approval Meeting', duration: 1 },
      { title: 'Press Release Draft', duration: 2 },
      { title: 'Social Media Planning', duration: 1.5 },
      { title: 'Budget Review', duration: 2 },
      { title: 'Stakeholder Call', duration: 1 },
      { title: 'Quality Assurance', duration: 2 }
    ];

    // Generate 25 events spread across 4 weeks
    for (let i = 0; i < 25; i++) {
      const template = eventTemplates[i % eventTemplates.length];
      const dayOffset = Math.floor(Math.random() * 28) - 7; // -7 to +21 days from today
      const hourStart = 8 + Math.floor(Math.random() * 8); // 8 AM to 4 PM
      
      const startDate = new Date(baseDate);
      startDate.setDate(startDate.getDate() + dayOffset);
      startDate.setHours(hourStart, 0, 0, 0);
      
      const endDate = new Date(startDate);
      endDate.setHours(startDate.getHours() + template.duration);
      
      events.push({
        id: `event-${i + 1}`,
        title: template.title,
        start: this.formatDateForScheduleX(startDate),
        end: this.formatDateForScheduleX(endDate),
        status: statuses[Math.floor(Math.random() * statuses.length)],
        description: `${template.title} - Event ${i + 1}`,
        location: ['Room A', 'Room B', 'Studio 1', 'Studio 2', 'Conference Hall'][Math.floor(Math.random() * 5)]
      });
    }

    return events.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  }

  private formatDateForScheduleX(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }
}
