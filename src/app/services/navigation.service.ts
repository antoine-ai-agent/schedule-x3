import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';

export interface NavigationItem {
  id: string;
  title: string;
  path: string;
  icon: string;
  badge?: number;
  expandable?: boolean;
  children?: NavigationItem[];
}

@Injectable({
  providedIn: 'root'
})
export class NavigationService {
  private currentPathSubject = new BehaviorSubject<string>('/dashboard');
  private navigationItemsSubject = new BehaviorSubject<NavigationItem[]>([
    {
      id: 'dashboard',
      title: 'Dashboard',
      path: '/dashboard',
      icon: 'grid'
    },
    {
      id: 'calendar',
      title: 'Weekly Planner',
      path: '/calendar',
      icon: 'calendar'
    },
    {
      id: 'bookings',
      title: 'Bookings',
      path: '/bookings',
      icon: 'document'
    },
    {
      id: 'resources',
      title: 'Resources',
      path: '/resources',
      icon: 'globe',
      expandable: true
    },
    {
      id: 'reports',
      title: 'Reports',
      path: '/reports',
      icon: 'chart-bar'
    },
    {
      id: 'settings',
      title: 'Settings',
      path: '/settings',
      icon: 'settings',
      expandable: true
    }
  ]);

  currentPath$ = this.currentPathSubject.asObservable();
  navigationItems$ = this.navigationItemsSubject.asObservable();

  constructor(private router: Router) {
    // Initialize current path from router
    this.router.events.subscribe(() => {
      this.currentPathSubject.next(this.router.url);
    });
  }

  getCurrentPath(): Observable<string> {
    return this.currentPath$;
  }

  getNavigationItems(): Observable<NavigationItem[]> {
    return this.navigationItems$;
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  isActive(path: string): boolean {
    const currentPath = this.currentPathSubject.value;
    return currentPath === path || currentPath.startsWith(path + '/');
  }

  updateNavigationBadge(itemId: string, badge: number): void {
    const currentItems = this.navigationItemsSubject.value;
    const updatedItems = currentItems.map(item =>
      item.id === itemId ? { ...item, badge } : item
    );
    this.navigationItemsSubject.next(updatedItems);
  }

  getBreadcrumbs(): Observable<string[]> {
    return new Observable<string[]>(observer => {
      const currentPath = this.currentPathSubject.value;
      const pathSegments = currentPath.split('/').filter(segment => segment);
      const breadcrumbs = pathSegments.map((segment, index) => {
        const path = '/' + pathSegments.slice(0, index + 1).join('/');
        const navigationItem = this.navigationItemsSubject.value.find(item => item.path === path);
        return navigationItem ? navigationItem.title : segment;
      });
      
      observer.next(breadcrumbs);
      observer.complete();
    });
  }

  setPageTitle(title?: string): void {
    const currentPath = this.currentPathSubject.value;
    const navigationItem = this.navigationItemsSubject.value.find(item => item.path === currentPath);
    const pageTitle = title || navigationItem?.title || 'Mermaid Scheduler';
    document.title = `${pageTitle} - Mermaid Scheduler`;
  }
}
