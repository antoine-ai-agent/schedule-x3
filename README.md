# Mermaid Calendar

An Angular application with eUI 21 styling and Schedule-X calendar integration.

## Features

- **eUI 21 Layout**: Header with navigation, sidebar menu, and main content area
- **Schedule-X Calendar**: Day, Week, and Month views with event display
- **Toolbar Controls**:
  - Keyword search
  - View selector (Day/Week/Month)
  - Date range picker
  - Overflow menu with:
    - Status filter (multi-select)
    - Sort order (Newest/Oldest)
    - Layout toggle (Calendar/List view)
- **List View**: Alternative event display with grouping by date
- **Persistent Preferences**: View and layout mode saved to localStorage

## Installation

```bash
npm install
```

## Development

```bash
npm start
```

Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Build

```bash
npm run build
```

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── app-shell/           # Main layout with header and sidebar
│   │   ├── calendar-toolbar/    # Toolbar with filters and controls
│   │   └── event-list/          # List view component
│   ├── models/
│   │   └── event.model.ts       # TypeScript interfaces
│   ├── pages/
│   │   └── calendar-page/       # Main calendar page
│   ├── services/
│   │   └── event.service.ts     # Mock event data service
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── styles.scss                   # Global styles with eUI-like components
├── index.html
└── main.ts
```

## Technologies

- **Angular 19** - Frontend framework
- **Schedule-X** - Calendar component library
- **eUI 21** - European Commission UI framework (styling)
- **SCSS** - Styling

## Mock Data

The application includes 25 mock events spread across 4 weeks with various statuses:
- Draft
- Pending
- Confirmed
- Cancelled

## Filter Logic

Events are filtered in the following order:
1. Date range filter
2. Status filter
3. Keyword search
4. Sort order

Both Calendar and List views use the same filtered event list.
