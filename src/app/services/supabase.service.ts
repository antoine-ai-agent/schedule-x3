import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Resource, SchedulerEvent, EventStatus, STATUS_CONFIG } from '../models/resource.model';
import { WorkOrderFormData, StaffAssignment } from '../components/work-order-section/work-order-section.component';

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
  genre?: string;
  comment?: string;
  internalNotes?: string;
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
    startAt: string;
    endAt: string;
    isTimeSubmitted?: boolean;
  }>;
  personalities?: Array<{ id: string; name: string; role: string }>;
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
    console.log('Initializing SupabaseService...');
    console.log('Supabase URL:', environment.supabase.url);
    
    this.supabase = createClient(
      environment.supabase.url,
      environment.supabase.anonKey
    );
    
    console.log('Supabase client initialized successfully');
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
    console.log(`Saving collection '${key}' with ${items.length} items`);
    console.log('Items to save:', items);
    
    const { data, error } = await this.supabase
      .from('kv_store')
      .upsert({ key, value: items }, { onConflict: 'key' });

    console.log('Supabase upsert result:', { data, error });

    if (error) {
      console.error(`Error saving collection '${key}':`, error);
      return false;
    }

    console.log(`Collection '${key}' saved successfully`);
    return true;
  }

  // =============================================
  // RESOURCES
  // =============================================

  async getResources(type?: string): Promise<Resource[]> {
    // Pour les ressources photo, charger les photographes réels depuis la base de données
    if (type === 'photo') {
      const staff = await this.getStaff();
      const photographers = staff.filter(s => s.role === 'Photographer' && s.active);
      
      const photoResources: Resource[] = [
        { id: 'unassigned', name: 'Unassigned', type: 'photo', order: 0 }
      ];
      
      photographers.forEach((photographer, index) => {
        photoResources.push({
          id: photographer.id,
          name: photographer.name,
          type: 'photo',
          order: index + 1
        });
      });
      
      return photoResources;
    }
    
    // Pour les autres types (video, etc.), utiliser la collection resources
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
    genre?: string;
    comment?: string;
    internalNotes?: string;
    attachments?: Array<{
      id?: string;
      fileName: string;
      url: string;
      fileSize: number;
      fileType: string;
    }>;
    roomName?: string;
    roomId?: string;
    locationName?: string;
    locationId?: string;
    commissionerName?: string;
    commissionerId?: string;
    staffAssignments?: Array<{
      staffId: string;
      staffName: string;
      roleId: string;
      roleName: string;
      isMain: boolean;
      startAt: string;
      endAt: string;
      isTimeSubmitted?: boolean;
    }>;
    pNumbers?: Array<{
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
  }): Promise<SchedulerEvent | null> {
    try {
      console.log('createWorkOrder called with formData:', formData);
      console.log('createWorkOrder - room data:', { roomId: formData.roomId, roomName: formData.roomName });
      console.log('createWorkOrder - location data:', { locationId: formData.locationId, locationName: formData.locationName });
      console.log('createWorkOrder - commissioner data:', { commissionerId: formData.commissionerId, commissionerName: formData.commissionerName });
      
      const events = await this.getCollection<KVEvent>('events');
      console.log('Current events count:', events.length);
    
    const newEvent: KVEvent = {
      id: 'evt-' + Date.now(),
      code: 'EVT-' + Date.now(),
      eventType: formData.mainResourceType,
      status: (formData.status || 'new') as EventStatus,
      title: formData.title || 'New Event',
      shortTitle: (formData.title || 'New Event').substring(0, 50),
      description: formData.description || '',
      genre: formData.genre,
      comment: formData.comment,
      internalNotes: formData.internalNotes,
      startAt: this.formatDateForStorage(formData.startAt),
      endAt: this.formatDateForStorage(formData.endAt),
      resourceId: formData.mainResourceId || `unassigned-${formData.mainResourceType}`,
      client: formData.clientName ? { id: '', name: formData.clientName } : undefined,
      location: (formData.locationName && formData.locationId) ? {
        id: formData.locationId,
        name: formData.locationName
      } : undefined,
      room: (formData.roomName && formData.roomId) ? {
        id: formData.roomId,
        name: formData.roomName
      } : undefined,
      commissioner: (formData.commissionerName && formData.commissionerId) ? {
        id: formData.commissionerId,
        name: formData.commissionerName
      } : undefined,
      attachments: formData.attachments?.map(att => ({
        id: att.id || 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        fileName: att.fileName,
        url: att.url
      })) || [],
      staffAssignments: formData.staffAssignments?.map(sa => ({
        staffId: sa.staffId,
        staffName: sa.staffName,
        role: sa.roleName,
        isMain: sa.isMain,
        startAt: sa.startAt,
        endAt: sa.endAt,
        isTimeSubmitted: sa.isTimeSubmitted
      })) || [],
      personalities: [],
      pNumbers: formData.pNumbers?.map(pn => ({
        id: 'pn-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        code: pn.code,
        title: pn.title,
        isLinked: pn.isLinked || false,
        titles: pn.titles,
        descriptions: pn.descriptions,
        belugaNumber: pn.belugaNumber,
        updateNumber: pn.updateNumber,
        publishedInPortal: pn.publishedInPortal,
        publishedInUpcoming: pn.publishedInUpcoming,
        assignedResources: pn.assignedResources,
        placeholderLabel: pn.placeholderLabel,
        cooperators: pn.cooperators,
        notes: pn.notes
      })) || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log('New event created:', newEvent);
    
    events.push(newEvent);
    console.log('Events count after push:', events.length);
    
    const success = await this.saveCollection('events', events);
    console.log('Save result:', success);
    if (!success) {
      console.error('Failed to create event');
      return null;
    }

    console.log('Event created successfully:', newEvent);
      return this.kvEventToSchedulerEvent(newEvent);
    } catch (error) {
      console.error('Error in createWorkOrder:', error);
      return null;
    }
  }

  /**
   * Met à jour un événement existant via le formulaire
   */
  async updateWorkOrderFromForm(eventId: string, formData: {
    title?: string;
    description?: string;
    status?: string;
    genre?: string;
    startAt?: string;
    endAt?: string;
    mainResourceId?: string;
    clientName?: string;
    comment?: string;
    internalNotes?: string;
    attachments?: Array<{
      id?: string;
      fileName: string;
      url: string;
      fileSize: number;
      fileType: string;
    }>;
    roomName?: string;
    roomId?: string;
    locationName?: string;
    locationId?: string;
    commissionerName?: string;
    commissionerId?: string;
    staffAssignments?: Array<{
      staffId: string;
      staffName: string;
      roleId: string;
      roleName: string;
      isMain: boolean;
      startAt: string;
      endAt: string;
      isTimeSubmitted?: boolean;
    }>;
    pNumbers?: Array<{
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
  }): Promise<SchedulerEvent | null> {
    console.log('Supabase updateWorkOrderFromForm - eventId:', eventId);
    console.log('Supabase updateWorkOrderFromForm - formData:', formData);
    console.log('Supabase updateWorkOrderFromForm - formData.genre:', formData.genre);
    console.log('Supabase updateWorkOrderFromForm - formData.clientName:', formData.clientName);
    console.log('updateWorkOrderFromForm - room data:', { roomId: formData.roomId, roomName: formData.roomName });
    console.log('updateWorkOrderFromForm - location data:', { locationId: formData.locationId, locationName: formData.locationName });
    console.log('updateWorkOrderFromForm - commissioner data:', { commissionerId: formData.commissionerId, commissionerName: formData.commissionerName });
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
    if (formData.genre !== undefined) {
      console.log('Updating genre from', event.genre, 'to', formData.genre);
      event.genre = formData.genre;
    }
    if (formData.comment !== undefined) event.comment = formData.comment;
    if (formData.internalNotes !== undefined) event.internalNotes = formData.internalNotes;
    if (formData.startAt !== undefined) event.startAt = this.formatDateForStorage(formData.startAt);
    if (formData.endAt !== undefined) event.endAt = this.formatDateForStorage(formData.endAt);
    if (formData.mainResourceId !== undefined) event.resourceId = formData.mainResourceId;
    if (formData.clientName !== undefined) {
      console.log('Updating client from', event.client?.name, 'to', formData.clientName);
      event.client = { id: '', name: formData.clientName };
    }
    if (formData.roomName !== undefined || formData.roomId !== undefined) {
      event.room = {
        id: formData.roomId || '',
        name: formData.roomName || ''
      };
    }
    if (formData.locationName !== undefined || formData.locationId !== undefined) {
      event.location = {
        id: formData.locationId || '',
        name: formData.locationName || ''
      };
    }
    if (formData.commissionerName !== undefined || formData.commissionerId !== undefined) {
      event.commissioner = {
        id: formData.commissionerId || '',
        name: formData.commissionerName || ''
      };
    }
    if (formData.attachments !== undefined) {
      event.attachments = formData.attachments.map(att => ({
        id: att.id || 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        fileName: att.fileName,
        url: att.url
      }));
    }
    if (formData.staffAssignments !== undefined) {
      event.staffAssignments = formData.staffAssignments.map(sa => ({
        staffId: sa.staffId,
        staffName: sa.staffName,
        role: sa.roleName,
        isMain: sa.isMain,
        startAt: sa.startAt,
        endAt: sa.endAt,
        isTimeSubmitted: sa.isTimeSubmitted
      }));
    }
    if (formData.pNumbers !== undefined) {
      event.pNumbers = formData.pNumbers.map(pn => ({
        id: 'pn-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        code: pn.code,
        title: pn.title,
        isLinked: pn.isLinked,
        titles: pn.titles,
        descriptions: pn.descriptions,
        belugaNumber: pn.belugaNumber,
        updateNumber: pn.updateNumber,
        publishedInPortal: pn.publishedInPortal,
        publishedInUpcoming: pn.publishedInUpcoming,
        assignedResources: pn.assignedResources,
        placeholderLabel: pn.placeholderLabel,
        cooperators: pn.cooperators,
        notes: pn.notes
      }));
    }
    event.updatedAt = new Date().toISOString();

    events[index] = event;

    console.log('Event before save:', event);
    console.log('Event genre before save:', event.genre);

    const success = await this.saveCollection('events', events);
    if (!success) {
      console.error('Failed to update event');
      return null;
    }

    console.log('Event updated successfully, genre:', event.genre);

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

    // Get room name and ID from resource
    const roomName = await this.getRoomNameByResourceId(event.resourceId);
    const roomId = await this.getRoomIdByResourceId(event.resourceId);

    return this.updateWorkOrderFromForm(event.workOrderId, {
      status: event.status,
      startAt: event.start,
      endAt: event.end,
      mainResourceId: event.resourceId,
      roomName: roomName,
      roomId: roomId
    });
  }

  // =============================================
  // AUTRES COLLECTIONS (pour référence)
  // =============================================

  async getClients(): Promise<any[]> {
    return this.getCollection('clients');
  }

  async getStaff(): Promise<any[]> {
    const staff = await this.getCollection('staff');
    if (staff && staff.length > 0) {
      return staff;
    }
    
    // Return dummy data if no staff in database
    return [
      // Photographers (at least 6)
      { id: 'staff-1', name: 'Nina Paterson', role: 'Photographer', email: 'nina.paterson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=nina', active: true, primaryRole: 'role-1', secondaryRoles: [] },
      { id: 'staff-2', name: 'Sigrid Johansson', role: 'Photographer', email: 'sigrid.johansson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=sigrid', active: true, primaryRole: 'role-1', secondaryRoles: [] },
      { id: 'staff-3', name: 'Yang Mao', role: 'Photographer', email: 'yang.mao@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=yangmao', active: true, primaryRole: 'role-1', secondaryRoles: [] },
      { id: 'staff-4', name: 'Marco Bellini', role: 'Photographer', email: 'marco.bellini@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=marco', active: true, primaryRole: 'role-1', secondaryRoles: [] },
      { id: 'staff-5', name: 'Hans Müller', role: 'Photographer', email: 'hans.mueller@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=hans', active: true, primaryRole: 'role-1', secondaryRoles: [] },
      { id: 'staff-6', name: 'Carmen García', role: 'Photographer', email: 'carmen.garcia@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=carmen', active: true, primaryRole: 'role-1', secondaryRoles: [] },
      { id: 'staff-7', name: 'Piotr Kowalski', role: 'Photographer', email: 'piotr.kowalski@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=piotr', active: true, primaryRole: 'role-1', secondaryRoles: [] },
      { id: 'staff-8', name: 'Amélie Dubois', role: 'Photographer', email: 'amelie.dubois@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=amelie', active: true, primaryRole: 'role-1', secondaryRoles: [] },
      
      // Cameramen
      { id: 'staff-9', name: 'Mariana Ionescu', role: 'Cameraman', email: 'mariana.ionescu@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=mariana', active: true, primaryRole: 'role-2', secondaryRoles: [] },
      { id: 'staff-10', name: 'Javier Martínez', role: 'Cameraman', email: 'javier.martinez@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=javier', active: true, primaryRole: 'role-2', secondaryRoles: [] },
      { id: 'staff-11', name: 'Klaus Weber', role: 'Cameraman', email: 'klaus.weber@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=klaus', active: true, primaryRole: 'role-2', secondaryRoles: [] },
      
      // Directors
      { id: 'staff-12', name: 'Michael Schmidt', role: 'Director', email: 'michael.schmidt@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=michael', active: true, primaryRole: 'role-3', secondaryRoles: [] },
      { id: 'staff-13', name: 'Isabella Rossi', role: 'Director', email: 'isabella.rossi@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=isabella', active: true, primaryRole: 'role-3', secondaryRoles: [] },
      
      // Makeup Artists
      { id: 'staff-14', name: 'Sophie Laurent', role: 'Makeup', email: 'sophie.laurent@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=sophie', active: true, primaryRole: 'role-4', secondaryRoles: [] },
      { id: 'staff-15', name: 'Katarzyna Nowak', role: 'Makeup', email: 'katarzyna.nowak@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=katarzyna', active: true, primaryRole: 'role-4', secondaryRoles: [] },
      
      // Lighting Engineers
      { id: 'staff-16', name: 'Elena Rodríguez', role: 'Lighting Engineer', email: 'elena.rodriguez@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=elena', active: true, primaryRole: 'role-5', secondaryRoles: [] },
      { id: 'staff-17', name: 'Lukas Novák', role: 'Lighting Engineer', email: 'lukas.novak@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=lukas', active: true, primaryRole: 'role-5', secondaryRoles: [] },
      
      // Sound Engineers
      { id: 'staff-18', name: 'Cyril Dumont', role: 'Sound Engineer', email: 'cyril.dumont@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=cyril', active: true, primaryRole: 'role-6', secondaryRoles: [] },
      { id: 'staff-19', name: 'Andrea Bianchi', role: 'Sound Engineer', email: 'andrea.bianchi@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=andrea', active: true, primaryRole: 'role-6', secondaryRoles: [] },
      
      // Editors
      { id: 'staff-20', name: 'Astrid Lindgren', role: 'Editor', email: 'astrid.lindgren@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=astrid', active: true, primaryRole: 'role-7', secondaryRoles: [] },
      { id: 'staff-21', name: 'François Moreau', role: 'Editor', email: 'francois.moreau@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=francois', active: true, primaryRole: 'role-7', secondaryRoles: [] },
      { id: 'staff-22', name: 'Petra Schneider', role: 'Editor', email: 'petra.schneider@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=petra', active: true, primaryRole: 'role-7', secondaryRoles: [] },
      
      // Assistants
      { id: 'staff-23', name: 'Rochelle Martin', role: 'Assistant', email: 'rochelle.martin@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=rochelle', active: true, primaryRole: 'role-8', secondaryRoles: [] },
      { id: 'staff-24', name: 'Viktor Petrov', role: 'Assistant', email: 'viktor.petrov@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=viktor', active: true, primaryRole: 'role-8', secondaryRoles: [] },
      { id: 'staff-25', name: 'Lucia Fernández', role: 'Assistant', email: 'lucia.fernandez@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=lucia', active: true, primaryRole: 'role-8', secondaryRoles: [] }
    ];
  }

  async getRoles(): Promise<any[]> {
    const roles = await this.getCollection('roles');
    if (roles && roles.length > 0) {
      return roles;
    }
    
    // Return dummy data if no roles in database
    return [
      { id: 'role-1', name: 'Photographer', description: 'Photography specialist', active: true },
      { id: 'role-2', name: 'Cameraman', description: 'Camera operator', active: true },
      { id: 'role-3', name: 'Director', description: 'Production director', active: true },
      { id: 'role-4', name: 'Makeup', description: 'Makeup artist', active: true },
      { id: 'role-5', name: 'Lighting Engineer', description: 'Lighting specialist', active: true },
      { id: 'role-6', name: 'Sound Engineer', description: 'Audio specialist', active: true },
      { id: 'role-7', name: 'Editor', description: 'Video editor', active: true },
      { id: 'role-8', name: 'Assistant', description: 'Production assistant', active: true }
    ];
  }

  async getLocations(): Promise<any[]> {
    const locations = await this.getCollection<any>('locations');
    if (locations && locations.length > 0) {
      return locations;
    }
    
    // Return dummy data if no locations in database
    return [
      { id: 'loc-1', name: 'Berlaymont', address: 'Rue de la Loi 200, 1040 Brussels, Belgium', locationId: 'loc-1', locationName: 'Berlaymont' },
      { id: 'loc-2', name: 'European Parliament', address: 'Place du Luxembourg 1, 1050 Brussels, Belgium', locationId: 'loc-2', locationName: 'European Parliament' },
      { id: 'loc-3', name: 'European Commission', address: 'Rue de la Loi 200, 1049 Brussels, Belgium', locationId: 'loc-3', locationName: 'European Commission' },
      { id: 'loc-4', name: 'Council of the EU', address: 'Rue de la Loi 175, 1048 Brussels, Belgium', locationId: 'loc-4', locationName: 'Council of the EU' },
      { id: 'loc-5', name: 'Europa Building', address: 'Rue de la Loi 175, 1048 Brussels, Belgium', locationId: 'loc-5', locationName: 'Europa Building' },
      { id: 'loc-6', name: 'Lex Building', address: 'Place Jean Rey 1, 1049 Brussels, Belgium', locationId: 'loc-6', locationName: 'Lex Building' },
      { id: 'loc-7', name: 'Brussels Airport', address: 'Airport Blvd 201, 1830 Zaventem, Belgium', locationId: 'loc-7', locationName: 'Brussels Airport' },
      { id: 'loc-8', name: 'Brussels South Station', address: 'Avenue Fonsny 47, 1060 Brussels, Belgium', locationId: 'loc-8', locationName: 'Brussels South Station' }
    ];
  }

  async getServices(): Promise<any[]> {
    // Extract unique services from commissioners
    const commissioners = await this.getCollection('commissioners');
    const servicesMap = new Map();
    
    commissioners.forEach((comm: any) => {
      if (comm.service && !servicesMap.has(comm.service)) {
        servicesMap.set(comm.service, {
          id: comm.service.toLowerCase().replace(/\s+/g, '-'),
          name: comm.service,
          clientId: comm.clientId
        });
      }
    });
    
    return Array.from(servicesMap.values());
  }

  async getRooms(): Promise<any[]> {
    const rooms = await this.getCollection<any>('rooms');
    if (rooms && rooms.length > 0) {
      return rooms;
    }
    
    // Return dummy data if no rooms in database
    return [
      { id: 'room-1', name: 'TV Studio 1', roomId: 'room-1', roomName: 'TV Studio 1' },
      { id: 'room-2', name: 'TV Studio 2', roomId: 'room-2', roomName: 'TV Studio 2' },
      { id: 'room-3', name: 'Radio Studio A', roomId: 'room-3', roomName: 'Radio Studio A' },
      { id: 'room-4', name: 'Radio Studio B', roomId: 'room-4', roomName: 'Radio Studio B' },
      { id: 'room-5', name: 'Conference Room 1', roomId: 'room-5', roomName: 'Conference Room 1' },
      { id: 'room-6', name: 'Conference Room 2', roomId: 'room-6', roomName: 'Conference Room 2' },
      { id: 'room-7', name: 'Meeting Room A', roomId: 'room-7', roomName: 'Meeting Room A' },
      { id: 'room-8', name: 'Meeting Room B', roomId: 'room-8', roomName: 'Meeting Room B' },
      { id: 'room-9', name: 'Photo Studio', roomId: 'room-9', roomName: 'Photo Studio' },
      { id: 'room-10', name: 'Edit Suite 1', roomId: 'room-10', roomName: 'Edit Suite 1' }
    ];
  }

  async getCommissioners(): Promise<any[]> {
    const commissioners = await this.getCollection<any>('commissioners');
    if (commissioners && commissioners.length > 0) {
      return commissioners;
    }
    
    // Return dummy data if no commissioners in database
    return [
      { id: 'comm-1', name: 'D. Suica, Mediterranean' },
      { id: 'comm-2', name: 'Henna Virkkunen, Digital' },
      { id: 'comm-3', name: 'Ursula von der Leyen, President' },
      { id: 'comm-4', name: 'Margrethe Vestager, Competition' },
      { id: 'comm-5', name: 'Thierry Breton, Internal Market' },
      { id: 'comm-6', name: 'Valdis Dombrovskis, Financial Services' },
      { id: 'comm-7', name: 'Frans Timmermans, Climate Action' },
      { id: 'comm-8', name: 'Johannes Hahn, Budget' },
      { id: 'comm-9', name: 'Maroš Šefčovič, Interinstitutional Relations' },
      { id: 'comm-10', name: 'Kadri Simson, Energy' },
      { id: 'comm-11', name: 'Janusz Wojciechowski, Agriculture' },
      { id: 'comm-12', name: 'Stella Kyriakides, Health' },
      { id: 'comm-13', name: 'Adina Vălean, Transport' },
      { id: 'comm-14', name: 'Virginijus Sinkevičius, Environment' },
      { id: 'comm-15', name: 'Nicolas Schmit, Jobs' }
    ];
  }

  async getRoomNameByResourceId(resourceId: string): Promise<string> {
    const resources = await this.getCollection<any>('resources');
    const resource = resources.find(r => r.id === resourceId);
    return resource?.name || '';
  }

  async getRoomIdByResourceId(resourceId: string): Promise<string> {
    const resources = await this.getCollection<any>('resources');
    const resource = resources.find(r => r.id === resourceId);
    return resource?.id || '';
  }

  // =============================================
  // HELPERS
  // =============================================

  /**
   * Convertit un événement KV vers SchedulerEvent
   */
  private kvEventToSchedulerEvent(event: KVEvent): SchedulerEvent {
    console.log('kvEventToSchedulerEvent - event.genre:', event.genre);
    console.log('kvEventToSchedulerEvent - event.client.name:', event.client?.name);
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
      genre: event.genre,
      comment: event.comment,
      internalNotes: event.internalNotes,
      attachments: event.attachments,
      roomName: event.room?.name,
      roomId: event.room?.id,
      locationName: event.location?.name,
      locationId: event.location?.id,
      commissionerName: event.commissioner?.name,
      commissionerId: event.commissioner?.id,
      assignee: event.staffAssignments?.[0]?.staffName, // Legacy support
      assigneeAvatar: undefined,
      staffAssignments: event.staffAssignments?.map(sa => ({
        staffId: sa.staffId,
        staffName: sa.staffName,
        roleName: sa.role,
        isMain: sa.isMain,
        startAt: sa.startAt,
        endAt: sa.endAt,
        isTimeSubmitted: sa.isTimeSubmitted,
        avatar: this.getStaffAvatar(sa.staffId) // Get avatar from staff data
      })),
      pNumbers: event.pNumbers?.map(pn => ({
        id: pn.id,
        code: pn.code,
        title: pn.title,
        isLinked: pn.isLinked,
        titles: pn.titles,
        descriptions: pn.descriptions,
        belugaNumber: pn.belugaNumber,
        updateNumber: pn.updateNumber,
        publishedInPortal: pn.publishedInPortal,
        publishedInUpcoming: pn.publishedInUpcoming,
        assignedResources: pn.assignedResources,
        placeholderLabel: pn.placeholderLabel,
        cooperators: pn.cooperators,
        notes: pn.notes
      }))
    };
  }

  private getStaffAvatar(staffId: string): string | undefined {
    // This is a simplified approach - in production, you'd want to cache staff data
    // For now, return undefined and let the component handle avatar display
    return undefined;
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
