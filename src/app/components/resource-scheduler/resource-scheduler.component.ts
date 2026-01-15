import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Resource, SchedulerEvent, DayColumn, WeekRange, ResourceType, STATUS_CONFIG, EventStatus } from '../../models/resource.model';

export type ViewMode = 'day' | 'week' | 'bi-weekly' | 'month' | 'recap';

@Component({
  selector: 'app-resource-scheduler',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './resource-scheduler.component.html',
  styleUrl: './resource-scheduler.component.scss'
})
export class ResourceSchedulerComponent implements OnInit, OnChanges {
  @Input() resources: Resource[] = [];
  @Input() events: SchedulerEvent[] = [];
  @Input() resourceType: ResourceType = 'photo';
  @Input() currentDate: Date = new Date();
  @Input() viewMode: ViewMode = 'week';
  @Input() minimalView: boolean = false;
  
  @Output() eventDrop = new EventEmitter<{ event: SchedulerEvent; newResourceId: string; newStart: string; newEnd: string }>();
  @Output() eventClick = new EventEmitter<SchedulerEvent>();
  @Output() eventDuplicate = new EventEmitter<SchedulerEvent>();
  @Output() dateChange = new EventEmitter<Date>();
  @Output() dayClick = new EventEmitter<Date>();
  @Output() resourceChange = new EventEmitter<string>();
  
  // Expose STATUS_CONFIG for template
  STATUS_CONFIG = STATUS_CONFIG;
  
  // Internal state
  days: DayColumn[] = [];
  weekRange: WeekRange = { start: new Date(), end: new Date(), label: '' };
  selectedMobileDay: string = ''; // Track selected day in mobile view
  selectedResourceId: string = '';
  tooltipPosition: { x: number; y: number } = { x: 0, y: 0 };
  tooltipVisible = false;
  tooltipEvent: SchedulerEvent | null = null;

  monthDays: Array<DayColumn & { inMonth: boolean }> = [];
  
  // Hours for day view (7am to 9pm) - each slot is 30 minutes
  dayViewHours: number[] = [
    7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5,
    13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5,
    19, 19.5, 20, 20.5, 21
  ];
  
  // Full hours for header display
  dayViewFullHours: number[] = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
  
  // Drag state
  draggedEvent: SchedulerEvent | null = null;
  dragOverCell: { resourceId: string; dayIndex: number; hour?: number } | null = null;
  
  // Resize state
  resizingEvent: SchedulerEvent | null = null;
  resizeDirection: 'start' | 'end' | null = null;
  resizeStartX: number = 0;
  resizeStartHour: number = 0;

  // Day alerts (editable)
  dayAlerts: Record<string, string> = {};
  editingAlertDay: string | null = null;
  editingAlertValue: string = '';

