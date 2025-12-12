import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Resource, SchedulerEvent, DayColumn, WeekRange, ResourceType } from '../../models/resource.model';

export type ViewMode = 'day' | 'week' | 'month';

@Component({
  selector: 'app-resource-scheduler',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resource-scheduler.component.html',
  styleUrl: './resource-scheduler.component.scss'
})
export class ResourceSchedulerComponent implements OnInit, OnChanges {
  @Input() resources: Resource[] = [];
  @Input() events: SchedulerEvent[] = [];
  @Input() resourceType: ResourceType = 'photo';
  @Input() currentDate: Date = new Date();
  @Input() viewMode: ViewMode = 'week';
  
  @Output() eventDrop = new EventEmitter<{ event: SchedulerEvent; newResourceId: string; newStart: string; newEnd: string }>();
  @Output() eventClick = new EventEmitter<SchedulerEvent>();
  @Output() dateChange = new EventEmitter<Date>();
  @Output() dayClick = new EventEmitter<Date>();

  days: DayColumn[] = [];
  weekRange: WeekRange = { start: new Date(), end: new Date(), label: '' };
  
  // Drag state
  draggedEvent: SchedulerEvent | null = null;
  dragOverCell: { resourceId: string; dayIndex: number } | null = null;

  // Day alerts (mock data)
  dayAlerts: Record<string, string> = {};

