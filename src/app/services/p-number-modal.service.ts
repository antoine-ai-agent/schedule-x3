import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PNumberEditData } from '../components/p-number-edit-modal/p-number-edit-modal.component';
import { Staff, Role } from '../components/staff-autocomplete/staff-autocomplete.component';

export interface PNumberModalData {
  isOpen: boolean;
  pNumberData: PNumberEditData | undefined;
  staff: Staff[];
  roles: Role[];
  editingIndex: number;
}

export interface PNumberModalSaveEvent {
  updatedData: PNumberEditData;
  editingIndex: number;
}

@Injectable({
  providedIn: 'root'
})
export class PNumberModalService {
  private modalData = new BehaviorSubject<PNumberModalData>({
    isOpen: false,
    pNumberData: undefined,
    staff: [],
    roles: [],
    editingIndex: -1
  });

  private saveEvent = new BehaviorSubject<PNumberModalSaveEvent | null>(null);

  modalData$ = this.modalData.asObservable();
  saveEvent$ = this.saveEvent.asObservable();

  openModal(data: {
    pNumberData: PNumberEditData;
    staff: Staff[];
    roles: Role[];
    editingIndex: number;
  }) {
    console.log('🔍 MODAL SERVICE - Data received:', JSON.stringify(data, null, 2));
    
    this.modalData.next({
      isOpen: true,
      pNumberData: data.pNumberData,
      staff: data.staff,
      roles: data.roles,
      editingIndex: data.editingIndex
    });
  }

  closeModal() {
    this.modalData.next({
      isOpen: false,
      pNumberData: undefined,
      staff: [],
      roles: [],
      editingIndex: -1
    });
  }

  saveModal(updatedData: PNumberEditData) {
    const currentData = this.modalData.value;
    
    // Emit save event
    this.saveEvent.next({
      updatedData,
      editingIndex: currentData.editingIndex
    });
    
    // Close modal
    this.closeModal();
  }
}