  ngOnInit(): void {
    this.setupAlerts();
    this.calculateDays();
    this.initializeSelectedMobileDay();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentDate'] || changes['viewMode']) {
      this.calculateDays();
      this.initializeSelectedMobileDay();
    }
  }

  private initializeSelectedMobileDay(): void {
    // Set first day as selected by default, or today if it's in the range
    if (this.days.length > 0) {
      const todayDay = this.days.find(d => d.isToday);
      this.selectedMobileDay = todayDay ? todayDay.dateStr : this.days[0].dateStr;
    }

    // Initialize selected resource
    if (this.resources.length > 0 && !this.selectedResourceId) {
      this.selectedResourceId = this.resources[0].id;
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
    } else if (this.viewMode === 'recap') {
      const firstDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
      const lastDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
      const gridStart = this.getWeekStart(firstDayOfMonth);

      this.weekRange = {
        start: firstDayOfMonth,
        end: lastDayOfMonth,
        label: this.currentDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
      };

      this.monthDays = [];
      for (let i = 0; i < 42; i++) {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + i);
        const dateStr = this.formatDateStr(date);

        this.monthDays.push({
          date,
          dateStr,
          dayName: date.toLocaleDateString('en-GB', { weekday: 'short' }),
          dayNumber: date.getDate(),
          isToday: date.getTime() === today.getTime(),
          alert: this.dayAlerts[dateStr],
          inMonth: date.getMonth() === this.currentDate.getMonth()
        });
      }

      this.days = [];
    } else if (this.viewMode === 'month') {
      const firstDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
      const lastDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
      const gridStart = this.getWeekStart(firstDayOfMonth);

      this.weekRange = {
        start: firstDayOfMonth,
        end: lastDayOfMonth,
        label: this.currentDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
      };

      // Fill monthDays for mobile calendar grid
      this.monthDays = [];
      for (let i = 0; i < 42; i++) {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + i);
        const dateStr = this.formatDateStr(date);

        this.monthDays.push({
          date,
          dateStr,
          dayName: date.toLocaleDateString('en-GB', { weekday: 'short' }),
          dayNumber: date.getDate(),
          isToday: date.getTime() === today.getTime(),
          alert: this.dayAlerts[dateStr],
          inMonth: date.getMonth() === this.currentDate.getMonth()
        });
      }

      // Fill days for desktop month view
      this.days = [];
      const daysInMonth = lastDayOfMonth.getDate();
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
    } else if (this.viewMode === 'bi-weekly') {
      const start = this.getWeekStart(this.currentDate);
      const end = new Date(start);
      end.setDate(end.getDate() + 13);

      this.weekRange = {
        start,
        end,
        label: this.formatRangeLabel(start, end)
      };

      this.days = [];
      for (let i = 0; i < 14; i++) {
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

      this.monthDays = [];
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
  
  // Alert editing methods
  startEditingAlert(dayStr: string): void {
    this.editingAlertDay = dayStr;
    this.editingAlertValue = this.dayAlerts[dayStr] || '';
  }
  
  saveAlert(dayStr: string): void {
    if (this.editingAlertValue.trim()) {
      this.dayAlerts[dayStr] = this.editingAlertValue.trim();
    } else {
      delete this.dayAlerts[dayStr];
    }
    this.editingAlertDay = null;
    this.editingAlertValue = '';
  }
  
  cancelEditingAlert(): void {
    this.editingAlertDay = null;
    this.editingAlertValue = '';
  }
  
  clearAlert(dayStr: string): void {
    delete this.dayAlerts[dayStr];
    this.editingAlertDay = null;
    this.editingAlertValue = '';
  }
  
  onAlertInputKeydown(event: KeyboardEvent, dayStr: string): void {
    if (event.key === 'Enter') {
      this.saveAlert(dayStr);
    } else if (event.key === 'Escape') {
      this.cancelEditingAlert();
    }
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

  private formatRangeLabel(start: Date, end: Date): string {
    const startDay = start.getDate();
    const endDay = end.getDate();
    const startMonth = start.toLocaleDateString('en-GB', { month: 'short' });
    const endMonth = end.toLocaleDateString('en-GB', { month: 'short' });
    const startYear = start.getFullYear();
    const endYear = end.getFullYear();

    if (startYear === endYear && startMonth === endMonth) {
      return `${startDay} - ${endDay} ${startMonth} ${startYear}`;
    }

    if (startYear === endYear) {
      return `${startDay} ${startMonth} - ${endDay} ${endMonth} ${startYear}`;
    }

    return `${startDay} ${startMonth} ${startYear} - ${endDay} ${endMonth} ${endYear}`;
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
    const startTime = event.start.split(' ')[1];
    const endTime = event.end.split(' ')[1];
    const [startHours, startMinutes] = startTime.split(':');
    const [endHours, endMinutes] = endTime.split(':');
    return `${startHours}:${startMinutes} - ${endHours}:${endMinutes}`;
  }

  getEventStyle(event: SchedulerEvent): Record<string, string> {
    const baseColor = event.color || '#4CAF50';
    return {
      'border-left-color': baseColor,
      'background-color': this.lightenColor(baseColor, 0.85)
    };
  }
  
  // Day view specific methods
  getEventStyleForDayView(event: SchedulerEvent): Record<string, string> {
    const baseColor = event.color || '#4CAF50';
    const startHour = this.getEventStartHourDecimal(event);
    const endHour = this.getEventEndHourDecimal(event);
    const duration = endHour - startHour;
    
    // Calculate position and width based on hours (with 30min precision)
    const startOffset = startHour - 7; // 7am is the start
    const totalHours = 14; // 7am to 9pm = 14 hours
    const leftPercent = (startOffset / totalHours) * 100;
    const widthPercent = Math.max((duration / totalHours) * 100, 3); // Min 3% width
    
    return {
      'left': `${leftPercent}%`,
      'width': `${widthPercent}%`,
      'border-left-color': baseColor,
      'background-color': this.lightenColor(baseColor, 0.85)
    };
  }
  
  // Get start hour as decimal (e.g., 8:30 = 8.5)
  getEventStartHourDecimal(event: SchedulerEvent): number {
    const time = event.start.split(' ')[1];
    if (!time) return 8;
    const [hours, minutes] = time.split(':');
    return parseInt(hours, 10) + (parseInt(minutes, 10) / 60);
  }
  
  // Get end hour as decimal (e.g., 10:30 = 10.5)
  getEventEndHourDecimal(event: SchedulerEvent): number {
    const time = event.end.split(' ')[1];
    if (!time) return 10;
    const [hours, minutes] = time.split(':');
    return parseInt(hours, 10) + (parseInt(minutes, 10) / 60);
  }
  
  getEventStartHour(event: SchedulerEvent): number {
    const time = event.start.split(' ')[1];
    if (!time) return 8;
    const [hours] = time.split(':');
    return parseInt(hours, 10);
  }
  
  getEventEndHour(event: SchedulerEvent): number {
    const time = event.end.split(' ')[1];
    if (!time) return 10;
    const [hours] = time.split(':');
    return parseInt(hours, 10);
  }
  
  formatHour(hour: number): string {
    const h = Math.floor(hour);
    const isHalf = hour % 1 !== 0;
    if (isHalf) return ''; // Don't show label for half hours
    if (h < 12) return `${h}am`;
    if (h === 12) return '12pm';
    return `${h - 12}pm`;
  }
  
  formatHourFull(hour: number): string {
    if (hour < 12) return `${hour}am`;
    if (hour === 12) return '12pm';
    return `${hour - 12}pm`;
  }
  
  isFullHour(hour: number): boolean {
    return hour % 1 === 0;
  }
  
  // Resize handlers
  onResizeStart(event: MouseEvent, schedulerEvent: SchedulerEvent, direction: 'start' | 'end'): void {
    event.preventDefault();
    event.stopPropagation();
    
    this.resizingEvent = schedulerEvent;
    this.resizeDirection = direction;
    this.resizeStartX = event.clientX;
    this.resizeStartHour = direction === 'start' 
      ? this.getEventStartHourDecimal(schedulerEvent) 
      : this.getEventEndHourDecimal(schedulerEvent);
    
    // Add global mouse listeners
    document.addEventListener('mousemove', this.onResizeMove.bind(this));
    document.addEventListener('mouseup', this.onResizeEnd.bind(this));
  }
  
  onResizeMove(event: MouseEvent): void {
    if (!this.resizingEvent || !this.resizeDirection) return;
    
    const deltaX = event.clientX - this.resizeStartX;
    const halfHourWidth = 30; // Approximate width per 30min in pixels
    const halfHourDelta = Math.round(deltaX / halfHourWidth) * 0.5; // Snap to 30min
    
    let newHour = this.resizeStartHour + halfHourDelta;
    newHour = Math.max(7, Math.min(21, newHour)); // Clamp between 7am and 9pm
    
    const dateStr = this.resizingEvent.start.split(' ')[0];
    const timeStr = this.formatTimeFromDecimal(newHour);
    
    if (this.resizeDirection === 'start') {
      const endHour = this.getEventEndHourDecimal(this.resizingEvent);
      if (newHour < endHour - 0.5) { // Min 30min duration
        this.resizingEvent = {
          ...this.resizingEvent,
          start: `${dateStr} ${timeStr}`
        };
      }
    } else {
      const startHour = this.getEventStartHourDecimal(this.resizingEvent);
      if (newHour > startHour + 0.5) { // Min 30min duration
        this.resizingEvent = {
          ...this.resizingEvent,
          end: `${dateStr} ${timeStr}`
        };
      }
    }
  }
  
  onResizeEnd(event: MouseEvent): void {
    if (this.resizingEvent) {
      // Emit the updated event
      this.eventDrop.emit({
        event: this.resizingEvent,
        newResourceId: this.resizingEvent.resourceId,
        newStart: this.resizingEvent.start,
        newEnd: this.resizingEvent.end
      });
    }
    
    this.resizingEvent = null;
    this.resizeDirection = null;
    
    // Remove global listeners
    document.removeEventListener('mousemove', this.onResizeMove.bind(this));
    document.removeEventListener('mouseup', this.onResizeEnd.bind(this));
  }
  
  // Drop on specific hour in day view (with 30min precision)
  onDropOnHour(event: DragEvent, resourceId: string, hour: number): void {
    event.preventDefault();
    this.dragOverCell = null;
    
    if (this.draggedEvent) {
      const dayStr = this.days[0].dateStr;
      const duration = this.getEventEndHourDecimal(this.draggedEvent) - this.getEventStartHourDecimal(this.draggedEvent);
      const newStartHour = hour;
      const newEndHour = Math.min(21, hour + duration);
      
      const newStart = `${dayStr} ${this.formatTimeFromDecimal(newStartHour)}`;
      const newEnd = `${dayStr} ${this.formatTimeFromDecimal(newEndHour)}`;
      
      this.eventDrop.emit({
        event: this.draggedEvent,
        newResourceId: resourceId,
        newStart,
        newEnd
      });
      
      this.draggedEvent = null;
    }
  }
  
  // Convert decimal hour to time string (e.g., 8.5 -> "08:30")
  formatTimeFromDecimal(decimalHour: number): string {
    const hours = Math.floor(decimalHour);
    const minutes = Math.round((decimalHour % 1) * 60);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }
  
  onDragOverHour(event: DragEvent, resourceId: string, hour: number): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.dragOverCell = { resourceId, dayIndex: 0, hour };
  }
  
  isDragOverHour(resourceId: string, hour: number): boolean {
    return this.dragOverCell?.resourceId === resourceId && this.dragOverCell?.hour === hour;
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
    } else if (this.viewMode === 'month' || this.viewMode === 'recap') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (this.viewMode === 'bi-weekly') {
      newDate.setDate(newDate.getDate() - 14);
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
    } else if (this.viewMode === 'month' || this.viewMode === 'recap') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (this.viewMode === 'bi-weekly') {
      newDate.setDate(newDate.getDate() + 14);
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

  // Click on mobile day tab (only update selection, don't change view)
  onMobileDayTabClick(day: DayColumn): void {
    this.selectedMobileDay = day.dateStr;
  }

  // Click on mobile calendar day (for monthly/recap view - switch to daily)
  onMobileCalendarDayClick(day: DayColumn): void {
    this.dayClick.emit(day.date);
  }

  // Handle resource change in mobile view
  onResourceChange(resourceId: string): void {
    this.selectedResourceId = resourceId;
    this.resourceChange.emit(resourceId);
  }

  // Get selected mobile day for displaying events
  getSelectedMobileDay(): string {
    return this.selectedMobileDay || this.getCurrentDay();
  }

  // Get view mode label for mobile display
  getViewModeLabel(): string {
    switch (this.viewMode) {
      case 'day':
        return 'Daily';
      case 'week':
        return 'Weekly';
      case 'bi-weekly':
        return 'Bi-weekly';
      case 'month':
        return 'Monthly';
      case 'recap':
        return 'Recap';
      default:
        return 'Weekly';
    }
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
    this.hideTooltip();
  }
  
  // Tooltip methods
  private tooltipTimeout: any = null;
  
  showTooltip(event: MouseEvent, schedulerEvent: SchedulerEvent): void {
    // Clear any pending hide
    if (this.tooltipTimeout) {
      clearTimeout(this.tooltipTimeout);
      this.tooltipTimeout = null;
    }
    
    this.tooltipEvent = schedulerEvent;
    this.tooltipVisible = true;
    
    // Find the event card element
    let target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    
    // Position tooltip to the RIGHT of the event, aligned with BOTTOM of card
    const tooltipWidth = 300;
    const tooltipHeight = 280; // Approximate tooltip height
    let x = rect.right + 8; // 8px to the right of the event
    let y = rect.bottom - 20; // Start near bottom of card (20px above bottom edge)
    
    // If tooltip would go off-screen to the right, show on left
    if (x + tooltipWidth > window.innerWidth - 10) {
      x = rect.left - tooltipWidth - 10;
    }
    
    // Ensure tooltip doesn't go above viewport
    if (y < 10) {
      y = 10;
    }
    
    // Ensure tooltip doesn't go below viewport
    if (y + tooltipHeight > window.innerHeight - 10) {
      y = window.innerHeight - tooltipHeight - 10;
    }
    
    this.tooltipPosition = { x, y };
  }
  
  hideTooltip(): void {
    // Add small delay to allow moving to tooltip
    this.tooltipTimeout = setTimeout(() => {
      this.tooltipVisible = false;
      this.tooltipEvent = null;
    }, 100);
  }
  
  keepTooltipOpen(): void {
    if (this.tooltipTimeout) {
      clearTimeout(this.tooltipTimeout);
      this.tooltipTimeout = null;
    }
  }
  
  onDuplicateEvent(event: MouseEvent): void {
    event.stopPropagation();
    if (this.tooltipEvent) {
      this.eventDuplicate.emit(this.tooltipEvent);
      this.hideTooltip();
    }
  }
  
  formatTooltipDate(dateStr: string): string {
    const [datePart] = dateStr.split(' ');
    const [year, month, day] = datePart.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('en-GB', options);
  }
  
  formatTooltipTime(start: string, end: string): string {
    const startTime = start.split(' ')[1] || '00:00';
    const endTime = end.split(' ')[1] || '00:00';
    return `${startTime} - ${endTime}`;
  }
  
  getStatusClass(status?: string): string {
    switch (status?.toLowerCase()) {
      case 'new': return 'status-new';
      case 'unconfirmed': return 'status-unconfirmed';
      case 'confirmed_without_resource': return 'status-confirmed_without_resource';
      case 'confirmed': return 'status-confirmed';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-default';
    }
  }
  
  getResourceName(resourceId: string): string {
    const resource = this.resources.find(r => r.id === resourceId);
    return resource?.name || 'Unassigned';
  }
  
  getStaffNames(staffAssignments: Array<{ staffName: string }>): string {
    return staffAssignments.map(s => s.staffName).join(', ');
  }

  isDragOver(resourceId: string, dayIndex: number): boolean {
    return this.dragOverCell?.resourceId === resourceId && this.dragOverCell?.dayIndex === dayIndex;
  }

  getResourceLabel(): string {
    return this.resourceType === 'photo' ? 'ROOM' : 'RESOURCE';
  }
  
  getEventsForResource(resourceId: string): SchedulerEvent[] {
    if (this.viewMode !== 'day' || this.days.length === 0) return [];
    const dayStr = this.days[0].dateStr;
    return this.events.filter(event => {
      const eventDate = event.start.split(' ')[0];
      return event.resourceId === resourceId && eventDate === dayStr;
    });
  }

  getCurrentMonth(): string {
    return this.currentDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }

  getEventStatusColor(event: SchedulerEvent): string {
    return STATUS_CONFIG[event.status]?.color || event.color || '#BDBDBD';
  }

  getEventsForDay(dayStr: string): SchedulerEvent[] {
    const statusOrder: EventStatus[] = [
      'new',
      'unconfirmed',
      'pending_approval',
      'first_hold',
      'second_hold',
      'third_hold',
      'fourth_hold',
      'confirmed',
      'reconciled',
      'completed',
      'cancelled'
    ];
    const orderIndex = new Map<EventStatus, number>(statusOrder.map((s, i) => [s, i]));

    return this.events
      .filter(e => e.start.split(' ')[0] === dayStr)
      .slice()
      .sort((a, b) => (orderIndex.get(a.status) ?? 999) - (orderIndex.get(b.status) ?? 999));
  }

  getMonthWeeks(): Array<Array<DayColumn & { inMonth: boolean }>> {
    if (this.monthDays.length === 0) return [];
    const weeks: Array<Array<DayColumn & { inMonth: boolean }>> = [];
    for (let i = 0; i < this.monthDays.length; i += 7) {
      weeks.push(this.monthDays.slice(i, i + 7));
    }
    return weeks;
  }

  getStatusSegmentsForDay(dayStr: string): Array<{ status: EventStatus; color: string }> {
    const events = this.events.filter(e => (e.start.split(' ')[0] === dayStr));
    const statusOrder: EventStatus[] = [
      'new',
      'unconfirmed',
      'pending_approval',
      'first_hold',
      'second_hold',
      'third_hold',
      'fourth_hold',
      'confirmed',
      'reconciled',
      'completed',
      'cancelled'
    ];
    const orderIndex = new Map<EventStatus, number>(statusOrder.map((s, i) => [s, i]));

    const segments: Array<{ status: EventStatus; color: string }> = events
      .map(e => e.status)
      .filter((s): s is EventStatus => Boolean(s))
      .sort((a, b) => (orderIndex.get(a) ?? 999) - (orderIndex.get(b) ?? 999))
      .map(status => ({ status, color: STATUS_CONFIG[status]?.color || '#BDBDBD' }));

    return segments.slice(0, 24);
  }

  // Mobile Helper Methods
  getMobileEvents(): { date: Date; dateStr: string; events: SchedulerEvent[] }[] {
    // For mobile, we usually want to show a list of events for the current range
    // If we are in day view, show just that day.
    // If in week/month, show the days that have events.
    
    const relevantDays = this.days.length > 0 ? this.days : this.monthDays;
    
    return relevantDays.map(day => ({
      date: day.date,
      dateStr: day.dateStr,
      events: this.getEventsForDay(day.dateStr)
    })).filter(group => group.events.length > 0);
  }

  onMobileTabChange(type: ResourceType): void {
    // This would need to be bubbled up or handled if the component controlled the resource type
    // Since resourceType is an Input, we might need to emit an event
    // For now assuming we just want to switch the view
  }

  // Mobile-specific helper methods
  getCurrentDay(): string {
    // Return the first day in the current view (for mobile single-day display)
    return this.days.length > 0 ? this.days[0].dateStr : '';
  }

  getCurrentDayAlert(): string | undefined {
    const currentDay = this.getCurrentDay();
    return this.dayAlerts[currentDay];
  }

  clearCurrentDayAlert(): void {
    const currentDay = this.getCurrentDay();
    if (currentDay) {
      this.clearAlert(currentDay);
    }
  }

  getEventsForResourceAtHour(resourceId: string, dayStr: string, hour: number): SchedulerEvent[] {
    if (!dayStr) return [];
    
    return this.events.filter(event => {
      if (event.resourceId !== resourceId) return false;
      
      const eventDate = event.start.split(' ')[0];
      if (eventDate !== dayStr) return false;
      
      const eventTime = event.start.split(' ')[1];
      if (!eventTime) return false;
      
      const [eventHour] = eventTime.split(':').map(Number);
      return eventHour === hour;
    });
  }
}
