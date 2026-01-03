# P-Number Edit Modal Component

A standalone Angular component for editing P-Number data with three tabs: General, More Details, and History.

## Features

### General Tab
- **Beluga Number**: Display and update P-Number with publication status
- **Multi-language Titles**: Add/edit titles in multiple languages (EN, FR, DE, ES)
- **Multi-language Descriptions**: Add/edit descriptions in multiple languages
- **Resource Assignment**: Assign staff/resources with autocomplete functionality

### More Details Tab
- **Placeholder Label**: Custom placeholder text
- **Language Selection**: Choose from 24 EU languages with quick selection buttons
- **Cooperators**: Add staff members with specific roles
- **Notes**: Multi-language notes section

### History Tab
- **History Table**: View all changes and updates with timestamps
- **Link Support**: Clickable links in notes
- **Sortable Columns**: Time, Name, Update, By, Note

## Usage

### Basic Implementation

```typescript
import { Component } from '@angular/core';
import { PNumberEditModalComponent, PNumberEditData } from './p-number-edit-modal/p-number-edit-modal.component';
import { Staff, Role } from '../staff-autocomplete/staff-autocomplete.component';

@Component({
  selector: 'app-your-component',
  standalone: true,
  imports: [PNumberEditModalComponent, /* other imports */],
  template: `
    <app-p-number-edit-modal
      [isOpen]="isModalOpen"
      [pNumberData]="selectedPNumber"
      [staff]="staffList"
      [roles]="roleList"
      (close)="onModalClose()"
      (save)="onModalSave($event)">
    </app-p-number-edit-modal>
  `
})
export class YourComponent {
  isModalOpen = false;
  selectedPNumber?: PNumberEditData;
  staffList: Staff[] = [];
  roleList: Role[] = [];

  openModal(pNumber: PNumberEditData) {
    this.selectedPNumber = pNumber;
    this.isModalOpen = true;
  }

  onModalClose() {
    this.isModalOpen = false;
    this.selectedPNumber = undefined;
  }

  onModalSave(updatedData: PNumberEditData) {
    // Handle the updated P-Number data
    console.log('Updated P-Number:', updatedData);
    this.isModalOpen = false;
    this.selectedPNumber = undefined;
  }
}
```

### Data Interfaces

#### PNumberEditData
```typescript
interface PNumberEditData {
  id?: number;
  code: string;
  title: string;
  isLinked: boolean;
  titles?: { language: string; text: string }[];
  descriptions?: { language: string; text: string }[];
  belugaNumber?: string;
  updateNumber?: boolean;
  publishedInPortal?: boolean;
  publishedInUpcoming?: boolean;
  assignedResources?: string[];
  placeholderLabel?: string;
  cooperators?: Array<{ name: string; roleId: string; roleName: string }>;
  notes?: Array<{ language: string; text: string }>;
}
```

#### Staff
```typescript
interface Staff {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar: string;
  active: boolean;
}
```

#### Role
```typescript
interface Role {
  id: string;
  code: string;
  label: string;
  isMainRole: boolean;
}
```

## Input Properties

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `isOpen` | `boolean` | Yes | Controls modal visibility |
| `pNumberData` | `PNumberEditData` | Yes | P-Number data to edit |
| `staff` | `Staff[]` | Yes | Available staff for resource assignment |
| `roles` | `Role[]` | Yes | Available roles for cooperators |

## Output Events

| Event | Type | Description |
|-------|------|-------------|
| `close` | `void` | Fired when modal is closed |
| `save` | `PNumberEditData` | Fired when changes are saved |

## Styling

The component uses SCSS with CSS custom properties for easy theming. Key features:

- **Responsive Design**: Adapts to mobile and desktop screens
- **Modern UI**: Clean, professional interface with smooth transitions
- **Accessibility**: Proper ARIA labels and keyboard navigation
- **Customizable**: SCSS variables for easy color and spacing customization

## Component Structure

```
p-number-edit-modal/
├── p-number-edit-modal.component.ts    # Main component logic
├── p-number-edit-modal.component.html  # Template with three tabs
├── p-number-edit-modal.component.scss  # Styling
├── p-number-edit-modal.example.component.ts  # Usage example
└── README.md                           # This documentation
```

## Key Features

### Multi-language Support
- Support for 4 languages in titles/descriptions (EN, FR, DE, ES)
- Support for 24 EU languages in more details section
- Language validation to prevent duplicates

### Resource Management
- Autocomplete staff selection
- Visual staff chips with avatars
- Real-time search and filtering

### History Tracking
- Comprehensive change history
- Automatic and manual updates
- Link support in notes

### Responsive Design
- Mobile-friendly layout
- Touch-optimized controls
- Adaptive grid layouts

## Dependencies

- Angular 15+
- Angular Forms (for ngModel)
- Angular Common (for *ngFor, *ngIf)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

When modifying this component:

1. Maintain the existing three-tab structure
2. Preserve responsive design patterns
3. Update interfaces if adding new properties
4. Test with different screen sizes
5. Ensure accessibility compliance

## License

This component is part of the schedule-x4 project and follows the same licensing terms.
