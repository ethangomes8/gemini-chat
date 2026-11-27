import { Component, effect, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar';
import { UserService } from './services/user.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly userService = inject(UserService);
  private readonly router = inject(Router);

  readonly theme = signal<'light' | 'dark'>(
    (localStorage.getItem('gemini_chat_theme') as 'light' | 'dark') || 'light'
  );

  constructor() {
    effect(() => {
      const currentTheme = this.theme();
      document.body.setAttribute('data-theme', currentTheme);
      localStorage.setItem('gemini_chat_theme', currentTheme);
    });
  }

  toggleTheme(): void {
    this.theme.update((t) => (t === 'light' ? 'dark' : 'light'));
  }

  onLogout(): void {
    this.userService.logout();
    this.router.navigate(['/']);
  }
}
