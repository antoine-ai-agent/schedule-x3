import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface NotificationData {
  title: string;
  message: string;
  type: 'booking' | 'success' | 'reminder';
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationSubject = new Subject<NotificationData>();
  
  notification$ = this.notificationSubject.asObservable();

  addNotification(title: string, message: string, type: 'booking' | 'success' | 'reminder' = 'booking') {
    this.notificationSubject.next({ title, message, type });
  }
}
