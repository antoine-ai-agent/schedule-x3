import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Resource, SchedulerEvent, EventStatus, STATUS_CONFIG } from '../models/resource.model';

export type { Resource, SchedulerEvent, EventStatus };

/**
 * Interface pour un événement stocké dans le KV Store
 */
interface KVEvent {
  id: string;
  code: string;
  eventType: string; // 'photo' | 'video'
  status: EventStatus;
  title: string;
  shortTitle?: string;
  description?: string;
  startAt: string;
  endAt: string;
  resourceId: string;
  client?: { id: string; name: string };
  commissioner?: { id: string; name: string };
  location?: { id: string; name: string };
  room?: { id: string; name: string };
  staffAssignments?: Array<{
    staffId: string;
    staffName: string;
    role: string;
    isMain: boolean;
  }>;
  personalities?: Array<{ id: string; name: string; role: string }>;
  pNumbers?: Array<{ id: string; code: string; title: string }>;
  attachments?: Array<{ id: string; fileName: string; url: string }>;
  createdAt: string;
  updatedAt: string;
}

/**
 * Service Supabase - Structure NoSQL Key-Value
 * 
 * Utilise une table 'kv_store' avec des collections JSON
 * Chaque clé = une collection (events, resources, staff, etc.)
 * Chaque valeur = tableau de documents JSON
 */
