import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-resources-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resources-page.component.html',
  styleUrl: './resources-page.component.scss'
})
export class ResourcesPageComponent {
  resources = [
    {
      id: 1,
      name: 'Conference Room A',
      type: 'room',
      capacity: 20,
      status: 'available',
      location: 'Floor 1',
      equipment: ['Projector', 'Whiteboard', 'Video Conference'],
      bookingsToday: 2,
      image: 'conference-room.jpg'
    },
    {
      id: 2,
      name: 'Meeting Room B',
      type: 'room',
      capacity: 8,
      status: 'occupied',
      location: 'Floor 2',
      equipment: ['TV Screen', 'Whiteboard'],
      bookingsToday: 4,
      image: 'meeting-room.jpg'
    },
    {
      id: 3,
      name: 'Training Room',
      type: 'room',
      capacity: 50,
      status: 'maintenance',
      location: 'Floor 3',
      equipment: ['Projector', 'Sound System', 'Microphones'],
      bookingsToday: 0,
      image: 'training-room.jpg'
    },
    {
      id: 4,
      name: 'Portable Projector',
      type: 'equipment',
      status: 'available',
      location: 'Storage Room',
      bookingsToday: 1,
      image: 'projector.jpg'
    },
    {
      id: 5,
      name: 'Video Conference Kit',
      type: 'equipment',
      status: 'in-use',
      location: 'Conference Room A',
      bookingsToday: 3,
      image: 'video-kit.jpg'
    }
  ];

  categories = [
    { id: 'all', name: 'All Resources', icon: 'grid' },
    { id: 'room', name: 'Rooms', icon: 'door' },
    { id: 'equipment', name: 'Equipment', icon: 'tool' }
  ];

  selectedCategory = 'all';
  searchTerm = '';

  onCategoryChange(category: string) {
    this.selectedCategory = category;
  }

  onSearchChange(term: string) {
    this.searchTerm = term;
  }

  getFilteredResources() {
    return this.resources.filter(resource => {
      const matchesCategory = this.selectedCategory === 'all' || resource.type === this.selectedCategory;
      const matchesSearch = this.searchTerm === '' || 
        resource.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        resource.location.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'available':
        return 'status-available';
      case 'occupied':
      case 'in-use':
        return 'status-occupied';
      case 'maintenance':
        return 'status-maintenance';
      default:
        return '';
    }
  }

  getStatusIcon(status: string) {
    switch (status) {
      case 'available':
        return 'check-circle';
      case 'occupied':
      case 'in-use':
        return 'users';
      case 'maintenance':
        return 'tool';
      default:
        return 'help-circle';
    }
  }
}
