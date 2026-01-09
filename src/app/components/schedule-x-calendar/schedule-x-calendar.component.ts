import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalendarComponent } from '@schedule-x/angular';
import { createCalendar, createViewDay, createViewWeek, createViewMonthGrid } from '@schedule-x/calendar';
import { CalendarApp } from '@schedule-x/calendar';
import { Resource, SchedulerEvent, ResourceType } from '../../models/resource.model';
import { environment } from '../../../environments/environment';
import 'temporal-polyfill/global';

export type ViewMode = 'day' | 'week' | 'bi-weekly' | 'month' | 'recap';

@Component({
  selector: 'app-schedule-x-calendar',
  standalone: true,
  imports: [CommonModule, CalendarComponent],
  templateUrl: './schedule-x-calendar.component.html',
  styleUrl: './schedule-x-calendar.component.scss'
})
export class ScheduleXCalendarComponent implements OnInit, OnChanges {
  @Input() resources: Resource[] = [];
  @Input() events: SchedulerEvent[] = [];
  @Input() resourceType: ResourceType = 'photo';
  @Input() currentDate: Date = new Date();
  @Input() viewMode: ViewMode = 'week';
  
  @Output() eventClick = new EventEmitter<SchedulerEvent>();
  @Output() eventDrop = new EventEmitter<{ event: SchedulerEvent; newResourceId: string; newStart: string; newEnd: string }>();
  @Output() dateChange = new EventEmitter<Date>();

  calendarApp!: CalendarApp;

  ngOnInit(): void {
    this.initializeCalendar();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['events'] || changes['viewMode'] || changes['currentDate']) {
      if (this.calendarApp) {
        this.updateCalendar();
      }
    }
  }

  private initializeCalendar(): void {
    const views = this.getViews();
    
    this.calendarApp = createCalendar({
      locale: 'en-US',
      firstDayOfWeek: 1, // Monday
      views: views,
      defaultView: this.getDefaultView(),
      events: this.convertEvents(),
      callbacks: {
        onEventClick: (calendarEvent) => {
          const originalEvent = this.events.find(e => e.id === calendarEvent.id);
          if (originalEvent) {
            this.eventClick.emit(originalEvent);
          }
        },
        onEventUpdate: (updatedEvent) => {
          const originalEvent = this.events.find(e => e.id === updatedEvent.id);
          if (originalEvent) {
            this.eventDrop.emit({
              event: originalEvent,
              newResourceId: originalEvent.resourceId,
              newStart: updatedEvent.start.toString(),
              newEnd: updatedEvent.end.toString()
            });
          }
        }
      }
    });
  }

  private getViews(): [any, ...any[]] {
    const dayView = createViewDay();
    const weekView = createViewWeek();
    const monthView = createViewMonthGrid();
    
    switch (this.viewMode) {
      case 'day':
        return [dayView, weekView, monthView];
      case 'week':
        return [weekView, dayView, monthView];
      case 'month':
      case 'recap':
        return [monthView, weekView, dayView];
      default:
        return [weekView, dayView, monthView];
    }
  }

  private getDefaultView(): string {
    switch (this.viewMode) {
      case 'day':
        return 'day';
      case 'week':
      case 'bi-weekly':
        return 'week';
      case 'month':
      case 'recap':
        return 'month-grid';
      default:
        return 'week';
    }
  }

  private convertEvents() {
    return this.events.map(event => {
      const [startDate, startTime] = event.start.split(' ');
      const [endDate, endTime] = event.end.split(' ');
      
      const startDateTime = `${startDate}T${startTime || '00:00'}`;
      const endDateTime = `${endDate}T${endTime || '00:00'}`;

      return {
        id: event.id,
        title: event.title,
        start: startDateTime,
        end: endDateTime,
        description: event.description,
        calendarId: event.resourceId
      };
    });
  }

  private updateCalendar(): void {
    if (this.calendarApp && this.calendarApp.events) {
      // Update events
      this.calendarApp.events.set(this.convertEvents());
    }
  }

  previousPeriod(): void {
    const newDate = new Date(this.currentDate);
    if (this.viewMode === 'day') {
      newDate.setDate(newDate.getDate() - 1);
    } else if (this.viewMode === 'month' || this.viewMode === 'recap') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (this.viewMode === 'bi-weekly') {
      newDate.setDate(newDate.getDate() - 14);
    } else {
      newDate.setDate(newDate.getDate() - 7);
    }
    this.dateChange.emit(newDate);
  }

  nextPeriod(): void {
    const newDate = new Date(this.currentDate);
    if (this.viewMode === 'day') {
      newDate.setDate(newDate.getDate() + 1);
    } else if (this.viewMode === 'month' || this.viewMode === 'recap') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (this.viewMode === 'bi-weekly') {
      newDate.setDate(newDate.getDate() + 14);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    this.dateChange.emit(newDate);
  }
}