@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      environment.supabase.url,
      environment.supabase.anonKey
    );
  }

  // =============================================
  // KV STORE - Méthodes génériques
  // =============================================

  /**
   * Récupère une collection depuis le KV Store
   */
  private async getCollection<T>(key: string): Promise<T[]> {
    console.log(`Fetching collection '${key}' from kv_store...`);
    
    const { data, error } = await this.supabase
      .from('kv_store')
      .select('value')
      .eq('key', key)
      .single();

    if (error) {
      console.error(`Error fetching collection '${key}':`, error);
      return [];
    }

    console.log(`Collection '${key}' data:`, data);
    return (data?.value || []) as T[];
  }

  /**
   * Sauvegarde une collection dans le KV Store
   */
  private async saveCollection<T>(key: string, items: T[]): Promise<boolean> {
    const { error } = await this.supabase
      .from('kv_store')
      .upsert({ key, value: items }, { onConflict: 'key' });

    if (error) {
      console.error(`Error saving collection '${key}':`, error);
      return false;
    }

    return true;
  }

  // =============================================
  // RESOURCES
  // =============================================

  async getResources(type?: string): Promise<Resource[]> {
    const resources = await this.getCollection<any>('resources');

    let filtered = resources;
    if (type) {
      if (type === 'video') {
        filtered = resources.filter(r => ['video', 'studio', 'equipment'].includes(r.type));
      } else {
        filtered = resources.filter(r => r.type === type);
      }
    }

    return filtered.map((r: any) => ({
      id: r.id,
      name: r.name,
      type: r.type,
      order: r.order ?? (r.id.includes('unassigned') ? 0 : 999)
    })).sort((a, b) => a.order - b.order);
  }

  // =============================================
  // EVENTS (Work Orders)
  // =============================================

  /**
   * Récupère tous les événements d'un type
   */
  async getWorkOrders(resourceType?: string): Promise<SchedulerEvent[]> {
    console.log('getWorkOrders called with resourceType:', resourceType);
    const events = await this.getCollection<KVEvent>('events');
    console.log('Raw events from DB:', events);

    let filtered = events;
    if (resourceType) {
      filtered = events.filter(e => e.eventType === resourceType);
      console.log('Filtered events:', filtered);
    }

    const result = filtered
      .map(event => this.kvEventToSchedulerEvent(event))
      .sort((a, b) => a.start.localeCompare(b.start));
    
    console.log('Final scheduler events:', result);
    return result;
  }

  /**
   * Crée un nouvel événement
   */
  async createWorkOrder(formData: {
    title: string;
    description?: string;
    status: string;
    startAt: string;
    endAt: string;
    mainResourceId?: string;
    mainResourceType: string;
    clientName?: string;
  }): Promise<SchedulerEvent | null> {
    const events = await this.getCollection<KVEvent>('events');
    
    const newEvent: KVEvent = {
      id: 'evt-' + Date.now(),
      code: 'EVT-' + Date.now(),
      eventType: formData.mainResourceType,
      status: (formData.status || 'new') as EventStatus,
      title: formData.title || 'New Event',
      shortTitle: (formData.title || 'New Event').substring(0, 50),
      description: formData.description || '',
      startAt: this.formatDateForStorage(formData.startAt),
      endAt: this.formatDateForStorage(formData.endAt),
      resourceId: formData.mainResourceId || `unassigned-${formData.mainResourceType}`,
      client: formData.clientName ? { id: '', name: formData.clientName } : undefined,
      staffAssignments: [],
      personalities: [],
      pNumbers: [],
      attachments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    events.push(newEvent);
    
    const success = await this.saveCollection('events', events);
    if (!success) {
      console.error('Failed to create event');
      return null;
    }

    console.log('Event created successfully:', newEvent);
    return this.kvEventToSchedulerEvent(newEvent);
  }

  /**
   * Met à jour un événement existant via le formulaire
   */
  async updateWorkOrderFromForm(eventId: string, formData: {
    title?: string;
    description?: string;
    status?: string;
    startAt?: string;
    endAt?: string;
    mainResourceId?: string;
  }): Promise<SchedulerEvent | null> {
    const events = await this.getCollection<KVEvent>('events');
    const index = events.findIndex(e => e.id === eventId);
    
    if (index === -1) {
      console.error('Event not found:', eventId);
      return null;
    }

    // Mise à jour des champs
    const event = events[index];
    if (formData.title !== undefined) {
      event.title = formData.title;
      event.shortTitle = formData.title.substring(0, 50);
    }
    if (formData.description !== undefined) event.description = formData.description;
    if (formData.status !== undefined) event.status = formData.status as EventStatus;
    if (formData.startAt !== undefined) event.startAt = this.formatDateForStorage(formData.startAt);
    if (formData.endAt !== undefined) event.endAt = this.formatDateForStorage(formData.endAt);
    if (formData.mainResourceId !== undefined) event.resourceId = formData.mainResourceId;
    event.updatedAt = new Date().toISOString();

    events[index] = event;

    const success = await this.saveCollection('events', events);
    if (!success) {
      console.error('Failed to update event');
      return null;
    }

    console.log('Event updated successfully:', event);
    return this.kvEventToSchedulerEvent(event);
  }

  /**
   * Supprime un événement
   */
  async deleteWorkOrder(eventId: string): Promise<boolean> {
    const events = await this.getCollection<KVEvent>('events');
    const filtered = events.filter(e => e.id !== eventId);
    
    if (filtered.length === events.length) {
      console.error('Event not found:', eventId);
      return false;
    }

    const success = await this.saveCollection('events', filtered);
    if (!success) {
      console.error('Failed to delete event');
      return false;
    }

    console.log('Event deleted successfully:', eventId);
    return true;
  }

  /**
   * Met à jour un événement (drag & drop)
   */
  async updateWorkOrder(event: SchedulerEvent): Promise<SchedulerEvent | null> {
    if (!event.workOrderId) {
      console.error('No event ID provided');
      return null;
    }

    return this.updateWorkOrderFromForm(event.workOrderId, {
      status: event.status,
      startAt: event.start,
      endAt: event.end,
      mainResourceId: event.resourceId
    });
  }

  // =============================================
  // AUTRES COLLECTIONS (pour référence)
  // =============================================

  async getClients(): Promise<any[]> {
    return this.getCollection('clients');
  }

  async getStaff(): Promise<any[]> {
    return this.getCollection('staff');
  }

  async getRoles(): Promise<any[]> {
    return this.getCollection('roles');
  }

  async getLocations(): Promise<any[]> {
    return this.getCollection('locations');
  }

  async getRooms(): Promise<any[]> {
    return this.getCollection('rooms');
  }

  async getCommissioners(): Promise<any[]> {
    return this.getCollection('commissioners');
  }

  // =============================================
  // HELPERS
  // =============================================

  /**
   * Convertit un événement KV vers SchedulerEvent
   */
  private kvEventToSchedulerEvent(event: KVEvent): SchedulerEvent {
    return {
      id: event.id,
      title: event.title || event.code,
      start: this.isoToSchedulerFormat(event.startAt),
      end: this.isoToSchedulerFormat(event.endAt),
      resourceId: event.resourceId || `unassigned-${event.eventType || 'photo'}`,
      status: event.status,
      description: event.description,
      color: STATUS_CONFIG[event.status]?.color || '#9E9E9E',
      workOrderId: event.id,
      workOrderCode: event.code,
      client: event.client?.name,
      assignee: event.staffAssignments?.[0]?.staffName,
      assigneeAvatar: undefined
    };
  }

  /**
   * Formate une date pour le stockage
   */
  private formatDateForStorage(dateStr: string): string {
    // Normalise vers ISO format
    const normalized = dateStr.replace(' ', 'T');
    if (normalized.length === 16) {
      return normalized + ':00';
    }
    return normalized;
  }

  /**
   * Convertit ISO vers format scheduler "YYYY-MM-DD HH:mm"
   */
  private isoToSchedulerFormat(isoStr: string): string {
    const date = new Date(isoStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }
}
