import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PNumberEditModalComponent, PNumberEditData } from './p-number-edit-modal.component';
import { Staff, Role } from '../staff-autocomplete/staff-autocomplete.component';

@Component({
  selector: 'app-p-number-edit-modal-example',
  standalone: true,
  imports: [CommonModule, FormsModule, PNumberEditModalComponent],
  template: `
    <div class="example-container">
      <h2>P-Number Edit Modal Example</h2>
      
      <button class="btn btn-primary" (click)="openModal()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
        Edit P-Number
      </button>

      <div class="current-data" *ngIf="currentPNumber">
        <h3>Current P-Number Data:</h3>
        <pre>{{ currentPNumber | json }}</pre>
      </div>

      <app-p-number-edit-modal
        [isOpen]="isModalOpen"
        [pNumberData]="selectedPNumber"
        [staff]="sampleStaff"
        [roles]="sampleRoles"
        (close)="onModalClose()"
        (save)="onModalSave($event)">
      </app-p-number-edit-modal>
    </div>
  `,
  styles: [`
    .example-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    h2 {
      margin-bottom: 24px;
      color: #374151;
    }

    .btn {
      padding: 12px 20px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      border: none;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #3b82f6;
      color: white;

      &:hover {
        background: #2563eb;
      }
    }

    .current-data {
      margin-top: 32px;
      padding: 20px;
      background: #f9fafb;
      border-radius: 8px;
      border: 1px solid #e5e7eb;

      h3 {
        margin: 0 0 16px 0;
        color: #374151;
        font-size: 16px;
      }

      pre {
        background: #f3f4f6;
        padding: 16px;
        border-radius: 6px;
        overflow-x: auto;
        font-size: 12px;
        color: #374151;
        margin: 0;
      }
    }
  `]
})
export class PNumberEditModalExampleComponent {
  isModalOpen = false;
  selectedPNumber?: PNumberEditData;
  currentPNumber?: PNumberEditData;

  // Sample data
  sampleStaff: Staff[] = [
    { id: 'staff-1', name: 'Nina Paterson', role: 'Photographer', email: 'nina.paterson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=nina', active: true },
    { id: 'staff-2', name: 'Sigrid Johansson', role: 'Photographer', email: 'sigrid.johansson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=sigrid', active: true },
    { id: 'staff-3', name: 'Astrid Lindgren', role: 'Video Editor', email: 'astrid.lindgren@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=astrid', active: true },
    { id: 'staff-4', name: 'Michael Schmidt', role: 'Director', email: 'michael.schmidt@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=michael', active: true },
    { id: 'staff-5', name: 'Cyril Dumont', role: 'Sound Engineer', email: 'cyril.dumont@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=cyril', active: true }
  ];

  sampleRoles: Role[] = [
    { id: 'photographer', code: 'PHOTO', label: 'Photographer', isMainRole: true },
    { id: 'videographer', code: 'VIDEO', label: 'Videographer', isMainRole: true },
    { id: 'director', code: 'DIR', label: 'Director', isMainRole: false },
    { id: 'editor', code: 'EDIT', label: 'Video Editor', isMainRole: false },
    { id: 'sound_engineer', code: 'SOUND', label: 'Sound Engineer', isMainRole: false }
  ];

  constructor() {
    // Initialize with sample data
    this.currentPNumber = {
      id: 1,
      code: 'P-067889',
      title: 'ECJ ruling in case C-34/24',
      isLinked: true,
      titles: [
        { language: 'EN', text: 'ECJ ruling in case C-34/24 Stichting Right to Consumer Justice' },
        { language: 'FR', text: 'Arrêt de la CJUE dans l\'affaire C-34/24 Stichting Right to Consumer Justice' }
      ],
      descriptions: [
        { language: 'EN', text: 'Area of Freedom, Security and Justice regarding an abuse of dominant position through sales on an online platform and the territorial jurisdiction' },
        { language: 'FR', text: 'Espace de liberté, de sécurité et de justice concernant une position dominante sur une plateforme en ligne' }
      ],
      belugaNumber: 'P-067889',
      updateNumber: false,
      publishedInPortal: true,
      publishedInUpcoming: false,
      assignedResources: ['staff-1', 'staff-3'],
      placeholderLabel: 'ECJ ruling case C-34/24',
      cooperators: [
        { name: 'Nina Paterson', roleId: 'photographer', roleName: 'Photographer' },
        { name: 'Michael Schmidt', roleId: 'director', roleName: 'Director' }
      ],
      notes: [
        { language: 'EN', text: 'Important case for consumer rights protection' }
      ]
    };
  }

  openModal(): void {
    this.selectedPNumber = { ...this.currentPNumber! };
    this.isModalOpen = true;
  }

  onModalClose(): void {
    this.isModalOpen = false;
    this.selectedPNumber = undefined;
  }

  onModalSave(updatedData: PNumberEditData): void {
    console.log('P-Number updated:', updatedData);
    this.currentPNumber = updatedData;
    this.isModalOpen = false;
    this.selectedPNumber = undefined;
  }
}
