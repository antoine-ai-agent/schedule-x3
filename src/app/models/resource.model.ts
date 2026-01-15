export type ResourceType = 'photo' | 'video';

export interface Resource {
  id: string;
  name: string;
  type: string;
  order: number;
}

// Status types matching ScheduALL system
export type EventStatus = 'new' | 'unconfirmed' | 'pending_approval' | 'first_hold' | 'second_hold' | 'third_hold' | 'fourth_hold' | 'confirmed' | 'reconciled' | 'completed' | 'cancelled';

// Status configuration with colors (revised based on Antoine's feedback)
export const STATUS_CONFIG: Record<EventStatus, { label: string; description: string; color: string }> = {
  'new': { label: 'NEW', description: 'Newly Created Booking', color: '#CE93D8' }, // Light Purple
  'unconfirmed': { label: 'UNCONFIRMED', description: 'Pending confirmation', color: '#FFB300' }, // Amber
  'pending_approval': { label: 'PENDING APPROVAL', description: 'Pending approval from planning team', color: '#FFEB3B' }, // Yellow
  'first_hold': { label: 'FIRST HOLD', description: 'First level hold', color: '#BCAAA4' }, // Light Brown
  'second_hold': { label: 'SECOND HOLD', description: 'Second level hold', color: '#8D6E63' }, // Brown
  'third_hold': { label: 'THIRD HOLD', description: 'Third level hold', color: '#6D4C41' }, // Dark Brown
  'fourth_hold': { label: 'FOURTH HOLD', description: 'Fourth level hold', color: '#4E342E' }, // Very Dark Brown
  'confirmed': { label: 'CONFIRMED', description: 'Confirmed (will sync with Beluga)', color: '#00C853' }, // Green
  'reconciled': { label: 'RECONCILED', description: 'Booking reconciled', color: '#4FC3F7' }, // Light Blue
  'completed': { label: 'COMPLETED', description: 'Booking completed', color: '#2979FF' }, // Blue
  'cancelled': { label: 'CANCELLED', description: 'Booking Cancelled', color: '#757575' } // Dark Grey
};

export interface SchedulerEvent {
  id: string;
  title: string;
  start: string; // ISO date-time: YYYY-MM-DD HH:mm
  end: string;
  resourceId: string; // 'unassigned' or resource id
  status: EventStatus;
  assignee?: string; // Legacy single assignee (backward compatibility)
  assigneeAvatar?: string;
  staffAssignments?: Array<{
    staffId: string;
    staffName: string;
    roleName: string;
    isMain: boolean;
    startAt: string;
    endAt: string;
    isTimeSubmitted?: boolean;
    avatar?: string;
  }>;
  description?: string;
  color?: string;
  workOrderId?: string; // UUID string
  workOrderCode?: string;
  client?: string;
  genre?: string;
  comment?: string;
  internalNotes?: string;
  attachments?: Array<{
    id: string;
    fileName: string;
    url: string;
  }>;
  roomName?: string;
  roomId?: string;
  locationName?: string;
  locationId?: string;
  commissionerName?: string;
  commissionerId?: string;
  pNumbers?: Array<{
    id: string;
    code: string;
    title: string;
    isLinked: boolean;
    titles?: Array<{ language: string; text: string }>;
    descriptions?: Array<{ language: string; text: string }>;
    belugaNumber?: string;
    updateNumber?: boolean;
    publishedInPortal?: boolean;
    publishedInUpcoming?: boolean;
    assignedResources?: string[];
    placeholderLabel?: string;
    cooperators?: Array<{ name: string; roleId: string; roleName: string }>;
    notes?: Array<{ language: string; text: string }>;
  }>;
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
