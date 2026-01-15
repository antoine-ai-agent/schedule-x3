import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalendarEvent } from '../../models/event.model';
import jsPDF from 'jspdf';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './event-list.component.html',
  styleUrl: './event-list.component.scss'
})
export class EventListComponent {
  @Input() events: CalendarEvent[] = [];

  formatDate(dateStr: string): string {
    const date = new Date(dateStr.replace(' ', 'T'));
    return date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  formatTime(dateStr: string): string {
    const date = new Date(dateStr.replace(' ', 'T'));
    return date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDuration(start: string, end: string): string {
    const startDate = new Date(start.replace(' ', 'T'));
    const endDate = new Date(end.replace(' ', 'T'));
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0 && diffMins > 0) {
      return `${diffHours}h ${diffMins}m`;
    } else if (diffHours > 0) {
      return `${diffHours}h`;
    } else {
      return `${diffMins}m`;
    }
  }

  exportToPDF(): void {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(16);
    doc.text('Event List Report', 14, 20);
    
    // Add date
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Add table headers
    const headers = ['Resource', 'Title', 'Date', 'Time', 'Assignee', 'Status'];
    const data = this.events.map(event => [
      event.location || 'N/A',
      event.title,
      this.formatDate(event.start),
      `${this.formatTime(event.start)} - ${this.formatTime(event.end)}`,
      (event as any).assignee || 'N/A',
      event.status
    ]);
    
    // Create table
    let yPosition = 40;
    doc.setFontSize(10);
    
    // Headers
    headers.forEach((header, index) => {
      doc.text(header, 14 + index * 30, yPosition);
    });
    
    yPosition += 10;
    
    // Data rows
    data.forEach((row) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      
      row.forEach((cell, index) => {
        doc.text(String(cell), 14 + index * 30, yPosition);
      });
      
      yPosition += 8;
    });
    
    // Save PDF
    doc.save('event-list.pdf');
  }

  exportToCSV(): void {
    const headers = ['Resource', 'Title', 'Date', 'Time', 'Assignee', 'Status'];
    const data = this.events.map(event => ({
      Resource: event.location || 'N/A',
      Title: event.title,
      Date: this.formatDate(event.start),
      Time: `${this.formatTime(event.start)} - ${this.formatTime(event.end)}`,
      Assignee: (event as any).assignee || 'N/A',
      Status: event.status
    }));
    
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Events');
    
    const excelBuffer = XLSX.write(workbook, { bookType: 'csv', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'event-list.csv');
  }

  exportToDOC(): void {
    let htmlContent = `
      <html>
        <head>
          <title>Event List Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            table { border-collapse: collapse; width: 100%; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .date { font-size: 12px; color: #666; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <h1>Event List Report</h1>
          <div class="date">Generated: ${new Date().toLocaleDateString()}</div>
          <table>
            <thead>
              <tr>
                <th>Resource</th>
                <th>Title</th>
                <th>Date</th>
                <th>Time</th>
                <th>Assignee</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
    `;
    
    this.events.forEach(event => {
      htmlContent += `
        <tr>
          <td>${event.location || 'N/A'}</td>
          <td>${event.title}</td>
          <td>${this.formatDate(event.start)}</td>
          <td>${this.formatTime(event.start)} - ${this.formatTime(event.end)}</td>
          <td>${(event as any).assignee || 'N/A'}</td>
          <td>${event.status}</td>
        </tr>
      `;
    });
    
    htmlContent += `
            </tbody>
          </table>
        </body>
      </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'application/msword' });
    saveAs(blob, 'event-list.doc');
  }

  groupEventsByDate(): { date: string; events: CalendarEvent[] }[] {
    const groups = new Map<string, CalendarEvent[]>();
    
    for (const event of this.events) {
      const dateKey = this.formatDate(event.start);
      if (!groups.has(dateKey)) {
        groups.set(dateKey, []);
      }
      groups.get(dateKey)!.push(event);
    }

    return Array.from(groups.entries()).map(([date, events]) => ({ date, events }));
  }
}
