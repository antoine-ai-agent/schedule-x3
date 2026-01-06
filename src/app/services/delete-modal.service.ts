import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

// Delete Modal State Interface
export interface DeleteModalRequest {
  workOrderId: string;
  onDeleteCallback: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class DeleteModalService {
  private deleteModalSubject = new Subject<DeleteModalRequest | null>();
  
  // Observable for components to subscribe to
  deleteModal$ = this.deleteModalSubject.asObservable();
  
  constructor() {}
  
  // Show delete confirmation modal
  showDeleteConfirm(workOrderId: string, onDeleteCallback: () => void): void {
    this.deleteModalSubject.next({
      workOrderId,
      onDeleteCallback
    });
  }
  
  // Hide delete confirmation modal
  hideDeleteConfirm(): void {
    this.deleteModalSubject.next(null);
  }
}
