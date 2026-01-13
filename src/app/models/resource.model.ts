export type ResourceType = 'photo' | 'video';

export interface Resource {
  id: string;
  name: string;
  type: string;
  order: number;
}

// Status types matching Figma design
export type EventStatus = 'cover_request' | 'new' | 'unconfirmed' | 'confirmed_without_resource' | 'confirmed' | 'completed' | 'cancelled';

// Status configuration with colors
export const STATUS_CONFIG: Record<EventStatus, { label: string; description: string; color: string }> = {
  'cover_request': { label: 'Cover request', description: 'Cover request event', color: '#E0E0E0' }, // Light Grey
  'new': { label: 'Draft', description: 'Newly Created Booking', color: '#E040FB' }, // Pink/Magenta
  'unconfirmed': { label: 'Unconfirm', description: 'Pending confirmation', color: '#FFB300' }, // Orange/Amber
  'confirmed_without_resource': { label: 'Confirm no resource', description: 'Awaiting Review', color: '#00E676' }, // Light Green
  'confirmed': { label: 'Confirm', description: 'Confirmed (will sync with Beluga)', color: '#00C853' }, // Green
  'completed': { label: 'Completed', description: 'Booking completed', color: '#2979FF' }, // Blue
  'cancelled': { label: 'Cancel', description: 'Booking Cancelled', color: '#757575' } // Dark Grey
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
