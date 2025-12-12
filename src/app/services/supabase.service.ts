import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

export interface Resource {
  id: string;
  name: string;
  type: string;
  order: number;
}

export interface SchedulerEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  resourceId: string;
  status: 'draft' | 'pending' | 'confirmed' | 'cancelled';
  assignee?: string;
  assigneeAvatar?: string;
  description?: string;
  color?: string;
  workOrderId?: number;
  workOrderCode?: string;
}

const STATUS_COLORS: { [key: string]: string } = {
  draft: '#9E9E9E',
  pending: '#FFC107',
  confirmed: '#4CAF50',
  cancelled: '#F44336',
  completed: '#2196F3'
};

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
      .select('*, work_order_translations(title, short_title)');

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

  async updateWorkOrder(event: SchedulerEvent): Promise<SchedulerEvent | null> {
    if (!event.workOrderId) {
      console.error('No work order ID provided');
      return null;
    }

    const { data, error } = await this.supabase
      .from('work_orders')
      .update({
        status: event.status,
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

  private workOrderToSchedulerEvent(wo: any): SchedulerEvent {
    const translation = wo.work_order_translations?.[0];
    const title = translation?.title || translation?.short_title || wo.code;

    return {
      id: 'wo-' + wo.id,
      title,
      start: this.isoToSchedulerFormat(wo.start_at),
      end: this.isoToSchedulerFormat(wo.end_at),
      resourceId: wo.main_resource_id || 'unassigned-photo',
      status: wo.status,
      description: translation?.description,
      color: STATUS_COLORS[wo.status] || '#9E9E9E',
      workOrderId: wo.id,
      workOrderCode: wo.code
    };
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
