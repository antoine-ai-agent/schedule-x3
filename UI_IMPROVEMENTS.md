# Calendar UI Improvements - Implementation Plan

## 1. Calendar Card Content Priority
**Target**: Display Commissioner first, larger chip (70%), staff as "+X" counter (30%)

### Files to modify:
- `src/app/components/resource-scheduler/resource-scheduler.component.html` (lines 290-320)
- `src/app/components/resource-scheduler/resource-scheduler.component.scss`

### Changes:
- Add commissioner chip display before staff
- Change staff display from individual chips to "+X" counter
- Adjust CSS for 70/30 split

---

## 2. Tooltip Content Reorganization
**Target**: Commissioner at top (no label), remove Status, move Client to bottom

### Files to modify:
- `src/app/components/resource-scheduler/resource-scheduler.component.html` (lines 504-570)

### Changes:
- Replace "CLIENT: X" with Commissioner name (no label)
- Remove status display (lines 517-520)
- Move client info below staff assignments
- Show staff assignments with proper formatting

---

## 3. Staff Filter Chips
**Target**: Add chips for selected staff in filter menu

### Files to modify:
- `src/app/pages/calendar-page/calendar-page.component.ts`
- `src/app/pages/calendar-page/calendar-page.component.html`

### Changes:
- Add personFilters to activeFilters computed
- Display person filter chips
- Add clear functionality

---

## 4. New Commissioner Filter
**Target**: Add "By Commissioner" filter with multi-select and chips

### Files to modify:
- `src/app/pages/calendar-page/calendar-page.component.ts`
- `src/app/pages/calendar-page/calendar-page.component.html`

### Changes:
- Add commissionerFilters signal
- Add commissioner filter dropdown
- Integrate with filteredEvents
- Add chips display

---

## 5. Hide Sort/Group By in Calendar View
**Target**: Show Sort and Group By only in List layout

### Files to modify:
- `src/app/pages/calendar-page/calendar-page.component.html`

### Changes:
- Add conditional display based on layout signal
- Wrap Sort and Group By in @if (layout() === 'list')
