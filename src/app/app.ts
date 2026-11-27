import { Component, effect, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar';
import { ApiKeyModalComponent } from './components/api-key-modal/api-key-modal';
import { UserService } from './services/user.service';
import { GeminiService } from './services/gemini.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, ApiKeyModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly userService = inject(UserService);
  readonly geminiService = inject(GeminiService);
  private readonly router = inject(Router);

  readonly theme = signal<'light' | 'dark'>((localStorage.getItem('gemini_chat_theme') as 'light' | 'dark') || 'light');
  readonly isApiKeyModalOpen = signal<boolean>(false);

  constructor() {
    // Appliquer l'attribut data-theme au body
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

  openApiKeyModal(): void {
    this.isApiKeyModalOpen.set(true);
  }

  closeApiKeyModal(): void {
    this.isApiKeyModalOpen.set(false);
  }

  saveApiKey(key: string): void {
    this.geminiService.setCustomApiKey(key);
    this.closeApiKeyModal();
  }
}
