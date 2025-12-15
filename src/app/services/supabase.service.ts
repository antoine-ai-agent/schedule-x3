import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Resource, SchedulerEvent, EventStatus, STATUS_CONFIG } from '../models/resource.model';

export type { Resource, SchedulerEvent, EventStatus };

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

  async getResources(type?: string): Promise<Resource[]> {
    let query = this.supabase
      .from('resources')
      .select('*')
      .order('name');

    if (type) {
      if (type === 'video') {
        query = query.in('type', ['video', 'studio', 'equipment']);
      } else {
        query = query.eq('type', type);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching resources:', error);
      return [];
    }

    return (data || []).map((r: any, index: number) => ({
      id: r.id,
      name: r.name,
      type: r.type,
      order: r.id.includes('unassigned') ? 0 : index + 1
    }));
  }

  async getWorkOrders(resourceType?: string): Promise<SchedulerEvent[]> {
    let query = this.supabase
      .from('work_orders')
      .select('*, work_order_translations(title, short_title, description)');

    if (resourceType) {
      if (resourceType === 'video') {
        query = query.in('main_resource_type', ['video', 'studio', 'equipment']);
      } else {
        query = query.eq('main_resource_type', resourceType);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching work orders:', error);
      return [];
    }

    return (data || []).map((wo: any) => this.workOrderToSchedulerEvent(wo));
  }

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
    const code = 'WO-' + Date.now();
    const title = formData.title || 'New Event';
    
    console.log('Creating work order with type:', formData.mainResourceType);
    
    const { data: workOrder, error: woError } = await this.supabase
      .from('work_orders')
      .insert({
        code,
        status: this.reverseMapStatus(formData.status),
        start_at: formData.startAt.replace(' ', 'T') + ':00',
        end_at: formData.endAt.replace(' ', 'T') + ':00',
        main_resource_id: formData.mainResourceId || null,
        main_resource_type: formData.mainResourceType,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (woError) {
      console.error('Error creating work order:', woError);
      return null;
    }

    // Always create translation
    const { error: transError } = await this.supabase
      .from('work_order_translations')
      .insert({
        work_order_id: workOrder.id,
        language_code: 'en',
        title: title,
        short_title: title.substring(0, 50),
        description: formData.description || ''
      });

    if (transError) {
      console.error('Error creating translation:', transError);
    }

    console.log('Work order created:', workOrder);
    return this.workOrderToSchedulerEvent({ ...workOrder, work_order_translations: [{ title }] });
  }

  async updateWorkOrderFromForm(workOrderId: number, formData: {
    title?: string;
    description?: string;
    status?: string;
    startAt?: string;
    endAt?: string;
    mainResourceId?: string;
  }): Promise<SchedulerEvent | null> {
    // 1. Update or create translation FIRST using upsert
    const title = formData.title || 'Untitled Event';
    const { error: transError } = await this.supabase
      .from('work_order_translations')
      .upsert({
        work_order_id: workOrderId,
        language_code: 'en',
        title: title,
        short_title: title.substring(0, 50),
        description: formData.description || ''
      }, { onConflict: 'work_order_id,language_code' });

    if (transError) {
      console.error('Error upserting translation:', transError);
    } else {
      console.log('Translation upserted for work order:', workOrderId, 'title:', title);
    }

    // 2. Update work order
    const updateData: any = { updated_at: new Date().toISOString() };
    
    if (formData.status) updateData.status = this.reverseMapStatus(formData.status);
    if (formData.startAt) {
      const startAt = formData.startAt.includes('T') ? formData.startAt : formData.startAt.replace(' ', 'T');
      updateData.start_at = startAt + ':00';
    }
    if (formData.endAt) {
      const endAt = formData.endAt.includes('T') ? formData.endAt : formData.endAt.replace(' ', 'T');
      updateData.end_at = endAt + ':00';
    }
    if (formData.mainResourceId) updateData.main_resource_id = formData.mainResourceId;

    console.log('Updating work order:', workOrderId, 'with:', updateData);

    const { data, error } = await this.supabase
      .from('work_orders')
      .update(updateData)
      .eq('id', workOrderId)
      .select('*, work_order_translations(title, short_title, description)')
      .single();

    if (error) {
      console.error('Error updating work order:', error);
      return null;
    }

    console.log('Work order updated:', data);
    return this.workOrderToSchedulerEvent(data);
  }

  async deleteWorkOrder(workOrderId: number): Promise<boolean> {
    await this.supabase
      .from('work_order_translations')
      .delete()
      .eq('work_order_id', workOrderId);

    const { error } = await this.supabase
      .from('work_orders')
      .delete()
      .eq('id', workOrderId);

    if (error) {
      console.error('Error deleting work order:', error);
      return false;
    }

    console.log('Work order deleted:', workOrderId);
    return true;
  }

  async updateWorkOrder(event: SchedulerEvent): Promise<SchedulerEvent | null> {
    if (!event.workOrderId) {
      console.error('No work order ID provided');
      return null;
    }

    const { data, error } = await this.supabase
      .from('work_orders')
      .update({
        status: this.reverseMapStatus(event.status),
        start_at: event.start.replace(' ', 'T') + ':00',
        end_at: event.end.replace(' ', 'T') + ':00',
        main_resource_id: event.resourceId,
        updated_at: new Date().toISOString()
      })
      .eq('id', event.workOrderId)
      .select()
      .single();

    if (error) {
      console.error('Error updating work order:', error);
      return null;
    }

    return this.workOrderToSchedulerEvent(data);
  }

  private reverseMapStatus(status: string): string {
    const map: Record<string, string> = {
      'new': 'draft',
      'unconfirmed': 'pending',
      'confirmed': 'confirmed',
      'confirmed_without_resource': 'confirmed',
      'completed': 'completed',
      'cancelled': 'cancelled'
    };
    return map[status] || 'draft';
  }

  private workOrderToSchedulerEvent(wo: any): SchedulerEvent {
    const translation = wo.work_order_translations?.[0];
    const title = translation?.title || translation?.short_title || wo.code;
    const status = this.mapStatus(wo.status);

    return {
      id: 'wo-' + wo.id,
      title,
      start: this.isoToSchedulerFormat(wo.start_at),
      end: this.isoToSchedulerFormat(wo.end_at),
      resourceId: wo.main_resource_id || 'unassigned-photo',
      status,
      description: translation?.description,
      color: STATUS_CONFIG[status]?.color || '#9E9E9E',
      workOrderId: wo.id,
      workOrderCode: wo.code
    };
  }

  private mapStatus(status: string): EventStatus {
    const statusMap: Record<string, EventStatus> = {
      'draft': 'new',
      'pending': 'unconfirmed',
      'confirmed': 'confirmed',
      'cancelled': 'cancelled',
      'completed': 'completed',
      'new': 'new',
      'unconfirmed': 'unconfirmed',
      'confirmed_without_resource': 'confirmed_without_resource'
    };
    return statusMap[status] || 'new';
  }

  private isoToSchedulerFormat(isoStr: string): string {
    const date = new Date(isoStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return year + '-' + month + '-' + day + ' ' + hours + ':' + minutes;
  }
}