  ngOnInit(): void {
    this.setupAlerts();
    this.calculateDays();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentDate'] || changes['viewMode']) {
      this.calculateDays();
    }
  }

  private calculateDays(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (this.viewMode === 'day') {
      // Day view: show only the current date
      const date = new Date(this.currentDate);
      date.setHours(0, 0, 0, 0);
      
      this.weekRange = {
        start: date,
        end: date,
        label: date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      };

      this.days = [{
        date,
        dateStr: this.formatDateStr(date),
        dayName: date.toLocaleDateString('en-GB', { weekday: 'short' }),
        dayNumber: date.getDate(),
        isToday: date.getTime() === today.getTime(),
        alert: this.dayAlerts[this.formatDateStr(date)]
      }];
    } else if (this.viewMode === 'month') {
      // Month view: show all days of the month
      const firstDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
      const lastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
      
      this.weekRange = {
        start: firstDay,
        end: lastDay,
        label: this.currentDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
      };

      this.days = [];
      const daysInMonth = lastDay.getDate();
      for (let i = 1; i <= daysInMonth; i++) {
        const date = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), i);
        this.days.push({
          date,
          dateStr: this.formatDateStr(date),
          dayName: date.toLocaleDateString('en-GB', { weekday: 'short' }),
          dayNumber: date.getDate(),
          isToday: date.getTime() === today.getTime(),
          alert: this.dayAlerts[this.formatDateStr(date)]
        });
      }
    } else {
      // Week view (default): show 7 days
      const start = this.getWeekStart(this.currentDate);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      
      this.weekRange = {
        start,
        end,
        label: this.formatWeekLabel(start, end)
      };

      this.days = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(start);
        date.setDate(date.getDate() + i);
        
        this.days.push({
          date,
          dateStr: this.formatDateStr(date),
          dayName: date.toLocaleDateString('en-GB', { weekday: 'short' }),
          dayNumber: date.getDate(),
          isToday: date.getTime() === today.getTime(),
          alert: this.dayAlerts[this.formatDateStr(date)]
        });
      }
    }
  }

  private setupAlerts(): void {
    // Mock alerts for specific days
    const start = this.getWeekStart(this.currentDate);
    
    const day1 = new Date(start);
    day1.setDate(day1.getDate() + 1);
    this.dayAlerts[this.formatDateStr(day1)] = 'no director available';
    
    const day2 = new Date(start);
    day2.setDate(day2.getDate() + 2);
    this.dayAlerts[this.formatDateStr(day2)] = 'no Cameraman';
    
    const day3 = new Date(start);
    day3.setDate(day3.getDate() + 3);
    this.dayAlerts[this.formatDateStr(day3)] = 'only 1 director';
    
    const day4 = new Date(start);
    day4.setDate(day4.getDate() + 4);
    this.dayAlerts[this.formatDateStr(day4)] = 'Schmidt in holiday';
    
    const day5 = new Date(start);
    day5.setDate(day5.getDate() + 5);
    this.dayAlerts[this.formatDateStr(day5)] = 'no studio available';
  }

  private getWeekStart(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private formatWeekLabel(start: Date, end: Date): string {
    const startDay = start.getDate();
    const endDay = end.getDate();
    const month = start.toLocaleDateString('en-GB', { month: 'short' });
    const year = start.getFullYear();
    return `${startDay} - ${endDay} ${month} ${year}`;
  }

  private formatDateStr(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getEventsForCell(resourceId: string, dayStr: string): SchedulerEvent[] {
    return this.events.filter(event => {
      const eventDate = event.start.split(' ')[0];
      return event.resourceId === resourceId && eventDate === dayStr;
    });
  }

  getEventTime(event: SchedulerEvent): string {
    const time = event.start.split(' ')[1];
    const [hours, minutes] = time.split(':');
    return `${hours}:${minutes}`;
  }

  getEventStyle(event: SchedulerEvent): Record<string, string> {
    const baseColor = event.color || '#4CAF50';
    return {
      'border-left-color': baseColor,
      'background-color': this.lightenColor(baseColor, 0.85)
    };
  }

  private lightenColor(color: string, amount: number): string {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    const newR = Math.round(r + (255 - r) * amount);
    const newG = Math.round(g + (255 - g) * amount);
    const newB = Math.round(b + (255 - b) * amount);
    
    return `rgb(${newR}, ${newG}, ${newB})`;
  }

  // Navigation
  previousPeriod(): void {
    const newDate = new Date(this.currentDate);
    if (this.viewMode === 'day') {
      newDate.setDate(newDate.getDate() - 1);
    } else if (this.viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setDate(newDate.getDate() - 7);
    }
    this.currentDate = newDate;
    this.calculateDays();
    this.dateChange.emit(newDate);
  }

  nextPeriod(): void {
    const newDate = new Date(this.currentDate);
    if (this.viewMode === 'day') {
      newDate.setDate(newDate.getDate() + 1);
    } else if (this.viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    this.currentDate = newDate;
    this.calculateDays();
    this.dateChange.emit(newDate);
  }

  // Click on day header to go to day view
  onDayHeaderClick(day: DayColumn): void {
    this.dayClick.emit(day.date);
  }

  // Drag and Drop
  onDragStart(event: DragEvent, schedulerEvent: SchedulerEvent): void {
    this.draggedEvent = schedulerEvent;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', schedulerEvent.id);
    }
  }

  onDragOver(event: DragEvent, resourceId: string, dayIndex: number): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.dragOverCell = { resourceId, dayIndex };
  }

  onDragLeave(event: DragEvent): void {
    this.dragOverCell = null;
  }

  onDrop(event: DragEvent, resourceId: string, dayIndex: number): void {
    event.preventDefault();
    this.dragOverCell = null;
    
    if (this.draggedEvent) {
      const newDay = this.days[dayIndex];
      const oldTime = this.draggedEvent.start.split(' ')[1];
      const oldEndTime = this.draggedEvent.end.split(' ')[1];
      
      const newStart = `${newDay.dateStr} ${oldTime}`;
      const newEnd = `${newDay.dateStr} ${oldEndTime}`;
      
      this.eventDrop.emit({
        event: this.draggedEvent,
        newResourceId: resourceId,
        newStart,
        newEnd
      });
      
      this.draggedEvent = null;
    }
  }

  onDragEnd(event: DragEvent): void {
    this.draggedEvent = null;
    this.dragOverCell = null;
  }

  onEventClick(event: SchedulerEvent): void {
    this.eventClick.emit(event);
  }

  isDragOver(resourceId: string, dayIndex: number): boolean {
    return this.dragOverCell?.resourceId === resourceId && this.dragOverCell?.dayIndex === dayIndex;
  }

  getResourceLabel(): string {
    return this.resourceType === 'photo' ? 'ROOM' : 'Names';
  }

  getCurrentMonth(): string {
    return this.currentDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }
}
