import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-new-event-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './new-event-modal.component.html',
  styleUrl: './new-event-modal.component.scss'
})
export class NewEventModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() add = new EventEmitter<any>();

  isModalOpen = false;
  eventData = {
    title: '',
    date: '',
    startTime: '',
    endTime: '',
    note: '',
    remindMe: false
  };

  openModal() {
    this.isModalOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeModal() {
    this.isModalOpen = false;
    document.body.style.overflow = '';
    this.close.emit();
  }

  onAddEvent() {
    if (this.eventData.title && this.eventData.date && this.eventData.startTime && this.eventData.endTime) {
      this.add.emit(this.eventData);
      this.closeModal();
    }
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }
}
