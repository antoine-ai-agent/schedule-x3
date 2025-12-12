export type ResourceType = 'photo' | 'video';

export interface Resource {
  id: string;
  name: string;
  type: string;
  order: number;
}

export interface SchedulerEvent {
  id: string;
  title: string;
  start: string; // ISO date-time: YYYY-MM-DD HH:mm
  end: string;
  resourceId: string; // 'unassigned' or resource id
  status: 'draft' | 'pending' | 'confirmed' | 'cancelled';
  assignee?: string;
  assigneeAvatar?: string;
  description?: string;
  color?: string;
  workOrderId?: number;
  workOrderCode?: string;
}

export interface DayColumn {
  date: Date;
  dateStr: string;
  dayName: string;
  dayNumber: number;
  isToday: boolean;
  alert?: string;
}

export interface WeekRange {
  start: Date;
  end: Date;
  label: string;
}
