import { Component } from '@angular/core';
import { AppShellComponent } from './components/app-shell/app-shell.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AppShellComponent],
  template: '<app-shell></app-shell>',
  styles: []
})
export class AppComponent {
  title = 'mermaid-calendar';
}
