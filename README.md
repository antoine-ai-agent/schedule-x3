# Schedule-X3 - Resource Scheduler

A professional Angular 19 resource scheduling application with Supabase backend integration.

## 🚀 Live Demo

- **Production**: https://schedule-x3.vercel.app/calendar
- **Supabase API**: https://whmfxqgkaqwlcqnawqbk.supabase.co

## ✨ Features

### Calendar Views
- **Day View**: Detailed daily schedule with resource rows
- **Week View**: Weekly overview with drag & drop support
- **Month View**: Monthly calendar with event indicators
- **List View**: Sortable list with date/title/status columns

### Event Management
- **Create Events**: Click "New Booking" to create photo or video events
- **Edit Events**: Click on any event to open detail modal
- **Duplicate Events**: Hover tooltip with duplicate option
- **Delete Events**: Remove events from detail modal
- **Drag & Drop**: Move events between resources and time slots

### Event Types
- **Photo Events**: Displayed in Photo tab only
- **Video Events**: Displayed in Video tab only
- Events are automatically assigned to the correct tab based on type

### Status Management
- **New** (Draft) - Purple
- **Unconfirmed** (Pending) - Orange  
- **Confirmed without Resource** - Light Green
- **Confirmed** - Green
- **Completed** - Blue
- **Cancelled** - Grey

### Filters & Search
- Keyword search across event titles
- Status filter (multi-select)
- Date range picker
- Sort by date (ascending/descending)

## 🛠 Installation

```bash
# Clone repository
git clone https://github.com/antoineweb/schedule-x3.git
cd schedule-x3

# Install dependencies
npm install

# Start development server
npm start
```

Navigate to `http://localhost:4200/`

## 📦 Build & Deploy

```bash
# Production build
npm run build

# Deploy to Vercel (automatic on git push)
git push origin main
```

## 🗂 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── app-shell/              # Main layout (header, sidebar)
│   │   ├── resource-scheduler/     # Calendar component with resources
│   │   └── work-order-modal/       # Event detail/edit modal
│   ├── models/
│   │   └── resource.model.ts       # TypeScript interfaces & status config
│   ├── pages/
│   │   └── calendar-page/          # Main page with tabs (Photo/Video)
│   ├── services/
│   │   └── supabase.service.ts     # Supabase CRUD operations
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── assets/
│   └── images/logo.png             # Application logo
├── environments/
│   └── environment.ts              # Supabase credentials
├── styles.scss
└── main.ts
```

## 🔧 Technologies

- **Angular 19** - Frontend framework with standalone components & signals
- **Supabase** - PostgreSQL database & REST API
- **Vercel** - Hosting & CI/CD
- **SCSS** - Styling with eUI 21 design system
- **TypeScript** - Type-safe development

## 🗄 Database Schema

### Tables

**work_orders**
- `id` - Primary key
- `code` - Unique work order code (e.g., WO-1234567890)
- `status` - draft, pending, confirmed, completed, cancelled
- `start_at` - Event start datetime
- `end_at` - Event end datetime
- `main_resource_id` - Assigned resource
- `main_resource_type` - 'photo' or 'video'

**work_order_translations**
- `work_order_id` - Foreign key
- `language` - 'en'
- `title` - Event title
- `description` - Event description

**resources**
- `id` - Resource identifier (e.g., photo-1, video-2)
- `name` - Display name
- `type` - photo, video, studio, equipment

### SQL Files
- `supabase-schema.sql` - Database schema
- `supabase-seed-data.sql` - Sample data
- `update-event-types.sql` - Split events 50/50 photo/video
- `add-unique-constraint.sql` - Required for upsert operations

## 🔗 Links

- **GitHub**: https://github.com/antoineweb/schedule-x3
- **Vercel Dashboard**: https://vercel.com/anthonys-projects-40e3d346/schedule-x3
- **Supabase Dashboard**: https://app.supabase.com/project/whmfxqgkaqwlcqnawqbk

## 📝 Environment Variables

Create `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  supabase: {
    url: 'https://whmfxqgkaqwlcqnawqbk.supabase.co',
    anonKey: 'your-anon-key'
  }
};
```

## 🗃 DB

1. PostgreSQL database hosted on Supabase
2. SQL schema available in root directory

## 🌐 Acceptance SERVER

| Service | URL |
|---------|-----|
| **Supabase API** | https://whmfxqgkaqwlcqnawqbk.supabase.co |
| **Live App** | https://schedule-x3.vercel.app/calendar |
| **Supabase Dashboard** | https://app.supabase.com/project/whmfxqgkaqwlcqnawqbk/ |
| **SQL Schema** | `supabase-schema.sql` (root directory) |

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request


