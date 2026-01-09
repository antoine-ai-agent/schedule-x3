import { Injectable, inject } from '@angular/core';
import { Resource, ResourceType, SchedulerEvent } from '../models/resource.model';
import { TeamService } from './team.service';

@Injectable({
  providedIn: 'root'
})
export class ResourceService {
  private teamService = inject(TeamService);
  
  async getPhotoResources(): Promise<Resource[]> {
    // Charger les photographes réels depuis la base de données
    const photographers = await this.teamService.getPhotographers();
    
    // Créer les ressources avec les vrais noms
    const photoResources: Resource[] = [
      { id: 'unassigned', name: 'Unassigned', type: 'photo', order: 0 }
    ];
    
    // Ajouter les photographes réels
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

  getVideoResources(): Resource[] {
    return [
      { id: 'unassigned', name: 'Unassigned', type: 'video', order: 0 },
      { id: 'tv-studio-1', name: 'TV Studio 1', type: 'video', order: 1 },
      { id: 'tv-studio-2', name: 'TV Studio 2', type: 'video', order: 2 },
      { id: 'radio-studio', name: 'Radio Studio', type: 'video', order: 3 },
      { id: 'ec-av', name: 'EC AV Production', type: 'video', order: 4 },
      { id: 'edit-1', name: 'Edit 1', type: 'video', order: 5 },
      { id: 'edit-2', name: 'Edit 2', type: 'video', order: 6 },
      { id: 'edit-3', name: 'Edit 3', type: 'video', order: 7 },
      { id: 'edit-4', name: 'Edit 4', type: 'video', order: 8 },
      { id: 'eng-1-p2', name: 'ENG 1 (P2)', type: 'video', order: 9 },
      { id: 'eng-2-fs700', name: 'ENG 2 (FS700)', type: 'video', order: 10 },
      { id: 'eng-3-canon', name: 'ENG 3 (CANON)', type: 'video', order: 11 },
      { id: 'eng-1a-p2', name: 'ENG 1 - A (P2)', type: 'video', order: 12 },
      { id: 'eng-1b-p2', name: 'ENG 1 - B (P2)', type: 'video', order: 13 },
      { id: 'remote-press', name: 'REMOTE PRESS', type: 'video', order: 14 },
      { id: 'remote-vip', name: 'REMOTE VIP', type: 'video', order: 15 },
      { id: 'labo', name: 'LABO', type: 'video', order: 16 },
    ];
  }

  getMockPhotoEvents(): SchedulerEvent[] {
    const baseDate = this.getWeekStart(new Date());
    
    return [
      // Unassigned events
      {
        id: 'pe-1',
        title: 'Participation...',
        start: this.formatDateTime(baseDate, 1, 8, 0),
        end: this.formatDateTime(baseDate, 1, 10, 0),
        resourceId: 'unassigned',
        status: 'confirmed',
        assignee: 'Nina Paterson',
        color: '#4CAF50'
      },
      {
        id: 'pe-2',
        title: 'Brainstorming...',
        start: this.formatDateTime(baseDate, 1, 7, 0),
        end: this.formatDateTime(baseDate, 1, 9, 0),
        resourceId: 'unassigned',
        status: 'pending',
        assignee: 'Sigrid Johansson',
        color: '#FFC107'
      },
      {
        id: 'pe-3',
        title: 'Team Meetin...',
        start: this.formatDateTime(baseDate, 1, 8, 0),
        end: this.formatDateTime(baseDate, 1, 10, 0),
        resourceId: 'unassigned',
        status: 'confirmed',
        assignee: 'Astrid Lindgren',
        color: '#4CAF50'
      },
      {
        id: 'pe-4',
        title: 'Commissione...',
        start: this.formatDateTime(baseDate, 1, 9, 0),
        end: this.formatDateTime(baseDate, 1, 11, 0),
        resourceId: 'unassigned',
        status: 'pending',
        assignee: 'Greta Garbo',
        color: '#FFC107'
      },
      // Photographer 1
      {
        id: 'pe-5',
        title: 'Midday Press...',
        start: this.formatDateTime(baseDate, 1, 8, 0),
        end: this.formatDateTime(baseDate, 1, 10, 0),
        resourceId: 'photo-1',
        status: 'draft',
        assignee: 'Michael Schmidt',
        color: '#9E9E9E'
      },
      {
        id: 'pe-6',
        title: 'Press Confere...',
        start: this.formatDateTime(baseDate, 6, 9, 0),
        end: this.formatDateTime(baseDate, 6, 11, 0),
        resourceId: 'photo-1',
        status: 'confirmed',
        assignee: 'Roberto Rodrig...',
        color: '#E91E63'
      },
      // Photographer 2
      {
        id: 'pe-7',
        title: 'Press Briefing...',
        start: this.formatDateTime(baseDate, 2, 8, 0),
        end: this.formatDateTime(baseDate, 2, 10, 0),
        resourceId: 'photo-2',
        status: 'confirmed',
        assignee: 'Cyril Dumont',
        color: '#2196F3'
      },
      // Photographer 3
      {
        id: 'pe-8',
        title: 'Press Briefing...',
        start: this.formatDateTime(baseDate, 2, 8, 0),
        end: this.formatDateTime(baseDate, 2, 10, 0),
        resourceId: 'photo-3',
        status: 'confirmed',
        assignee: 'Cyril Dumont',
        color: '#2196F3'
      },
      // Photographer 4
      {
        id: 'pe-9',
        title: 'Press Briefing...',
        start: this.formatDateTime(baseDate, 2, 8, 0),
        end: this.formatDateTime(baseDate, 2, 10, 0),
        resourceId: 'photo-4',
        status: 'confirmed',
        assignee: 'Cyril Dumont',
        color: '#2196F3'
      },
      // Photographer 5
      {
        id: 'pe-10',
        title: 'Lex Building S...',
        start: this.formatDateTime(baseDate, 3, 8, 0),
        end: this.formatDateTime(baseDate, 3, 10, 0),
        resourceId: 'photo-5',
        status: 'pending',
        assignee: 'Artus de la Roc...',
        color: '#FFC107'
      },
      {
        id: 'pe-11',
        title: 'Interview with...',
        start: this.formatDateTime(baseDate, 6, 8, 0),
        end: this.formatDateTime(baseDate, 6, 10, 0),
        resourceId: 'photo-5',
        status: 'confirmed',
        assignee: 'Michael Schmidt',
        color: '#E91E63'
      },
      // Photographer 6
      {
        id: 'pe-12',
        title: 'FT Connect E...',
        start: this.formatDateTime(baseDate, 2, 8, 0),
        end: this.formatDateTime(baseDate, 2, 10, 0),
        resourceId: 'photo-6',
        status: 'pending',
        assignee: 'Nina Paterson',
        color: '#FFC107'
      },
    ];
  }

  getMockVideoEvents(): SchedulerEvent[] {
    const baseDate = this.getWeekStart(new Date());
    
    return [
      // Unassigned
      {
        id: 've-1',
        title: 'Brainstorming...',
        start: this.formatDateTime(baseDate, 1, 7, 0),
        end: this.formatDateTime(baseDate, 1, 9, 0),
        resourceId: 'unassigned',
        status: 'pending',
        assignee: 'Sigrid Johansson',
        color: '#FFC107'
      },
      {
        id: 've-2',
        title: 'Team Meetin...',
        start: this.formatDateTime(baseDate, 1, 9, 0),
        end: this.formatDateTime(baseDate, 1, 11, 0),
        resourceId: 'unassigned',
        status: 'confirmed',
        assignee: 'Astrid Lindgren',
        color: '#4CAF50'
      },
      {
        id: 've-3',
        title: 'Commissione...',
        start: this.formatDateTime(baseDate, 1, 10, 0),
        end: this.formatDateTime(baseDate, 1, 12, 0),
        resourceId: 'unassigned',
        status: 'pending',
        assignee: 'Greta Garbo',
        color: '#FFC107'
      },
      // TV Studio 2
      {
        id: 've-4',
        title: 'Press Briefing...',
        start: this.formatDateTime(baseDate, 1, 8, 0),
        end: this.formatDateTime(baseDate, 1, 10, 0),
        resourceId: 'tv-studio-2',
        status: 'confirmed',
        assignee: 'Cyril Dumont',
        color: '#4CAF50'
      },
      // Radio Studio
      {
        id: 've-5',
        title: 'Press Briefing...',
        start: this.formatDateTime(baseDate, 1, 8, 0),
        end: this.formatDateTime(baseDate, 1, 10, 0),
        resourceId: 'radio-studio',
        status: 'pending',
        assignee: 'Cyril Dumont',
        color: '#FFC107'
      },
      // EC AV Production
      {
        id: 've-6',
        title: 'Press Briefing...',
        start: this.formatDateTime(baseDate, 1, 8, 0),
        end: this.formatDateTime(baseDate, 1, 10, 0),
        resourceId: 'ec-av',
        status: 'confirmed',
        assignee: 'Cyril Dumont',
        color: '#4CAF50'
      },
      // Edit 2
      {
        id: 've-7',
        title: 'FT Connect E...',
        start: this.formatDateTime(baseDate, 1, 8, 0),
        end: this.formatDateTime(baseDate, 1, 10, 0),
        resourceId: 'edit-2',
        status: 'pending',
        assignee: 'Nina Paterson',
        color: '#FFC107'
      },
    ];
  }

  private getWeekStart(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private formatDateTime(baseDate: Date, dayOffset: number, hour: number, minute: number): string {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, minute, 0, 0);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const h = String(hour).padStart(2, '0');
    const m = String(minute).padStart(2, '0');
    return `${year}-${month}-${day} ${h}:${m}`;
  }
}
